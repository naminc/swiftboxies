import { Prisma } from "@prisma/client";
import env from "../configs/env";
import prisma from "../configs/prisma";
import { ApiError } from "../utils/api-error";

export type AppSettings = {
  siteName: string;
  siteTitle: string;
  heroHeading: string;
  heroSubheading: string;
  metaKeywords: string;
  metaDescription: string;
  metaAuthor: string;
  developerUrl: string;
  supportEmail: string;
  defaultMailboxExpiryMinutes: number;
  maxMailboxMessages: number;
  randomLocalPartMinLength: number;
  randomLocalPartMaxLength: number;
  adminMessageRetentionDays: number;
  automaticCleanupEnabled: boolean;
  cleanupIntervalSeconds: number;
  allowPublicMailboxCreation: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  reservedLocalParts: string[];
};

export const DEFAULT_SETTINGS: AppSettings = {
  siteName: "SwiftBoxies",
  siteTitle: "SwiftBoxies - Free Temporary Email",
  heroHeading: "Free Temporary Email",
  heroSubheading: "Free, fast, shared temporary email address.",
  metaKeywords:
    "temporary email,temp mail,disposable email,free email,shared inbox",
  metaDescription:
    "SwiftBoxies provides fast, shared temporary email addresses and short-lived inbox sessions.",
  metaAuthor: "NAMINC",
  developerUrl: "https://naminc.dev",
  supportEmail: "support@example.com",
  defaultMailboxExpiryMinutes: 60,
  maxMailboxMessages: 100,
  randomLocalPartMinLength: 6,
  randomLocalPartMaxLength: 10,
  adminMessageRetentionDays: 30,
  automaticCleanupEnabled: true,
  cleanupIntervalSeconds: Math.max(
    30,
    Math.min(86_400, env.CLEANUP_INTERVAL_SECONDS)
  ),
  allowPublicMailboxCreation: true,
  maintenanceMode: false,
  maintenanceMessage:
    "SwiftBoxies is under maintenance. Existing inboxes can be viewed, but new addresses and mailbox changes are paused.",
  reservedLocalParts: [
    "admin",
    "administrator",
    "root",
    "postmaster",
    "hostmaster",
    "webmaster",
    "mailer-daemon",
    "abuse",
    "security",
    "support",
    "info",
    "contact",
    "noreply",
    "no-reply",
    "catch",
    "catchall"
  ]
};

const settingKeys = Object.keys(DEFAULT_SETTINGS) as Array<keyof AppSettings>;

const CACHE_TTL_MS = 15_000;
let settingsCache: { value: AppSettings; expiresAt: number } | null = null;

function invalidateSettingsCache() {
  settingsCache = null;
}

function isSettingKey(value: string): value is keyof AppSettings {
  return settingKeys.includes(value as keyof AppSettings);
}

function normalizeValue<Key extends keyof AppSettings>(
  key: Key,
  value: Prisma.JsonValue
): AppSettings[Key] {
  const fallback = DEFAULT_SETTINGS[key];

  if (Array.isArray(fallback)) {
    return (
      Array.isArray(value) && value.every(item => typeof item === "string")
        ? value
        : fallback
    ) as AppSettings[Key];
  }

  if (typeof fallback === "string") {
    return (typeof value === "string" ? value : fallback) as AppSettings[Key];
  }

  if (typeof fallback === "number") {
    return (typeof value === "number" ? value : fallback) as AppSettings[Key];
  }

  return (typeof value === "boolean" ? value : fallback) as AppSettings[Key];
}

async function fetchSettings(): Promise<AppSettings> {
  const rows = await prisma.setting.findMany({
    where: {
      key: {
        in: settingKeys
      }
    }
  });

  const settings: AppSettings = { ...DEFAULT_SETTINGS };

  rows.forEach(row => {
    if (isSettingKey(row.key)) {
      settings[row.key] = normalizeValue(row.key, row.value) as never;
    }
  });

  return settings;
}

export async function getSettings(): Promise<AppSettings> {
  if (settingsCache && Date.now() < settingsCache.expiresAt) {
    return settingsCache.value;
  }

  const settings = await fetchSettings();

  settingsCache = { value: settings, expiresAt: Date.now() + CACHE_TTL_MS };

  return settings;
}

export async function getPublicSettings() {
  const settings = await getSettings();

  return {
    siteName: settings.siteName,
    siteTitle: settings.siteTitle,
    heroHeading: settings.heroHeading,
    heroSubheading: settings.heroSubheading,
    metaKeywords: settings.metaKeywords,
    metaDescription: settings.metaDescription,
    metaAuthor: settings.metaAuthor,
    developerUrl: settings.developerUrl,
    supportEmail: settings.supportEmail,
    adminMessageRetentionDays: settings.adminMessageRetentionDays,
    randomLocalPartMinLength: settings.randomLocalPartMinLength,
    randomLocalPartMaxLength: settings.randomLocalPartMaxLength,
    maintenanceMode: settings.maintenanceMode,
    maintenanceMessage: settings.maintenanceMessage
  };
}

export async function assertMaintenanceModeDisabled() {
  const settings = await getSettings();

  if (settings.maintenanceMode) {
    throw ApiError.serviceUnavailable(settings.maintenanceMessage);
  }

  return settings;
}

export async function updateSettings(input: Partial<AppSettings>) {
  const currentSettings = await getSettings();
  const nextSettings = { ...currentSettings, ...input };

  if (
    nextSettings.randomLocalPartMinLength >
    nextSettings.randomLocalPartMaxLength
  ) {
    throw ApiError.badRequest(
      "Random local part min length must be less than or equal to max length"
    );
  }

  const entries = Object.entries(input) as Array<
    [keyof AppSettings, AppSettings[keyof AppSettings]]
  >;

  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value }
      })
    )
  );

  invalidateSettingsCache();

  return getSettings();
}

export async function seedDefaultSettings() {
  await updateSettings(DEFAULT_SETTINGS);
}
