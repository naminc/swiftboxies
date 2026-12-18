import { useLanguage } from "@/i18n/language-context";
import { PageLayout } from "@/components/tempmail/PageLayout";
import { usePageTitle } from "@/hooks/use-page-title";

const sections = [
  {
    title: "public.termsUse",
    body: "public.termsUseBody",
  },
  {
    title: "public.termsData",
    body: "public.termsDataBody",
  },
  {
    title: "public.termsSensitive",
    body: "public.termsSensitiveBody",
  },
  {
    title: "public.termsAvailability",
    body: "public.termsAvailabilityBody",
  },
  {
    title: "public.termsResponsibility",
    body: "public.termsResponsibilityBody",
  },
] as const;

export function TermsPage() {
  const { t } = useLanguage();
  usePageTitle(t("public.termsTitle"));

  return (
    <PageLayout>
      <div className="mx-auto w-full">
        <div className="border-b border-border pb-6">
          <p className="text-sm font-medium text-primary">{t("common.terms")}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            {t("public.termsHeading")}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{t("public.termsIntro")}</p>
        </div>

        <div className="mt-8 space-y-7">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-semibold text-foreground">{t(section.title)}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{t(section.body)}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-md border border-border bg-card p-4 text-sm leading-6 text-muted-foreground">
          {t("public.termsContact")}
        </div>
      </div>
    </PageLayout>
  );
}
