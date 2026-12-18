import type { MessageKey } from "@/i18n/messages";
import { useLanguage } from "@/i18n/language-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  ApiRequestError,
  closeInboxSession,
  createMailbox,
  getInboxSession,
  getPublicDomains,
  renewInboxSession,
} from "@/lib/api";
import { getTimeRemaining } from "@/lib/date";
import { errorMessage } from "@/lib/errors";
import { normalizeLocalPart, parseMailboxAddress, randomLocalPart } from "@/lib/mailbox-address";
import {
  clearStoredMailbox,
  forgetStoredInboxSession,
  getStoredInboxSession,
  getStoredMailbox,
  setStoredMailbox,
} from "@/lib/mailbox-storage";
import { queryKeys } from "@/lib/query-keys";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { displaySiteText } from "@/lib/site-defaults";
import type { InboxSession } from "@/types/mailbox";

export function isClosedInboxError(error: unknown) {
  return error instanceof ApiRequestError && [401, 404, 410].includes(error.statusCode);
}

export function useCurrentMailbox() {
  const { locale, t } = useLanguage();
  const queryClient = useQueryClient();
  const [saved] = useState(() => getStoredMailbox());
  const [username, setUsername] = useState(
    () => (saved && parseMailboxAddress(saved.address)?.localPart) || randomLocalPart(),
  );
  const [domain, setDomain] = useState(
    () => (saved && parseMailboxAddress(saved.address)?.domain) || "",
  );
  const [current, setCurrent] = useState<(InboxSession & { token: string }) | null>(null);
  const [restoring, setRestoring] = useState(Boolean(saved));
  const [pending, setPending] = useState<"open" | "random" | "renew" | "delete" | null>(null);
  const busy = useRef(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const [now, setNow] = useState(Date.now);

  const domains = useQuery({ queryKey: queryKeys.publicDomains, queryFn: getPublicDomains });
  const settings = usePublicSettings();
  const isMaintenanceMode = Boolean(settings.data?.maintenanceMode);
  const domainOptions = (domains.data ?? []).map((item) => ({
    id: item.id,
    value: item.name,
    label: item.label,
  }));
  const preferredDomain = domains.data?.find((item) => item.isDefault) ?? domains.data?.[0];
  const selectedDomain = domains.data?.find((item) => item.name === domain) ?? preferredDomain;
  const expiry = getTimeRemaining(current?.expiresAt ?? null, now, locale);
  const isMailboxExpired = Boolean(expiry?.isExpired);
  const errorKey =
    error ?? (domains.isError ? errorMessage(domains.error, "common.errorDomains") : null);

  useEffect(() => {
    if (!current) return;
    const updateClock = () => setNow(Date.now());
    const interval = window.setInterval(updateClock, 1000);
    document.addEventListener("visibilitychange", updateClock);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", updateClock);
    };
  }, [current]);

  useEffect(() => {
    if (!saved) return;
    const stored = getStoredInboxSession(saved.address);
    if (!stored) {
      setRestoring(false);
      return;
    }
    const controller = new AbortController();
    void getInboxSession(stored.address, stored.token, controller.signal)
      .then((next) => {
        if (controller.signal.aborted) return;
        setNow(Date.now());
        setCurrent({ ...next, token: stored.token });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (isClosedInboxError(err)) forgetStoredInboxSession(stored.address, stored.token);
        else setError(errorMessage(err, "inbox.restoreError"));
      })
      .finally(() => {
        if (!controller.signal.aborted) setRestoring(false);
      });
    return () => controller.abort();
  }, [saved]);

  function removeInboxCache(session: InboxSession) {
    queryClient.removeQueries({
      queryKey: [...queryKeys.mailboxMessages(session.mailbox.address), session.id],
    });
  }

  function activate(next: InboxSession, token: string) {
    if (current && current.id !== next.id) removeInboxCache(current);
    setNow(Date.now());
    setCurrent({ ...next, token });
    setUsername(next.mailbox.localPart);
    setDomain(next.mailbox.domain.name);
    setStoredMailbox({ address: next.mailbox.address, token, expiresAt: next.expiresAt });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.mailboxMessages(next.mailbox.address),
    });
  }

  async function open(localPart?: string) {
    if (!selectedDomain) throw new Error("No active domains are available");
    if (localPart) {
      const address = `${localPart}@${selectedDomain.name}`;
      const stored =
        current?.mailbox.address === address ? current : getStoredInboxSession(address);
      if (stored) {
        try {
          activate(await getInboxSession(address, stored.token), stored.token);
          return;
        } catch (err) {
          if (!isClosedInboxError(err)) throw err;
          forgetStoredInboxSession(address, stored.token);
        }
      }
    }
    const next = await createMailbox({ domainId: selectedDomain.id, localPart });
    activate(next, next.token);
  }

  async function run(action: NonNullable<typeof pending>, task: () => Promise<void>) {
    if (busy.current || restoring) return;
    busy.current = true;
    setError(null);
    setPending(action);
    try {
      await task();
    } catch (err) {
      setError(errorMessage(err, "inbox.updateError"));
    } finally {
      setPending(null);
      busy.current = false;
    }
  }

  function handleCreate() {
    if (!isMaintenanceMode) void run("open", () => open(normalizeLocalPart(username) || undefined));
  }

  function handleRandom() {
    if (!isMaintenanceMode) void run("random", () => open());
  }

  function handleRenew() {
    if (!current || isMaintenanceMode) return;
    void run("renew", async () => {
      try {
        activate(await renewInboxSession(current.mailbox.address, current.token), current.token);
      } catch (err) {
        if (!isClosedInboxError(err)) throw err;
        forgetStoredInboxSession(current.mailbox.address, current.token);
        removeInboxCache(current);
        setCurrent(null);
        const next = await createMailbox({
          domainId: current.mailbox.domain.id,
          localPart: current.mailbox.localPart,
        });
        activate(next, next.token);
      }
    });
  }

  function handleDelete() {
    if (!current || !window.confirm(t("inbox.confirmDelete"))) return;
    void run("delete", async () => {
      await closeInboxSession(current.mailbox.address, current.token);
      forgetStoredInboxSession(current.mailbox.address, current.token);
      clearStoredMailbox(false);
      removeInboxCache(current);
      setCurrent(null);
      if (!isMaintenanceMode) {
        try {
          await open();
        } catch {
          setError("inbox.newAddressError");
        }
      }
    });
  }

  return {
    session: current,
    mailboxAddress: current?.mailbox.address ?? "",
    username,
    domain: selectedDomain?.name ?? "",
    error: errorKey ? t(errorKey) : null,
    setError,
    domainOptions,
    isDomainsLoading: domains.isPending,
    isMaintenanceMode,
    maintenanceMessage: displaySiteText(
      settings.data?.maintenanceMessage,
      "common.maintenanceNotice",
      t,
    ),
    isMailboxExpired,
    expiryLabel: expiry
      ? isMailboxExpired
        ? expiry.label
        : t("inbox.expiresIn", { time: expiry.label })
      : null,
    expiryTone: isMailboxExpired
      ? ("expired" as const)
      : expiry && expiry.ms <= 300_000
        ? ("warning" as const)
        : ("active" as const),
    isBusy: domains.isPending || settings.isPending || restoring || pending !== null,
    isGetEmailPending: restoring || pending === "open",
    isRenewing: pending === "renew",
    handleUsernameChange: (value: string) => setUsername(normalizeLocalPart(value)),
    handleDomainChange: setDomain,
    handleCreate,
    handleRandom,
    handleDelete,
    handleRenew,
  };
}
