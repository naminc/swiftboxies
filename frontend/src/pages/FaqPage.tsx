import { useLanguage } from "@/i18n/language-context";
import { PageLayout } from "@/components/tempmail/PageLayout";
import { usePageTitle } from "@/hooks/use-page-title";

const questions = [
  {
    question: "public.faqTemp",
    answer: "public.faqTempAnswer",
  },
  {
    question: "public.faqRetention",
    answer: "public.faqRetentionAnswer",
  },
  {
    question: "public.faqAccounts",
    answer: "public.faqAccountsAnswer",
  },
  {
    question: "public.faqOtp",
    answer: "public.faqOtpAnswer",
  },
  {
    question: "public.faqMissing",
    answer: "public.faqMissingAnswer",
  },
  {
    question: "public.faqPrivate",
    answer: "public.faqPrivateAnswer",
  },
  {
    question: "public.faqDevices",
    answer: "public.faqDevicesAnswer",
  },
  {
    question: "public.faqChoose",
    answer: "public.faqChooseAnswer",
  },
] as const;

export function FaqPage() {
  const { t } = useLanguage();
  usePageTitle(t("public.faqTitle"));

  return (
    <PageLayout>
      <div className="mx-auto w-full">
        <div className="border-b border-border pb-6">
          <p className="text-sm font-medium text-primary">{t("common.faq")}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            {t("public.faqHeading")}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{t("public.faqIntro")}</p>
        </div>

        <div className="mt-8 divide-y divide-border rounded-md border border-border bg-card">
          {questions.map((item) => (
            <section key={item.question} className="p-4">
              <h2 className="text-sm font-semibold text-foreground">{t(item.question)}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{t(item.answer)}</p>
            </section>
          ))}
        </div>
      </div>
    </PageLayout>
  );
}
