import assert from "node:assert/strict";
import test from "node:test";
import {
  isMailboxExpiredAt,
  isSessionMessageVisible
} from "../src/utils/mailbox-session";

const now = new Date("2026-12-18T12:00:00.000Z");

test("active and non-expiring sessions stay readable", () => {
  assert.equal(isMailboxExpiredAt({ expiresAt: null }, now), false);
  assert.equal(
    isMailboxExpiredAt(
      { expiresAt: new Date("2026-12-18T12:00:01.000Z") },
      now
    ),
    false
  );
});

test("session expires exactly at its deadline", () => {
  assert.equal(isMailboxExpiredAt({ expiresAt: now }, now), true);
  assert.equal(
    isMailboxExpiredAt({ expiresAt: "2026-12-18T11:59:59.000Z" }, now),
    true
  );
});

test("new sessions cannot see earlier or tied arrivals even if parsing finishes later", () => {
  const a = {
    startedAt: new Date(now.getTime() - 10),
    expiresAt: new Date(now.getTime() + 10)
  };
  const b = { startedAt: now, expiresAt: new Date(now.getTime() + 10) };
  const beforeB = new Date(now.getTime() - 1);
  const afterB = new Date(now.getTime() + 1);
  assert.equal(isSessionMessageVisible(a, beforeB), true);
  assert.equal(isSessionMessageVisible(b, beforeB), false);
  assert.equal(isSessionMessageVisible(b, now), false);
  assert.equal(isSessionMessageVisible(a, afterB), true);
  assert.equal(isSessionMessageVisible(b, afterB), true);
  assert.equal(isSessionMessageVisible(b, b.expiresAt), false);
});
