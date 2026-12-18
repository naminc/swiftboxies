import { useLanguage } from "@/i18n/language-context";
import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAdminAuth } from "@/hooks/use-admin-auth-hook";

export function ProtectedAdminRoute({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAdminAuth();

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-4 text-sm text-muted-foreground">
        {t("admin.loadingSession")}
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
