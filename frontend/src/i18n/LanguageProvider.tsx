import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { LanguageContext } from "./language-context";
import { LOCALE_STORAGE_KEY, readLocale, type Locale } from "./locale";
import { translate, type Translate } from "./messages";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setCurrentLocale] = useState<Locale>(() => {
    try {
      return readLocale(window.localStorage);
    } catch {
      return "en";
    }
  });

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setCurrentLocale(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // The choice remains available until this page is closed.
    }
  }, []);

  const value = useMemo(() => {
    const t: Translate = (key, params) => translate(locale, key, params);
    return { locale, setLocale, t };
  }, [locale, setLocale]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
