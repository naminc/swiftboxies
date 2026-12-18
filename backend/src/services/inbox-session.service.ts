import { createHash, randomBytes } from "node:crypto";
import prisma from "../configs/prisma";
import { ApiError } from "../utils/api-error";
import {
  isMailboxExpiredAt,
  sessionMessageWindow
} from "../utils/mailbox-session";
import { assertPublicMailboxAllowed } from "./mailbox.service";
import { assertMaintenanceModeDisabled, getSettings } from "./settings.service";

const sessionSelect = {
  id: true,
  mailboxId: true,
  startedAt: true,
  expiresAt: true,
  mailbox: {
    select: {
      address: true,
      localPart: true,
      domain: { select: { id: true, name: true } }
    }
  }
} as const;

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

function tokenDigest(token: string | undefined) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    throw ApiError.unauthorized("Inbox session token required");
  }
  return hashToken(token);
}

const deadline = (now: Date, minutes: number) =>
  new Date(now.getTime() + minutes * 60_000);

export async function startInboxSession(mailboxId: number, minutes?: number) {
  const settings = await getSettings();
  const token = randomBytes(32).toString("hex");
  const startedAt = new Date();
  const session = await prisma.inboxSession.create({
    data: {
      mailboxId,
      tokenHash: hashToken(token),
      startedAt,
      expiresAt: deadline(
        startedAt,
        minutes ?? settings.defaultMailboxExpiryMinutes
      )
    },
    select: sessionSelect
  });
  return { ...session, token };
}

export async function requireInboxSession(
  address: string,
  token: string | undefined
) {
  const tokenHash = tokenDigest(token);
  await assertPublicMailboxAllowed(address);
  const session = await prisma.inboxSession.findFirst({
    where: { tokenHash, mailbox: { address } },
    select: sessionSelect
  });
  if (!session || isMailboxExpiredAt(session)) {
    throw ApiError.gone("Inbox session expired or closed");
  }
  return session;
}

export async function renewInboxSession(
  address: string,
  token: string | undefined,
  minutes?: number
) {
  const settings = await assertMaintenanceModeDisabled();
  const session = await requireInboxSession(address, token);
  const now = new Date();
  const expiresAt = deadline(
    now,
    minutes ?? settings.defaultMailboxExpiryMinutes
  );
  await prisma.$executeRaw`
    UPDATE InboxSession SET expiresAt = ${expiresAt}
    WHERE id = ${session.id} AND expiresAt > UTC_TIMESTAMP(3) AND expiresAt < ${expiresAt}
  `;
  return requireInboxSession(address, token);
}

export async function closeInboxSession(
  address: string,
  token: string | undefined
) {
  await prisma.inboxSession.deleteMany({
    where: { tokenHash: tokenDigest(token), mailbox: { address } }
  });
}

export async function listSessionMessages(
  address: string,
  token: string | undefined
) {
  const session = await requireInboxSession(address, token);
  return prisma.message.findMany({
    where: {
      mailboxId: session.mailboxId,
      receivedAt: sessionMessageWindow(session),
      mailbox: {
        sessions: { some: { id: session.id, expiresAt: { gt: new Date() } } }
      }
    },
    select: {
      id: true,
      fromAddress: true,
      fromName: true,
      subject: true,
      textBody: true,
      htmlBody: true,
      isRead: true,
      receivedAt: true
    },
    orderBy: [{ receivedAt: "desc" }, { id: "desc" }]
  });
}
