import { useLanguage } from "@/i18n/language-context";
import { PageLayout } from "@/components/tempmail/PageLayout";
import { usePageTitle } from "@/hooks/use-page-title";
import { usePublicSettings } from "@/hooks/use-public-settings";

const sections = [
  {
    title: "public.privateTemporary",
    body: "public.privateTemporaryBody",
  },
  {
    title: "public.privateAccount",
    body: "public.privateAccountBody",
  },
  {
    title: "public.privateClipboard",
    body: "public.privateClipboardBody",
  },
  {
    title: "public.privateThirdParty",
    body: "public.privateThirdPartyBody",
  },
  {
    title: "public.privateContact",
    body: "public.privateContactBody",
  },
] as const;

export function PrivacyPage() {
  const { t } = useLanguage();
  usePageTitle(t("public.privacyTitle"));
  const { data: settings } = usePublicSettings();

  return (
    <PageLayout>
      <div className="mx-auto w-full">
        <div className="border-b border-border pb-6">
          <p className="text-sm font-medium text-primary">{t("common.privacy")}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            {t("public.privacyHeading")}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{t("public.privacyIntro")}</p>
        </div>

        <div className="mt-8 space-y-7">
          <section>
            <h2 className="text-lg font-semibold text-foreground">{t("public.privateAccess")}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("public.privateArchive", { days: settings?.adminMessageRetentionDays ?? 30 })}
            </p>
          </section>
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-semibold text-foreground">{t(section.title)}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{t(section.body)}</p>
            </section>
          ))}
        </div>
      </div>
    </PageLayout>
  );
}
