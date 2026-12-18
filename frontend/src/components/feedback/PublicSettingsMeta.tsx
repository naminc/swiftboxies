import { useEffect } from "react";

import { usePublicSettings } from "@/hooks/use-public-settings";
import { useLanguage } from "@/i18n/language-context";
import { applyDocumentMeta } from "@/lib/document-meta";
import { displaySiteText, SITE_DEFAULTS, SITE_URL } from "@/lib/site-defaults";

export function PublicSettingsMeta() {
  const { data } = usePublicSettings();
  const { t } = useLanguage();

  useEffect(() => {
    applyDocumentMeta({
      siteName: data?.siteName || SITE_DEFAULTS.siteName,
      siteTitle: displaySiteText(data?.siteTitle, "common.brandTitle", t),
      description: displaySiteText(data?.metaDescription, "common.metaDescription", t),
      keywords: data?.metaKeywords || SITE_DEFAULTS.metaKeywords,
      author: data?.metaAuthor || SITE_DEFAULTS.metaAuthor,
      url: SITE_URL,
    });
  }, [data, t]);

  return null;
}
