import prisma from "../configs/prisma";
import { getSettings } from "./settings.service";

const BATCH_SIZE = 500;
const BATCHES_PER_RUN = 10;
const DAY_MS = 86_400_000;
const LOCK_KEY = "__inbox_cleanup_last_run";

function cutoff(days: number, now: Date) {
  return new Date(now.getTime() - days * DAY_MS);
}

export async function getCleanupStats() {
  const settings = await getSettings();
  const now = new Date();
  const [expiredSessions, purgeableMessages, totalMailboxes, totalMessages] =
    await prisma.$transaction([
      prisma.inboxSession.count({ where: { expiresAt: { lte: now } } }),
      prisma.message.count({
        where: {
          receivedAt: { lt: cutoff(settings.adminMessageRetentionDays, now) }
        }
      }),
      prisma.mailbox.count(),
      prisma.message.count()
    ]);
  return {
    expiredSessions,
    purgeableMessages,
    messageRetentionDays: settings.adminMessageRetentionDays,
    totalMailboxes,
    totalMessages,
    automaticCleanupEnabled: settings.automaticCleanupEnabled,
    cleanupIntervalSeconds: settings.cleanupIntervalSeconds
  };
}

export async function cleanupRetainedData(scheduled = false) {
  const requestedAt = Date.now();
  const settings = await getSettings();
  if (scheduled && !settings.automaticCleanupEnabled) return null;

  return prisma.$transaction(
    async tx => {
      // This write holds one database row lock until commit, including across workers.
      await tx.$executeRaw`
      INSERT INTO Setting (\`key\`, \`value\`, createdAt, updatedAt)
      VALUES (${LOCK_KEY}, '0', UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))
      ON DUPLICATE KEY UPDATE \`key\` = ${LOCK_KEY}
    `;
      const marker = await tx.setting.findUniqueOrThrow({
        where: { key: LOCK_KEY }
      });
      const now = new Date();
      const lastRun = typeof marker.value === "number" ? marker.value : 0;
      if (
        lastRun >= requestedAt ||
        (scheduled &&
          now.getTime() - lastRun < settings.cleanupIntervalSeconds * 1000)
      ) {
        return null;
      }

      const sessions = { expiresAt: { lte: now } };
      const messages = {
        receivedAt: { lt: cutoff(settings.adminMessageRetentionDays, now) }
      };
      let deletedSessions = 0;
      let deletedMessages = 0;
      for (let batch = 0; batch < BATCHES_PER_RUN; batch += 1) {
        const old = await tx.inboxSession.findMany({
          where: sessions,
          orderBy: [{ expiresAt: "asc" }, { id: "asc" }],
          take: BATCH_SIZE,
          select: { id: true }
        });
        if (!old.length) break;
        deletedSessions += (
          await tx.inboxSession.deleteMany({
            where: { ...sessions, id: { in: old.map(item => item.id) } }
          })
        ).count;
      }
      for (let batch = 0; batch < BATCHES_PER_RUN; batch += 1) {
        const old = await tx.message.findMany({
          where: messages,
          orderBy: [{ receivedAt: "asc" }, { id: "asc" }],
          take: BATCH_SIZE,
          select: { id: true }
        });
        if (!old.length) break;
        deletedMessages += (
          await tx.message.deleteMany({
            where: { ...messages, id: { in: old.map(item => item.id) } }
          })
        ).count;
      }
      const finishedAt = new Date();
      await tx.setting.update({
        where: { key: LOCK_KEY },
        data: { value: finishedAt.getTime() }
      });
      return {
        deletedSessions,
        deletedMessages,
        ranAt: finishedAt.toISOString()
      };
    },
    { timeout: 30_000 }
  );
}
