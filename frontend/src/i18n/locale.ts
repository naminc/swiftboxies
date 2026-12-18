export const LOCALE_STORAGE_KEY = "swiftboxies_locale";
export type Locale = "en" | "vi";

export function parseLocale(value: unknown): Locale {
  return value === "vi" ? "vi" : "en";
}

export function readLocale(storage: Pick<Storage, "getItem">): Locale {
  try {
    return parseLocale(storage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return "en";
  }
}
