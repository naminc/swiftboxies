import type { MessageKey, MessageParams } from "@/i18n/messages";
import { useLanguage } from "@/i18n/language-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import {
  deleteAllMailboxes,
  getCleanupStats,
  getSettings,
  runCleanup,
  updateSettings,
} from "@/lib/api";
import { formatDateTime } from "@/lib/date";
import { errorMessage } from "@/lib/errors";
import { clearStoredMailbox } from "@/lib/mailbox-storage";
import { queryKeys } from "@/lib/query-keys";
import { displaySiteText } from "@/lib/site-defaults";

const DELETE_ALL_CONFIRMATION = "DELETE ALL MAILBOXES";
type OperationNotice = { key: MessageKey; params?: MessageParams; ranAt?: string };

export function useAdminOperations() {
  const { locale, t } = useLanguage();
  const queryClient = useQueryClient();
  const [error, setError] = useState<MessageKey | null>(null);
  const [success, setSuccess] = useState<OperationNotice | null>(null);

  const cleanupStatsQuery = useQuery({
    queryKey: queryKeys.cleanupStats,
    queryFn: getCleanupStats,
  });

  const settingsQuery = useQuery({
    queryKey: queryKeys.settings,
    queryFn: getSettings,
  });

  const runCleanupMutation = useMutation({
    mutationFn: runCleanup,
    onSuccess: (result) => {
      setSuccess({
        key: "notice.cleanupDone",
        params: { messages: result.deletedMessages, sessions: result.deletedSessions },
        ranAt: result.ranAt,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.cleanupStats });
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminMailboxesRoot });
    },
  });

  const deleteAllMailboxesMutation = useMutation({
    mutationFn: deleteAllMailboxes,
    onSuccess: (result) => {
      clearStoredMailbox();
      queryClient.removeQueries({ queryKey: ["mailbox"] });
      queryClient.removeQueries({ queryKey: ["admin", "mailbox"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.cleanupStats });
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminMailboxesRoot });
      setSuccess({
        key: "notice.deleteAllDone",
        params: { mailboxes: result.deletedMailboxes, messages: result.deletedMessages },
        ranAt: result.ranAt,
      });
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: updateSettings,
    onSuccess: (nextSettings) => {
      queryClient.setQueryData(queryKeys.settings, nextSettings);
      void queryClient.invalidateQueries({ queryKey: queryKeys.publicSettings });
    },
  });

  const handleRefresh = async () => {
    setError(null);
    await Promise.all([cleanupStatsQuery.refetch(), settingsQuery.refetch()]);
  };

  const handleRunCleanup = async () => {
    const confirmed = window.confirm(t("notice.confirmCleanup"));

    if (!confirmed) return;

    setError(null);
    setSuccess(null);

    try {
      await runCleanupMutation.mutateAsync();
    } catch (nextError) {
      setError(errorMessage(nextError, "notice.cleanupError"));
    }
  };

  const handleDeleteAllMailboxes = async () => {
    const confirmation = window.prompt(
      t("notice.confirmDeleteAll", { phrase: DELETE_ALL_CONFIRMATION }),
    );

    if (confirmation !== DELETE_ALL_CONFIRMATION) return;

    setError(null);
    setSuccess(null);

    try {
      await deleteAllMailboxesMutation.mutateAsync({
        confirmation: "DELETE_ALL_MAILBOXES",
      });
    } catch (nextError) {
      setError(errorMessage(nextError, "notice.deleteAllError"));
    }
  };

  const handleToggleMaintenance = async () => {
    if (!settingsQuery.data) return;

    const nextMaintenanceMode = !settingsQuery.data.maintenanceMode;
    const confirmed = window.confirm(
      t(nextMaintenanceMode ? "notice.confirmMaintenanceOn" : "notice.confirmMaintenanceOff"),
    );

    if (!confirmed) return;

    setError(null);
    setSuccess(null);

    try {
      await updateSettingsMutation.mutateAsync({
        maintenanceMode: nextMaintenanceMode,
      });
      setSuccess({ key: nextMaintenanceMode ? "notice.maintenanceOn" : "notice.maintenanceOff" });
    } catch (nextError) {
      setError(errorMessage(nextError, "notice.maintenanceError"));
    }
  };

  const pageError =
    error ??
    (cleanupStatsQuery.isError
      ? errorMessage(cleanupStatsQuery.error, "notice.cleanupStatsError")
      : settingsQuery.isError
        ? errorMessage(settingsQuery.error, "notice.loadSettingsError")
        : null);

  return {
    stats: cleanupStatsQuery.data,
    isLoading: cleanupStatsQuery.isPending,
    isSettingsLoading: settingsQuery.isPending,
    isRunning: runCleanupMutation.isPending,
    isDeletingAllMailboxes: deleteAllMailboxesMutation.isPending,
    isMaintenanceMode: Boolean(settingsQuery.data?.maintenanceMode),
    isTogglingMaintenance: updateSettingsMutation.isPending,
    maintenanceMessage: displaySiteText(
      settingsQuery.data?.maintenanceMessage,
      "common.maintenanceNotice",
      t,
    ),
    pageError: pageError ? t(pageError) : null,
    success: success
      ? t(success.key, {
          ...success.params,
          ...(success.ranAt ? { time: formatDateTime(success.ranAt, locale) } : {}),
        })
      : null,
    handleRefresh,
    handleRunCleanup,
    handleDeleteAllMailboxes,
    handleToggleMaintenance,
  };
}
