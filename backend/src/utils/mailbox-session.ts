export function isMailboxExpiredAt(
  mailbox: { expiresAt: Date | string | null },
  now = new Date()
) {
  return Boolean(
    mailbox.expiresAt && new Date(mailbox.expiresAt).getTime() <= now.getTime()
  );
}

export function sessionMessageWindow(session: {
  startedAt: Date;
  expiresAt: Date;
}) {
  // Exclude ties: MySQL stores timestamps at millisecond precision.
  return { gt: session.startedAt, lt: session.expiresAt };
}

export function isSessionMessageVisible(
  session: { startedAt: Date; expiresAt: Date },
  receivedAt: Date
) {
  const window = sessionMessageWindow(session);
  return receivedAt > window.gt && receivedAt < window.lt;
}
