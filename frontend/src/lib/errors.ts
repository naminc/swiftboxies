import type { MessageKey } from "../i18n/messages.ts";

const statusMessages: Partial<Record<number, MessageKey>> = {
  400: "common.errorInvalid",
  401: "common.errorUnauthorized",
  403: "common.errorForbidden",
  404: "common.errorNotFound",
  408: "common.errorTimeout",
  409: "common.errorConflict",
  410: "common.errorGone",
  422: "common.errorInvalid",
  429: "common.errorRate",
  503: "common.errorUnavailable",
};

export function errorMessage(error: unknown, fallback: MessageKey): MessageKey {
  if (error && typeof error === "object" && "statusCode" in error) {
    const code = error.statusCode;
    if (typeof code === "number") return statusMessages[code] ?? fallback;
  }
  return error instanceof TypeError ? "common.errorNetwork" : fallback;
}
