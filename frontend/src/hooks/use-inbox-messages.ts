import type { MessageKey } from "@/i18n/messages";
import { useLanguage } from "@/i18n/language-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useInboxEvents } from "@/hooks/use-inbox-events";
import { isClosedInboxError } from "@/hooks/use-current-mailbox";
import { getMailboxMessages } from "@/lib/api";
import { mapInboxMessage } from "@/lib/email-content";
import { errorMessage } from "@/lib/errors";
import { queryKeys } from "@/lib/query-keys";
import type { EmailListItem } from "@/types/message";
import type { InboxMessage } from "@/types/message";
import type { InboxSession } from "@/types/mailbox";

const EMPTY_EMAILS: EmailListItem[] = [];

export function useInboxMessages(
  session: (InboxSession & { token: string }) | null,
  isMailboxExpired: boolean,
) {
  const { locale, t } = useLanguage();
  const queryClient = useQueryClient();
  const mailboxAddress = session?.mailbox.address ?? "";
  const sessionId = session?.id;
  const [closedSessionId, setClosedSessionId] = useState<number | undefined>();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [seenIds, setSeenIds] = useState<Set<string>>(() => new Set());
  const [isRefreshPending, setIsRefreshPending] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const currentMailboxAddressRef = useRef(mailboxAddress);
  currentMailboxAddressRef.current = mailboxAddress;
  const messagesKey = useMemo(
    () => [...queryKeys.mailboxMessages(mailboxAddress), sessionId] as const,
    [mailboxAddress, sessionId],
  );
  const enabled = Boolean(session) && !isMailboxExpired && closedSessionId !== sessionId;
  const mapMessages = useCallback(
    (messages: InboxMessage[]) => messages.map((message) => mapInboxMessage(message, locale)),
    [locale],
  );

  const isStreamConnected = useInboxEvents(
    mailboxAddress,
    sessionId,
    session?.token,
    session?.expiresAt,
    enabled,
  );

  const messagesQuery = useQuery({
    queryKey: messagesKey,
    queryFn: ({ signal }) => getMailboxMessages(mailboxAddress, session!.token, signal),
    enabled,
    retry: (count, err) => !isClosedInboxError(err) && count < 2,
    refetchInterval: enabled ? (isStreamConnected ? 30000 : 5000) : false,
    refetchIntervalInBackground: false,
    select: mapMessages,
  });

  const isClosed = Boolean(
    session && (closedSessionId === sessionId || isClosedInboxError(messagesQuery.error)),
  );
  const hideMessages = isMailboxExpired || isClosed;
  const emails = useMemo(
    () =>
      hideMessages
        ? EMPTY_EMAILS
        : (messagesQuery.data ?? EMPTY_EMAILS).map((item) => ({
            ...item,
            unread: !seenIds.has(item.id),
          })),
    [hideMessages, messagesQuery.data, seenIds],
  );
  const active = emails.find((item) => item.id === activeId) ?? null;
  const isMessagesLoading = enabled && messagesQuery.isPending;

  useEffect(() => {
    setError(null);
    setActiveId(null);
    setSeenIds(new Set());
  }, [sessionId]);

  useEffect(() => {
    if (isClosedInboxError(messagesQuery.error)) setClosedSessionId(sessionId);
  }, [messagesQuery.error, sessionId]);

  useEffect(() => {
    if (isMailboxExpired || (sessionId !== undefined && closedSessionId === sessionId)) {
      setError(null);
      setActiveId(null);
      queryClient.removeQueries({ queryKey: messagesKey, exact: true });
    }
  }, [closedSessionId, isMailboxExpired, messagesKey, queryClient, sessionId]);

  useEffect(() => {
    if (
      mailboxAddress &&
      !isMailboxExpired &&
      messagesQuery.isError &&
      currentMailboxAddressRef.current === mailboxAddress
    ) {
      setError(errorMessage(messagesQuery.error, "inbox.loadError"));
    }
  }, [
    isMailboxExpired,
    mailboxAddress,
    messagesQuery.error,
    messagesQuery.errorUpdatedAt,
    messagesQuery.isError,
  ]);

  useEffect(() => {
    if (messagesQuery.isSuccess && currentMailboxAddressRef.current === mailboxAddress) {
      setError(null);
    }
  }, [mailboxAddress, messagesQuery.dataUpdatedAt, messagesQuery.isSuccess]);

  useEffect(() => {
    setActiveId((cur) => (cur && emails.some((e) => e.id === cur) ? cur : null));
  }, [emails]);

  const handleSelect = useCallback((id: string) => {
    setError(null);
    setActiveId(id);
    setSeenIds((current) => new Set(current).add(id));
  }, []);

  const refetchMessages = useCallback(() => {
    setError(null);
    return messagesQuery.refetch();
  }, [messagesQuery]);

  const clearError = useCallback(() => setError(null), []);

  return {
    emails,
    error: isClosed ? t("inbox.endedHelp") : error ? t(error) : null,
    isClosed,
    active,
    activeId,
    isMessagesLoading,
    isRefreshPending,
    setIsRefreshPending,
    clearError,
    handleSelect,
    refetchMessages,
  };
}
