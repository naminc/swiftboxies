import { Languages } from "lucide-react";
import { useLanguage } from "@/i18n/language-context";
import { parseLocale } from "@/i18n/locale";

export function LanguagePicker() {
  const { locale, setLocale, t } = useLanguage();
  return (
    <label className="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground">
      <Languages className="hidden h-4 w-4 sm:block" aria-hidden="true" />
      <select
        aria-label={t("common.language")}
        value={locale}
        onChange={(event) => setLocale(parseLocale(event.target.value))}
        className="h-8 rounded-md border border-border bg-background px-1.5 text-xs text-foreground"
      >
        <option value="en" lang="en">
          English
        </option>
        <option value="vi" lang="vi">
          Tiếng Việt
        </option>
      </select>
    </label>
  );
}
