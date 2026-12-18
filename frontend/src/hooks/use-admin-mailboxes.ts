import type { MessageKey } from "@/i18n/messages";
import { useLanguage } from "@/i18n/language-context";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { deleteAdminMailbox, getAdminMailboxMessages, getDomains, listMailboxes } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { queryKeys } from "@/lib/query-keys";
import type { ListMailboxesParams, MailboxListItem, MailboxListResponse } from "@/types/mailbox";

const PAGE_LIMIT = 10;

const EMPTY_MAILBOXES: MailboxListResponse = {
  items: [],
  meta: {
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  },
};

export function useAdminMailboxes(table: { params: ListMailboxesParams }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [error, setError] = useState<MessageKey | null>(null);
  const [selectedMailbox, setSelectedMailbox] = useState<MailboxListItem | null>(null);

  const domainsQuery = useQuery({
    queryKey: queryKeys.domains,
    queryFn: getDomains,
  });

  const mailboxesQuery = useQuery({
    queryKey: queryKeys.adminMailboxes(table.params),
    queryFn: () => listMailboxes(table.params),
    placeholderData: keepPreviousData,
  });

  const selectedAddress = selectedMailbox?.address ?? "";
  const messagesQuery = useQuery({
    queryKey: queryKeys.adminMailboxMessages(selectedAddress),
    queryFn: () => getAdminMailboxMessages(selectedAddress),
    enabled: Boolean(selectedAddress),
  });

  const deleteMailboxMutation = useMutation({
    mutationFn: deleteAdminMailbox,
    onSuccess: (_data, address) => {
      queryClient.removeQueries({ queryKey: queryKeys.mailbox(address) });
      queryClient.removeQueries({ queryKey: queryKeys.mailboxMessages(address) });
      queryClient.removeQueries({ queryKey: queryKeys.adminMailboxMessages(address) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminMailboxesRoot });
      void queryClient.invalidateQueries({ queryKey: queryKeys.cleanupStats });
    },
  });

  const mailboxes = mailboxesQuery.data ?? EMPTY_MAILBOXES;
  const messages = messagesQuery.data ?? [];
  const pageError =
    error ??
    (mailboxesQuery.isError ? errorMessage(mailboxesQuery.error, "notice.loadMailboxes") : null);
  const messagesError = messagesQuery.isError
    ? errorMessage(messagesQuery.error, "notice.loadMessages")
    : null;

  const openMessages = (mailbox: MailboxListItem) => {
    setSelectedMailbox(mailbox);
    void queryClient.invalidateQueries({
      queryKey: queryKeys.adminMailboxMessages(mailbox.address),
    });
  };

  const handleDelete = async (mailbox: MailboxListItem) => {
    const confirmed = window.confirm(t("notice.confirmMailbox", { address: mailbox.address }));

    if (!confirmed) return;

    setError(null);

    try {
      await deleteMailboxMutation.mutateAsync(mailbox.address);

      if (selectedMailbox?.address === mailbox.address) {
        setSelectedMailbox(null);
      }
    } catch (nextError) {
      setError(errorMessage(nextError, "notice.removeMailbox"));
    }
  };

  return {
    domains: domainsQuery.data ?? [],
    mailboxes,
    isLoading: mailboxesQuery.isPending,
    isFetching: mailboxesQuery.isFetching,
    refetch: mailboxesQuery.refetch,
    pageError: pageError ? t(pageError) : null,
    totalPages: mailboxes.meta.totalPages || 1,
    selectedMailbox,
    setSelectedMailbox,
    messages,
    messagesError: messagesError ? t(messagesError) : null,
    isMessagesLoading: messagesQuery.isPending,
    openMessages,
    handleDelete,
    isDeleting: deleteMailboxMutation.isPending,
  };
}
