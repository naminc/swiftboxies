import assert from "node:assert/strict";
import test from "node:test";
import { LOCALE_STORAGE_KEY, parseLocale, readLocale } from "../src/i18n/locale.ts";
import { translate } from "../src/i18n/messages.ts";
import { getTimeRemaining } from "../src/lib/date.ts";
import { errorMessage } from "../src/lib/errors.ts";
import { displaySiteText } from "../src/lib/site-defaults.ts";

test("defaults to English unless Vietnamese was explicitly saved", () => {
  assert.equal(readLocale({ getItem: () => null }), "en");
  assert.equal(
    readLocale({
      getItem: () => {
        throw new Error("Unavailable");
      },
    }),
    "en",
  );
  assert.equal(parseLocale("vi-VN"), "en");
  assert.equal(readLocale({ getItem: (key) => (key === LOCALE_STORAGE_KEY ? "vi" : null) }), "vi");
});

test("translation changes copy and formats counts without modifying email addresses", () => {
  const params = { messages: 1200, sessions: 2, time: "08:30" };
  assert.match(translate("en", "notice.cleanupDone", params), /1,200/);
  assert.match(translate("vi", "notice.cleanupDone", params), /1\.200/);
  const address = "test@example.com";
  assert.equal(translate("vi", "admin.viewMessages", { address }), `Xem thư của ${address}`);
});

test("switching countdown language does not affect its deadline", () => {
  const target = "2030-01-01T00:01:05Z";
  const now = Date.parse("2030-01-01T00:00:00Z");
  const english = getTimeRemaining(target, now, "en");
  const vietnamese = getTimeRemaining(target, now, "vi");
  assert.equal(english.label, "1m 05s");
  assert.equal(vietnamese.label, "1 phút 05 giây");
  assert.equal(english.ms, vietnamese.ms);
});

test("API errors use status codes and never display raw server details", () => {
  const key = errorMessage({ statusCode: 410, message: "Internal details" }, "inbox.loadError");
  assert.equal(translate("vi", key), "Phiên hộp thư này đã kết thúc.");
  assert.equal(errorMessage(new Error("Internal details"), "inbox.loadError"), "inbox.loadError");
});

test("default site copy is translated and custom site copy is preserved", () => {
  const vietnamese = (key) => translate("vi", key);
  const key = "common.heroHeading";
  assert.equal(displaySiteText(translate("en", key), key, vietnamese), "Email tạm thời miễn phí");
  assert.equal(displaySiteText("Custom Heading", key, vietnamese), "Custom Heading");
});
