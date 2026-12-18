import { useLanguage } from "@/i18n/language-context";
import { formatNumber } from "@/i18n/messages";
import { AlertTriangle, Power, RefreshCw, RotateCcw, Trash2 } from "lucide-react";

import { StatusMessage } from "@/components/feedback/StatusMessage";
import { Button } from "@/components/ui/button";
import { useAdminOperations } from "@/hooks/use-admin-operations";
import { usePageTitle } from "@/hooks/use-page-title";

export function AdminOperationsPage() {
  const { locale, t } = useLanguage();
  usePageTitle(t("admin.operationsTitle"));

  const {
    stats,
    isLoading,
    isSettingsLoading,
    isRunning,
    isDeletingAllMailboxes,
    isMaintenanceMode,
    isTogglingMaintenance,
    maintenanceMessage,
    pageError,
    success,
    handleRefresh,
    handleRunCleanup,
    handleDeleteAllMailboxes,
    handleToggleMaintenance,
  } = useAdminOperations();

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-col gap-2 border-b border-border pb-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {t("admin.operations")}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-5 text-muted-foreground">
            {t("admin.operationsIntro")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <Button
            variant={isMaintenanceMode ? "default" : "outline"}
            size="sm"
            onClick={() => void handleToggleMaintenance()}
            disabled={isSettingsLoading || isTogglingMaintenance}
          >
            <Power className="h-4 w-4" />
            {isTogglingMaintenance
              ? t("admin.updating")
              : isMaintenanceMode
                ? t("admin.disableMaintenance")
                : t("admin.enableMaintenance")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleRefresh()}
            disabled={isLoading || isRunning}
          >
            <RefreshCw className="h-4 w-4" />
            {t("common.refresh")}
          </Button>
          <Button size="sm" onClick={handleRunCleanup} disabled={isLoading || isRunning}>
            <RotateCcw className="h-4 w-4" />
            {isRunning ? t("admin.running") : t("admin.runCleanup")}
          </Button>
        </div>
      </div>

      {pageError && <StatusMessage tone="error">{pageError}</StatusMessage>}

      {success && <StatusMessage tone="success">{success}</StatusMessage>}

      {isMaintenanceMode && (
        <StatusMessage tone="warning">
          <span className="inline-flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {t("admin.maintenanceActive")}
              {maintenanceMessage && <span className="mt-1 block">{maintenanceMessage}</span>}
            </span>
          </span>
        </StatusMessage>
      )}

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-md border border-border bg-card p-3">
          <div className="text-xs text-muted-foreground">{t("admin.expiredSessions")}</div>
          <div className="mt-0.5 text-xl font-semibold">
            {isLoading ? "-" : formatNumber(stats?.expiredSessions ?? 0, locale)}
          </div>
        </div>
        <div className="rounded-md border border-border bg-card p-3">
          <div className="text-xs text-muted-foreground">{t("admin.purgeableMessages")}</div>
          <div className="mt-0.5 text-xl font-semibold">
            {isLoading ? "-" : formatNumber(stats?.purgeableMessages ?? 0, locale)}
          </div>
        </div>
        <div className="rounded-md border border-border bg-card p-3">
          <div className="text-xs text-muted-foreground">{t("admin.messageRetention")}</div>
          <div className="mt-0.5 text-xl font-semibold">
            {isLoading ? "-" : formatNumber(stats?.messageRetentionDays ?? 0, locale)}
          </div>
        </div>
        <div className="rounded-md border border-border bg-card p-3">
          <div className="text-xs text-muted-foreground">{t("admin.totalMailboxes")}</div>
          <div className="mt-0.5 text-xl font-semibold">
            {isLoading ? "-" : formatNumber(stats?.totalMailboxes ?? 0, locale)}
          </div>
        </div>
        <div className="rounded-md border border-border bg-card p-3">
          <div className="text-xs text-muted-foreground">{t("admin.totalMessages")}</div>
          <div className="mt-0.5 text-xl font-semibold">
            {isLoading ? "-" : formatNumber(stats?.totalMessages ?? 0, locale)}
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">{t("admin.cleanupKeepsAddresses")}</p>

      <div className="rounded-md border border-border bg-card p-3">
        {isLoading ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            {t("admin.loadingCleanup")}
          </div>
        ) : (
          <div className="grid gap-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
              <span className="text-muted-foreground">{t("admin.backgroundCleanup")}</span>
              <span className="font-medium text-foreground">
                {t(
                  stats
                    ? stats.automaticCleanupEnabled
                      ? "common.enabled"
                      : "common.disabled"
                    : "common.notAvailable",
                )}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground">{t("admin.schedule")}</span>
              <span className="font-medium text-foreground">
                {stats?.automaticCleanupEnabled
                  ? t("admin.interval", { count: stats.cleanupIntervalSeconds })
                  : "-"}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-sm font-medium text-destructive">{t("admin.dangerZone")}</div>
            <p className="mt-1 text-sm text-muted-foreground">{t("admin.deleteAllWarning")}</p>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => void handleDeleteAllMailboxes()}
            disabled={isLoading || isRunning || isDeletingAllMailboxes || !stats?.totalMailboxes}
          >
            <Trash2 className="h-4 w-4" />
            {isDeletingAllMailboxes ? t("admin.deleting") : t("admin.deleteAll")}
          </Button>
        </div>
      </div>
    </div>
  );
}
