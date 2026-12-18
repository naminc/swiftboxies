import type { MessageKey } from "@/i18n/messages";
import type { DomainInput } from "@/types/domain";
import type { AppSettings } from "@/types/settings";

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const domainPattern = /^(?!-)(?:[a-z0-9-]{1,63}\.)+[a-z]{2,63}$/;
export const localPartPattern = /^[a-z0-9._-]+$/;

function isHttpUrl(value: string) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const CONTACT_MESSAGE_MIN_LENGTH = 10;

export function validateSettingsForm(form: AppSettings): MessageKey | null {
  if (!form.siteName) {
    return "validation.siteNameRequired";
  }

  if (form.siteName.length > 80) {
    return "validation.siteNameLimit";
  }

  if (!form.siteTitle) {
    return "validation.siteTitleRequired";
  }

  if (form.siteTitle.length > 120) {
    return "validation.siteTitleLimit";
  }

  if (!form.heroHeading) {
    return "validation.headingRequired";
  }

  if (form.heroHeading.length > 120) {
    return "validation.headingLimit";
  }

  if (!form.heroSubheading) {
    return "validation.subheadingRequired";
  }

  if (form.heroSubheading.length > 180) {
    return "validation.subheadingLimit";
  }

  if (!form.metaDescription) {
    return "validation.descriptionRequired";
  }

  if (form.metaDescription.length > 300) {
    return "validation.descriptionLimit";
  }

  if (!form.metaKeywords) {
    return "validation.keywordsRequired";
  }

  if (form.metaKeywords.length > 300) {
    return "validation.keywordsLimit";
  }

  if (!form.metaAuthor) {
    return "validation.authorRequired";
  }

  if (form.metaAuthor.length > 80) {
    return "validation.authorLimit";
  }

  if (form.developerUrl.length > 2048) {
    return "validation.urlLimit";
  }

  if (!isHttpUrl(form.developerUrl)) {
    return "validation.invalidUrl";
  }

  if (!emailPattern.test(form.supportEmail)) {
    return "validation.invalidSupportEmail";
  }

  if (!Number.isInteger(form.defaultMailboxExpiryMinutes) || form.defaultMailboxExpiryMinutes < 1) {
    return "validation.positiveExpiry";
  }

  if (!Number.isInteger(form.maxMailboxMessages) || form.maxMailboxMessages < 1) {
    return "validation.positiveMessageLimit";
  }

  if (!Number.isInteger(form.randomLocalPartMinLength) || form.randomLocalPartMinLength < 3) {
    return "validation.randomMin";
  }

  if (!Number.isInteger(form.randomLocalPartMaxLength) || form.randomLocalPartMaxLength > 32) {
    return "validation.randomMax";
  }

  if (form.randomLocalPartMinLength > form.randomLocalPartMaxLength) {
    return "validation.randomRange";
  }

  if (
    !Number.isInteger(form.adminMessageRetentionDays) ||
    form.adminMessageRetentionDays < 1 ||
    form.adminMessageRetentionDays > 365
  ) {
    return "validation.retentionRange";
  }

  if (
    !Number.isInteger(form.cleanupIntervalSeconds) ||
    form.cleanupIntervalSeconds < 30 ||
    form.cleanupIntervalSeconds > 86_400
  ) {
    return "validation.cleanupRange";
  }

  if (!form.maintenanceMessage) {
    return "validation.maintenanceRequired";
  }

  if (form.maintenanceMessage.length > 240) {
    return "validation.maintenanceLimit";
  }

  if (form.reservedLocalParts.length > 64) {
    return "validation.reservedLimit";
  }

  if (form.reservedLocalParts.some((item) => !localPartPattern.test(item))) {
    return "validation.reservedCharacters";
  }

  return null;
}

export function validateDomainInput(input: DomainInput): MessageKey | null {
  if (!input.name) {
    return "validation.domainRequired";
  }

  if (!domainPattern.test(input.name)) {
    return "validation.invalidDomain";
  }

  return null;
}

export function validateContactForm(input: { email: string; message: string }): MessageKey | null {
  if (input.email && !emailPattern.test(input.email)) {
    return "validation.invalidEmail";
  }

  if (input.message.length < CONTACT_MESSAGE_MIN_LENGTH) {
    return "validation.messageLength";
  }

  return null;
}
