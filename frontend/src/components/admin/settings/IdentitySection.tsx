import { useLanguage } from "@/i18n/language-context";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import type { SettingsSectionProps } from "./types";

export function IdentitySection({ settings, setSettings }: SettingsSectionProps) {
  const { t } = useLanguage();
  return (
    <section className="grid gap-3">
      <div>
        <h2 className="text-sm font-semibold">{t("admin.publicIdentity")}</h2>
        <p className="text-xs text-muted-foreground">{t("admin.branding")}</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="site-name">{t("admin.siteName")}</Label>
          <Input
            id="site-name"
            value={settings.siteName}
            maxLength={80}
            className="h-8 text-sm"
            onChange={(event) => setSettings((prev) => ({ ...prev, siteName: event.target.value }))}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="support-email">{t("admin.supportEmail")}</Label>
          <Input
            id="support-email"
            type="email"
            value={settings.supportEmail}
            className="h-8 text-sm"
            onChange={(event) =>
              setSettings((prev) => ({ ...prev, supportEmail: event.target.value }))
            }
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="site-title">{t("admin.siteTitle")}</Label>
          <Input
            id="site-title"
            value={settings.siteTitle}
            maxLength={120}
            className="h-8 text-sm"
            onChange={(event) =>
              setSettings((prev) => ({ ...prev, siteTitle: event.target.value }))
            }
          />
          <p className="text-xs text-muted-foreground">
            {t("admin.siteTitleHint")} {settings.siteTitle.trim().length}/120
          </p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="meta-author">{t("admin.metaAuthor")}</Label>
          <Input
            id="meta-author"
            value={settings.metaAuthor}
            maxLength={80}
            className="h-8 text-sm"
            onChange={(event) =>
              setSettings((prev) => ({ ...prev, metaAuthor: event.target.value }))
            }
          />
          <p className="text-xs text-muted-foreground">
            {t("admin.metaAuthorHint")} {settings.metaAuthor.trim().length}/80
          </p>
        </div>

        <div className="grid gap-2 md:col-span-2">
          <Label htmlFor="developer-url">{t("admin.developerUrl")}</Label>
          <Input
            id="developer-url"
            type="url"
            value={settings.developerUrl}
            maxLength={2048}
            placeholder="https://naminc.dev"
            className="h-8 text-sm"
            onChange={(event) =>
              setSettings((prev) => ({ ...prev, developerUrl: event.target.value }))
            }
          />
          <p className="text-xs text-muted-foreground">{t("admin.developerHint")}</p>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="hero-heading">{t("admin.heroHeading")}</Label>
        <Input
          id="hero-heading"
          value={settings.heroHeading}
          maxLength={120}
          className="h-8 text-sm"
          onChange={(event) =>
            setSettings((prev) => ({ ...prev, heroHeading: event.target.value }))
          }
        />
        <p className="text-xs text-muted-foreground">
          {t("admin.heroHeadingHint")} {settings.heroHeading.trim().length}/120
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="hero-subheading">{t("admin.heroSubheading")}</Label>
        <Input
          id="hero-subheading"
          value={settings.heroSubheading}
          maxLength={180}
          className="h-8 text-sm"
          onChange={(event) =>
            setSettings((prev) => ({ ...prev, heroSubheading: event.target.value }))
          }
        />
        <p className="text-xs text-muted-foreground">
          {t("admin.heroSubheadingHint")} {settings.heroSubheading.trim().length}/180
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="meta-keywords">{t("admin.metaKeywords")}</Label>
        <Input
          id="meta-keywords"
          value={settings.metaKeywords}
          maxLength={300}
          className="h-8 text-sm"
          onChange={(event) =>
            setSettings((prev) => ({ ...prev, metaKeywords: event.target.value }))
          }
        />
        <p className="text-xs text-muted-foreground">
          {t("admin.metaKeywordsHint")} {settings.metaKeywords.trim().length}/300
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="meta-description">{t("admin.metaDescription")}</Label>
        <Textarea
          id="meta-description"
          value={settings.metaDescription}
          maxLength={300}
          className="min-h-20 resize-none text-sm"
          onChange={(event) =>
            setSettings((prev) => ({ ...prev, metaDescription: event.target.value }))
          }
        />
        <p className="text-xs text-muted-foreground">
          {t("admin.metaDescriptionHint")} {settings.metaDescription.trim().length}/300
        </p>
      </div>
    </section>
  );
}
