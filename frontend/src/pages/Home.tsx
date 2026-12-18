import { useCallback } from "react";

import { EmailCreator } from "@/components/tempmail/EmailCreator";
import { EmailViewer } from "@/components/tempmail/EmailViewer";
import { StatusMessage } from "@/components/feedback/StatusMessage";
import { Footer } from "@/components/tempmail/Footer";
import { Header } from "@/components/tempmail/Header";
import { InboxList } from "@/components/tempmail/InboxList";
import { Toolbar } from "@/components/tempmail/Toolbar";
import { useCurrentMailbox } from "@/hooks/use-current-mailbox";
import { useInboxMessages } from "@/hooks/use-inbox-messages";
import { usePageTitle } from "@/hooks/use-page-title";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { displaySiteText } from "@/lib/site-defaults";
import { useLanguage } from "@/i18n/language-context";

export function Home() {
  const { t } = useLanguage();
  const { data: publicSettings } = usePublicSettings();

  const siteTitle = displaySiteText(publicSettings?.siteTitle, "common.brandTitle", t);
  const heroHeading = displaySiteText(publicSettings?.heroHeading, "common.heroHeading", t);
  const heroSubheading = displaySiteText(
    publicSettings?.heroSubheading,
    "common.heroSubheading",
    t,
  );

  usePageTitle(siteTitle);

  const mb = useCurrentMailbox();

  const inbox = useInboxMessages(mb.session, mb.isMailboxExpired);
  const visibleError = mb.error ?? inbox.error;

  const isBusy = mb.isBusy || inbox.isRefreshPending;

  const handleRefresh = useCallback(() => {
    if (inbox.isRefreshPending || mb.isBusy || !mb.session || inbox.isClosed) return;

    inbox.clearError();

    if (mb.isMailboxExpired) {
      mb.setError("inbox.expiredHelp");
      return;
    }

    inbox.setIsRefreshPending(true);

    void inbox.refetchMessages().finally(() => inbox.setIsRefreshPending(false));
  }, [inbox, mb]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <EmailCreator
        username={mb.username}
        domain={mb.domain}
        domains={mb.domainOptions}
        title={heroHeading}
        subtitle={heroSubheading}
        isLoading={mb.isDomainsLoading}
        isGenerating={mb.isGetEmailPending}
        disabled={isBusy || mb.isMaintenanceMode}
        onUsernameChange={mb.handleUsernameChange}
        onDomainChange={mb.handleDomainChange}
        onGenerate={mb.handleCreate}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-10">
        {visibleError && (
          <StatusMessage tone="error" className="mb-4">
            {visibleError}
          </StatusMessage>
        )}

        {mb.isMaintenanceMode && (
          <StatusMessage tone="warning" className="mb-4">
            {mb.maintenanceMessage}
          </StatusMessage>
        )}

        <Toolbar
          email={mb.mailboxAddress}
          disabled={isBusy || mb.isMaintenanceMode}
          expiryLabel={inbox.isClosed ? t("inbox.sessionEnded") : mb.expiryLabel}
          expiryTone={inbox.isClosed ? "expired" : mb.expiryTone}
          isExpired={!mb.session || mb.isMailboxExpired || inbox.isClosed}
          isRefreshing={inbox.isRefreshPending}
          isRenewing={mb.isRenewing}
          onRandom={mb.handleRandom}
          onRefresh={handleRefresh}
          onRenew={mb.session && !mb.isMaintenanceMode ? mb.handleRenew : undefined}
          onDelete={mb.session ? mb.handleDelete : undefined}
          isDeleteDisabled={isBusy}
        />

        <div className="mt-4 grid min-w-0 gap-4 overflow-hidden md:h-[560px] md:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <div className="h-[480px] min-h-0 min-w-0 overflow-hidden md:h-auto">
            <InboxList
              emails={inbox.emails}
              activeId={inbox.activeId}
              isLoading={inbox.isMessagesLoading}
              isRefreshDisabled={!mb.session || mb.isMailboxExpired || inbox.isClosed || isBusy}
              isRandomDisabled={mb.isMaintenanceMode || isBusy}
              isRefreshing={inbox.isRefreshPending}
              onSelect={inbox.handleSelect}
              onRefresh={handleRefresh}
              onRandom={mb.handleRandom}
            />
          </div>
          <div className="min-h-0 min-w-0 overflow-hidden">
            <EmailViewer email={inbox.active} to={mb.mailboxAddress} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
