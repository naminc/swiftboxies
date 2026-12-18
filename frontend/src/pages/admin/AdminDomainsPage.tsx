import { useLanguage } from "@/i18n/language-context";
import { Edit2, Plus, RefreshCw, Trash2 } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminStatCards } from "@/components/admin/AdminStatCards";
import { DomainFormDialog } from "@/components/admin/domains/DomainFormDialog";
import { StatusMessage } from "@/components/feedback/StatusMessage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminDomains } from "@/hooks/use-admin-domains";
import { usePageTitle } from "@/hooks/use-page-title";
import { formatDate } from "@/lib/date";

export function AdminDomainsPage() {
  const { locale, t } = useLanguage();
  usePageTitle(t("admin.domainsTitle"));

  const {
    domains,
    isLoading,
    isFetching,
    refetch,
    isSubmitting,
    isDeleting,
    pageError,
    stats,
    form,
    setForm,
    formError,
    isDialogOpen,
    setIsDialogOpen,
    isEditing,
    openCreateDialog,
    openEditDialog,
    handleSubmit,
    handleDelete,
  } = useAdminDomains();

  return (
    <div className="min-w-0 space-y-3">
      <AdminPageHeader
        title={t("common.domains")}
        description={t("admin.domainsIntro")}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw className="h-4 w-4" />
              {t("common.refresh")}
            </Button>
            <Button size="sm" onClick={openCreateDialog}>
              <Plus className="h-4 w-4" />
              {t("admin.addDomain")}
            </Button>
          </>
        }
      />

      <AdminStatCards
        items={[
          { label: t("admin.totalDomains"), value: stats.total },
          { label: t("public.activeDomains"), value: stats.active },
          {
            label: t("public.defaultDomain"),
            value: stats.defaultDomain ?? t("common.none"),
            className: "mt-0.5 truncate font-mono text-base font-semibold",
          },
        ]}
      />

      {pageError && <StatusMessage tone="error">{pageError}</StatusMessage>}

      <div className="overflow-hidden rounded-md border border-border bg-card">
        {isLoading ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            {t("inbox.loadingDomains")}
          </div>
        ) : domains.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <div className="text-sm font-medium text-foreground">{t("admin.noDomains")}</div>
            <p className="mt-1 text-sm text-muted-foreground">{t("admin.addFirst")}</p>
            <Button size="sm" className="mt-3" onClick={openCreateDialog}>
              <Plus className="h-4 w-4" />
              {t("admin.addDomain")}
            </Button>
          </div>
        ) : (
          <Table className="text-xs">
            <TableHeader>
              <TableRow>
                <TableHead className="h-8">{t("common.domain")}</TableHead>
                <TableHead className="h-8">{t("common.label")}</TableHead>
                <TableHead className="h-8">{t("common.status")}</TableHead>
                <TableHead className="h-8">{t("common.default")}</TableHead>
                <TableHead className="h-8">{t("common.created")}</TableHead>
                <TableHead className="h-8 w-[96px] text-right">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {domains.map((domain) => (
                <TableRow key={domain.id} className="h-10">
                  <TableCell className="py-1.5">
                    <div className="min-w-[180px] font-mono text-xs font-medium">{domain.name}</div>
                  </TableCell>
                  <TableCell className="py-1.5 text-muted-foreground">
                    {domain.label ?? "-"}
                  </TableCell>
                  <TableCell className="py-1.5">
                    <Badge
                      variant="outline"
                      className={
                        domain.isActive
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "border-muted bg-muted text-muted-foreground"
                      }
                    >
                      {domain.isActive ? t("common.active") : t("common.disabled")}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-1.5">
                    {domain.isDefault ? t("common.yes") : t("common.no")}
                  </TableCell>
                  <TableCell className="py-1.5 text-muted-foreground">
                    {formatDate(domain.createdAt, locale)}
                  </TableCell>
                  <TableCell className="py-1.5">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        aria-label={t("admin.editNamed", { name: domain.name })}
                        onClick={() => openEditDialog(domain)}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        aria-label={t("admin.deleteNamed", { name: domain.name })}
                        onClick={() => void handleDelete(domain)}
                        disabled={isDeleting}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <DomainFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditing={isEditing}
        form={form}
        setForm={setForm}
        formError={formError}
        isSubmitting={isSubmitting}
        onSubmit={() => void handleSubmit()}
      />
    </div>
  );
}
