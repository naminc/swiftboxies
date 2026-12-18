export type CleanupStats = {
  expiredSessions: number;
  purgeableMessages: number;
  messageRetentionDays: number;
  totalMailboxes: number;
  totalMessages: number;
  automaticCleanupEnabled: boolean;
  cleanupIntervalSeconds: number;
};

export type CleanupResult = {
  deletedSessions: number;
  deletedMessages: number;
  ranAt: string;
};
