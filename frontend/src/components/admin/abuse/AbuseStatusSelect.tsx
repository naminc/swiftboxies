import { useLanguage } from "@/i18n/language-context";
import type { AbuseReportStatus } from "@/types/abuse";

type AbuseStatusSelectProps = {
  value: AbuseReportStatus;
  onChange: (status: AbuseReportStatus) => void;
  disabled?: boolean;
  className?: string;
};

export function AbuseStatusSelect({
  value,
  onChange,
  disabled,
  className,
}: AbuseStatusSelectProps) {
  const { t } = useLanguage();
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value as AbuseReportStatus)}
      disabled={disabled}
      className={className}
    >
      <option value="new">{t("admin.abuseNew")}</option>
      <option value="reviewed">{t("admin.abuseReviewed")}</option>
      <option value="resolved">{t("admin.abuseResolved")}</option>
    </select>
  );
}
