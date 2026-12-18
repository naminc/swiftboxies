import { useLanguage } from "@/i18n/language-context";
import { PageLayout } from "@/components/tempmail/PageLayout";
import { usePageTitle } from "@/hooks/use-page-title";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { SITE_DEFAULTS } from "@/lib/site-defaults";

const options = [
  {
    title: "public.donateOne",
    description: "public.donateOneIntro",
  },
  {
    title: "public.donateMonthly",
    description: "public.donateMonthlyIntro",
  },
  {
    title: "public.donateExternal",
    description: "public.donateExternalIntro",
  },
] as const;

export function DonatePage() {
  const { t } = useLanguage();
  const { data: publicSettings } = usePublicSettings();
  const siteName = publicSettings?.siteName || SITE_DEFAULTS.siteName;

  usePageTitle(`${t("common.donate")} - ${siteName}`);

  return (
    <PageLayout>
      <div className="mx-auto w-full">
        <div className="border-b border-border pb-6">
          <p className="text-sm font-medium text-primary">{t("common.donate")}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            {t("public.support")} {siteName}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{t("public.donateIntro")}</p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {options.map((option) => (
            <section key={option.title} className="rounded-md border border-border bg-card p-4">
              <h2 className="text-sm font-semibold text-foreground">{t(option.title)}</h2>
              <p className="mt-2 min-h-16 text-sm leading-6 text-muted-foreground">
                {t(option.description)}
              </p>
              <button
                type="button"
                disabled
                className="mt-4 w-full rounded-md border border-border px-3 py-2 text-sm text-muted-foreground"
              >
                {t("public.comingSoon")}
              </button>
            </section>
          ))}
        </div>
      </div>
    </PageLayout>
  );
}
