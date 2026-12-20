import { useEffect } from "react";
import { Link } from "react-router-dom";
import { t } from "../i18n/t";
import Markdown from "../components/Markdown";
import { LEGAIS } from "../conteudos/legais";

export type PaginaLegal = "privacidade" | "termos" | "reembolso";

// Textos finais gerados de 4-Entregas/Paginas/2026-12-19-paginas-legais.md (scripts/gerar_conteudos_orcamentos.py).
const Legal = ({ pagina }: { pagina: PaginaLegal }) => {
  const titulo = t(`legal.${pagina}.titulo`);
  useEffect(() => {
    document.title = `${titulo} · ${t("marca")}`;
    window.scrollTo(0, 0);
  }, [titulo]);

  return (
    <main className="mx-auto min-h-screen max-w-2xl bg-[#faf8f5] px-4 py-10 text-[#111315]">
      <Link to="/" className="inline-flex min-h-12 items-center font-bold underline underline-offset-4">
        {t("legal.voltar")}
      </Link>
      <h1 className="mt-4 text-3xl font-black tracking-tight">{titulo}</h1>
      <div className="mt-2">
        <Markdown texto={LEGAIS[pagina]} />
      </div>
      <Link to="/" className="mt-10 inline-flex min-h-12 items-center font-bold underline underline-offset-4">
        {t("legal.voltar")}
      </Link>
    </main>
  );
};

export default Legal;
