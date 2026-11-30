import type { ReactNode } from "react";
import { t } from "../i18n/t";

const Layout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col bg-background text-foreground">
    <header className="border-b border-border bg-card pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
        <span className="text-lg font-bold text-primary">{t("marca")}</span>
        <span className="text-sm font-medium text-muted-foreground">{t("layout.rotulo")}</span>
      </div>
    </header>
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-6">{children}</main>
    <footer className="px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 text-center text-xs text-muted-foreground">
      {t("layout.rodape", { ano: new Date().getFullYear() })}
    </footer>
  </div>
);

export default Layout;
