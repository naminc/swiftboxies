const CURRENT_MAILBOX_KEY = "swift_inbox_current_mailbox";
const SESSIONS_KEY = "swiftboxies_inbox_sessions";

export type StoredMailbox = {
  address: string;
};

export type StoredInboxSession = StoredMailbox & { token: string; expiresAt: string };

function getStorage() {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getStoredMailbox(): StoredMailbox | null {
  const storage = getStorage();
  if (!storage) return null;

  try {
    const raw = storage.getItem(CURRENT_MAILBOX_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredMailbox>;

    if (!parsed.address || typeof parsed.address !== "string" || !parsed.address.includes("@")) {
      return null;
    }

    return { address: parsed.address };
  } catch {
    return null;
  }
}

function readSessions(): StoredInboxSession[] {
  try {
    const data: unknown = JSON.parse(getStorage()?.getItem(SESSIONS_KEY) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.filter(
      (item): item is StoredInboxSession =>
        item &&
        typeof item.address === "string" &&
        typeof item.token === "string" &&
        /^[a-f0-9]{64}$/.test(item.token) &&
        typeof item.expiresAt === "string" &&
        Number.isFinite(Date.parse(item.expiresAt)),
    );
  } catch {
    return [];
  }
}

export function getStoredInboxSession(address: string) {
  return readSessions().find((session) => session.address === address);
}

export function setStoredMailbox({ address, token, expiresAt }: StoredInboxSession) {
  const storage = getStorage();
  if (!storage) return;

  try {
    const sessions = readSessions().filter(
      (item) => item.address !== address && Date.parse(item.expiresAt) > Date.now(),
    );
    storage.setItem(SESSIONS_KEY, JSON.stringify([{ address, token, expiresAt }, ...sessions]));
    storage.setItem(CURRENT_MAILBOX_KEY, JSON.stringify({ address }));
  } catch {
    // Storage can be unavailable in private browsing or locked-down contexts.
  }
}

export function forgetStoredInboxSession(address: string, token: string) {
  try {
    const storage = getStorage();
    const sessions = readSessions();
    if (!sessions.some((item) => item.address === address && item.token === token)) return;
    storage?.setItem(SESSIONS_KEY, JSON.stringify(sessions.filter((item) => item.token !== token)));
  } catch {
    // The API is authoritative when a credential cannot be removed locally.
  }
}

export function clearStoredMailbox(all = true) {
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.removeItem(CURRENT_MAILBOX_KEY);
    if (all) storage.removeItem(SESSIONS_KEY);
  } catch {
    // Ignore storage cleanup failures; backend remains the source of truth.
  }
}
