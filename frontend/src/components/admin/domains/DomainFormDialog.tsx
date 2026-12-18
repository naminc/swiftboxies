import { useLanguage } from "@/i18n/language-context";
import type { Dispatch, SetStateAction } from "react";

import { StatusMessage } from "@/components/feedback/StatusMessage";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { DomainFormState } from "@/hooks/use-admin-domains";

type DomainFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  form: DomainFormState;
  setForm: Dispatch<SetStateAction<DomainFormState>>;
  formError: string | null;
  isSubmitting: boolean;
  onSubmit: () => void;
};

export function DomainFormDialog({
  open,
  onOpenChange,
  isEditing,
  form,
  setForm,
  formError,
  isSubmitting,
  onSubmit,
}: DomainFormDialogProps) {
  const { t } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? t("admin.editDomain") : t("admin.addDomain")}</DialogTitle>
          <DialogDescription>{t("admin.domainChanges")}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          {formError && (
            <StatusMessage tone="error" className="px-3 py-2">
              {formError}
            </StatusMessage>
          )}

          <div className="grid gap-2">
            <Label htmlFor="domain-name">{t("common.domain")}</Label>
            <Input
              id="domain-name"
              value={form.name}
              placeholder="mailbox.one"
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="domain-label">{t("common.label")}</Label>
            <Input
              id="domain-label"
              value={form.label}
              placeholder={t("admin.popular")}
              onChange={(event) => setForm((prev) => ({ ...prev, label: event.target.value }))}
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-3">
            <div>
              <Label htmlFor="domain-active">{t("common.active")}</Label>
              <p className="mt-1 text-xs text-muted-foreground">{t("admin.domainShow")}</p>
            </div>
            <Switch
              id="domain-active"
              checked={form.isActive}
              onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-3">
            <div>
              <Label htmlFor="domain-default">{t("common.default")}</Label>
              <p className="mt-1 text-xs text-muted-foreground">{t("admin.domainFirst")}</p>
            </div>
            <Switch
              id="domain-default"
              checked={form.isDefault}
              onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isDefault: checked }))}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            {t("common.cancel")}
          </Button>
          <Button onClick={onSubmit} disabled={isSubmitting}>
            {isSubmitting ? t("common.saving") : t("common.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
