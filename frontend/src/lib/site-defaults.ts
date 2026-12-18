import type { PublicSettings } from "@/types/settings";
import { translate, type MessageKey, type Translate } from "../i18n/messages.ts";

export const SITE_URL = "https://swiftboxies.com/";

export const SITE_DEFAULTS: Pick<
  PublicSettings,
  | "siteName"
  | "siteTitle"
  | "heroHeading"
  | "heroSubheading"
  | "metaKeywords"
  | "metaDescription"
  | "metaAuthor"
  | "developerUrl"
> = {
  siteName: "SwiftBoxies",
  siteTitle: "SwiftBoxies - Free Temporary Email",
  heroHeading: "Free Temporary Email",
  heroSubheading: "Free, fast, shared temporary email address.",
  metaKeywords: "temporary email,temp mail,disposable email,free email,shared inbox",
  metaDescription:
    "SwiftBoxies provides fast, shared temporary email addresses and short-lived inbox sessions.",
  metaAuthor: "NAMINC",
  developerUrl: "https://naminc.dev",
};

export function displaySiteText(value: string | undefined, fallback: MessageKey, t: Translate) {
  return !value?.trim() || value === translate("en", fallback) ? t(fallback) : value;
}
