import type { Locale } from "../i18n/locale.ts";
import { formatNumber, translate } from "../i18n/messages.ts";

export function formatDate(value: string | null | undefined, locale: Locale = "en") {
  if (!value) return translate(locale, "common.never");

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: string, locale: Locale = "en") {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatRelativeTime(value: string, locale: Locale = "en") {
  const timestamp = new Date(value).getTime();
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));

  if (seconds < 60) return translate(locale, "common.justNow");

  const relative = new Intl.RelativeTimeFormat(locale, { style: "short" });

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return relative.format(-minutes, "minute");

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return relative.format(-hours, "hour");

  const days = Math.floor(hours / 24);
  if (days < 7) return relative.format(-days, "day");

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
  }).format(new Date(value));
}

export function getTimeRemaining(target: string | null, now = Date.now(), locale: Locale = "en") {
  if (!target) return null;

  const targetTime = new Date(target).getTime();

  if (!Number.isFinite(targetTime)) return null;

  const ms = targetTime - now;

  if (ms <= 0) {
    return {
      isExpired: true,
      label: translate(locale, "inbox.expired"),
      ms: 0,
    };
  }

  const totalSeconds = Math.ceil(ms / 1000);

  if (totalSeconds < 60) {
    return {
      isExpired: false,
      label: translate(locale, "common.countSeconds", { count: totalSeconds }),
      ms,
    };
  }

  const totalMinutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (totalMinutes < 60) {
    return {
      isExpired: false,
      label: translate(locale, "common.countMinutesSeconds", {
        minutes: totalMinutes,
        seconds: formatNumber(seconds, locale, { minimumIntegerDigits: 2 }),
      }),
      ms,
    };
  }

  const hours = Math.floor(totalMinutes / 60);

  return {
    isExpired: false,
    label: translate(locale, "common.countHours", { count: hours }),
    ms,
  };
}
