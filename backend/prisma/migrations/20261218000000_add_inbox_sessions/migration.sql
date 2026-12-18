CREATE TABLE `InboxSession` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mailboxId` INTEGER NOT NULL,
    `tokenHash` CHAR(64) NOT NULL,
    `startedAt` DATETIME(3) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    UNIQUE INDEX `InboxSession_tokenHash_key` (`tokenHash`),
    INDEX `InboxSession_mailboxId_expiresAt_idx` (`mailboxId`, `expiresAt`),
    INDEX `InboxSession_expiresAt_id_idx` (`expiresAt`, `id`),
    PRIMARY KEY (`id`),
    CONSTRAINT `InboxSession_mailboxId_fkey` FOREIGN KEY (`mailboxId`) REFERENCES `Mailbox`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
