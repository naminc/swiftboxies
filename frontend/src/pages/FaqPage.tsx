import { PageLayout } from "@/components/tempmail/PageLayout";
import { usePageTitle } from "@/hooks/use-page-title";

const questions = [
  {
    question: "What is a temporary email?",
    answer:
      "A temporary email is a disposable address you can use when you do not want to share your primary inbox.",
  },
  {
    question: "How long do messages last?",
    answer:
      "Messages in the current viewing session remain available until expiry or retention cleanup. Opening an expired address starts a new session; older messages stay available to admins only.",
  },
  {
    question: "Can I use it for important accounts?",
    answer:
      "No. Use a permanent inbox for banking, recovery emails, paid services, work accounts, and anything you need to keep.",
  },
  {
    question: "Can I receive OTP codes?",
    answer:
      "Some services may send OTP codes to disposable inboxes, but others block temporary domains. Do not rely on it for critical access.",
  },
  {
    question: "Why did my inbox disappear?",
    answer:
      "A viewing session may have expired or an admin may have deleted the address. You can reopen an existing address on another device, but messages from a previous session do not return to the public inbox.",
  },
  {
    question: "Is this private?",
    answer:
      "Earlier mail is not available to new sessions. However, anyone who knows or guesses the address can open another session and see mail sent while both sessions are active. Do not use it for sensitive accounts.",
  },
  {
    question: "Can I open the same address on another device?",
    answer:
      "Yes. Enter the same username and domain, then select Get Email. The second device starts with an empty inbox. Both devices see mail received while both sessions are active. Delete closes only the current session.",
  },
  {
    question: "Can I choose another address?",
    answer:
      "Yes. You can edit the username, change the domain, or use the random generator on the home page.",
  },
];

export function FaqPage() {
  usePageTitle("FAQ - SwiftBoxies");

  return (
    <PageLayout>
      <div className="mx-auto w-full">
        <div className="border-b border-border pb-6">
          <p className="text-sm font-medium text-primary">FAQ</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Quick answers about disposable addresses, inbox lifetime, and responsible use.
          </p>
        </div>

        <div className="mt-8 divide-y divide-border rounded-md border border-border bg-card">
          {questions.map((item) => (
            <section key={item.question} className="p-4">
              <h2 className="text-sm font-semibold text-foreground">{item.question}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.answer}</p>
            </section>
          ))}
        </div>
      </div>
    </PageLayout>
  );
}
