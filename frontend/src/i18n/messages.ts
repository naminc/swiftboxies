import { common } from "./common.ts";
import { inbox } from "./inbox.ts";
import { publicMessages } from "./public.ts";
import { admin } from "./admin.ts";
import { notice } from "./notice.ts";
import { validation } from "./validation.ts";
import type { Locale } from "./locale.ts";

const namespaces = { common, inbox, public: publicMessages, admin, notice, validation };
type Namespace = keyof typeof namespaces;
export type MessageKey = {
  [N in Namespace]: `${N}.${keyof (typeof namespaces)[N] & string}`;
}[Namespace];
export type MessageParams = Record<string, string | number>;
export type Translate = (key: MessageKey, params?: MessageParams) => string;

const catalog: Record<Namespace, Record<string, readonly [string, string?]>> = namespaces;

export function translate(locale: Locale, key: MessageKey, params?: MessageParams) {
  const [namespace, id] = key.split(".") as [Namespace, string];
  const [english, vietnamese] = catalog[namespace][id];
  const template = (locale === "vi" ? vietnamese : english) ?? english;
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    const value = params?.[name];
    return typeof value === "number" ? formatNumber(value, locale) : (value ?? placeholder);
  });
}

export function formatNumber(value: number, locale: Locale, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(locale, options).format(value);
}
