import { useLanguage } from "@/i18n/language-context";
import { Button } from "@/components/ui/button";

type DataTablePaginationProps = {
  page: number;
  totalPages: number;
  isLoading: boolean;
  onPrev: () => void;
  onNext: () => void;
};

export function DataTablePagination({
  page,
  totalPages,
  isLoading,
  onPrev,
  onNext,
}: DataTablePaginationProps) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <span>{t("common.pagination", { page, total: totalPages })}</span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={isLoading || page <= 1} onClick={onPrev}>
          {t("common.previous")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={isLoading || page >= totalPages}
          onClick={onNext}
        >
          {t("common.next")}
        </Button>
      </div>
    </div>
  );
}
