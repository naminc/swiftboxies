import env from "../configs/env";
import { cleanupRetainedData } from "../services/cleanup.service";
import { logger } from "../utils/logger";

export function startCleanupWorker(): NodeJS.Timeout | null {
  if (env.NODE_ENV === "test") {
    return null;
  }

  const intervalMs = 15_000;
  let running = false;

  const runCleanup = async () => {
    if (running) return;
    running = true;
    try {
      const result = await cleanupRetainedData(true);

      if (
        result &&
        (result.deletedSessions > 0 || result.deletedMessages > 0)
      ) {
        logger.info(
          result,
          "[cleanup]: Expired sessions and retained messages purged"
        );
      }
    } catch (error) {
      logger.error(error, "[cleanup]: Cleanup worker failed");
    } finally {
      running = false;
    }
  };

  void runCleanup();

  const interval = setInterval(() => {
    void runCleanup();
  }, intervalMs);

  interval.unref?.();
  logger.info("[cleanup]: Worker polling the configured cleanup schedule");

  return interval;
}
