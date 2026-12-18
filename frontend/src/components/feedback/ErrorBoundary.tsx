import { Component, type ContextType, type ErrorInfo, type ReactNode } from "react";
import { LanguageContext } from "@/i18n/language-context";
import { translate, type MessageKey } from "@/i18n/messages";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
};

export class ErrorBoundary extends Component<Props, State> {
  static contextType = LanguageContext;
  declare context: ContextType<typeof LanguageContext>;
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const t = (key: MessageKey) => translate(this.context?.locale ?? "en", key);
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold text-foreground">{t("common.errorTitle")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("common.unexpectedError")}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {t("common.reloadPage")}
          </button>
        </div>
      </div>
    );
  }
}
