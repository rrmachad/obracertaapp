import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { t } from "../i18n/t";
import { useDireitos } from "../lib/direitos";
import { useOfertaDiario } from "../lib/ofertaDiario";

// Navegação entre produtos: só aparece dentro das rotas protegidas (onde há direitos lidos).
const Navegacao = () => {
  const { pathname } = useLocation();
  const temDiario = !!useDireitos()?.direitos.diario;
  const oferta = useOfertaDiario();
  const emObras = pathname === "/obras" || pathname.startsWith("/obras/");
  const separador = (ativo: boolean) =>
    `flex h-11 flex-1 items-center justify-center rounded-lg text-sm font-semibold ${
      ativo ? "bg-primary text-primary-foreground" : "text-muted-foreground"
    }`;
  // Sem o Diário e com a oferta desligada (chave DIARIO_OFERTA), não há separadores: só os orçamentos.
  if (!temDiario && !oferta) return null;
  return (
    <nav aria-label={t("layout.navegacao")} className="mx-auto flex max-w-md gap-1 px-4 pb-3">
      <Link to="/" className={separador(!emObras)} aria-current={!emObras ? "page" : undefined}>
        {t("layout.orcamentos")}
      </Link>
      <Link to="/obras" className={separador(emObras)} aria-current={emObras ? "page" : undefined}>
        {t("layout.obras")}
      </Link>
    </nav>
  );
};

// semRotulo: nas páginas do funil (/upsell e /downsell) o cabeçalho fica só com a marca; a única saída é comprar ou recusar.
const Layout = ({ children, semRotulo = false }: { children: ReactNode; semRotulo?: boolean }) => {
  const comDireitos = useDireitos() !== null;
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <span className="text-lg font-bold text-primary">{t("marca")}</span>
          {!comDireitos && !semRotulo && <span className="text-sm font-medium text-muted-foreground">{t("layout.rotulo")}</span>}
        </div>
        {comDireitos && <Navegacao />}
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-6">{children}</main>
      <footer className="px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 text-center text-xs text-muted-foreground">
        {t("layout.rodape", { ano: new Date().getFullYear() })}
      </footer>
    </div>
  );
};

export default Layout;
