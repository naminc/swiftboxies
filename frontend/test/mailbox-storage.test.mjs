import assert from "node:assert/strict";
import test from "node:test";
import {
  clearStoredMailbox,
  forgetStoredInboxSession,
  getStoredInboxSession,
  getStoredMailbox,
  setStoredMailbox,
} from "../src/lib/mailbox-storage.ts";

const address = "test@example.com";
const session = { address, token: "a".repeat(64), expiresAt: "2099-01-01T00:00:00.000Z" };

function useMemoryStorage(t) {
  const values = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (name) => values.get(name) ?? null,
      setItem: (name, value) => values.set(name, value),
      removeItem: (name) => values.delete(name),
    },
  };
  t.after(() => delete globalThis.window);
  return values;
}

test("a legacy address restores only the draft, not a session", (t) => {
  const values = useMemoryStorage(t);
  values.set("swift_inbox_current_mailbox", JSON.stringify({ address, token: session.token }));
  assert.deepEqual(getStoredMailbox(), { address });
  assert.equal(getStoredInboxSession(address), undefined);
});

test("sessions restore by address without saving message content", (t) => {
  const values = useMemoryStorage(t);
  setStoredMailbox({ ...session, rawBody: "must not be persisted" });
  assert.deepEqual(getStoredMailbox(), { address });
  assert.deepEqual(getStoredInboxSession(address), session);
  assert.deepEqual(JSON.parse(values.get("swift_inbox_current_mailbox")), { address });
  assert.deepEqual(JSON.parse(values.get("swiftboxies_inbox_sessions")), [session]);
});

test("forgetting one session does not erase the credential for another address", (t) => {
  useMemoryStorage(t);
  const other = { ...session, address: "other@example.com", token: "b".repeat(64) };
  setStoredMailbox(other);
  setStoredMailbox(session);
  forgetStoredInboxSession(address, session.token);
  clearStoredMailbox(false);
  assert.equal(getStoredMailbox(), null);
  assert.equal(getStoredInboxSession(address), undefined);
  assert.deepEqual(getStoredInboxSession(other.address), other);
});
