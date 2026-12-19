import { useEffect } from "react";
import { Link } from "react-router-dom";
import { t } from "../i18n/t";
import { EMAIL_APOIO, GARANTIA_DIAS, PRECO } from "../lib/acesso";
import { formatarEuro } from "../lib/moeda";

export type PaginaLegal = "privacidade" | "termos" | "reembolso";

// Páginas legais com texto provisório. O texto final substitui o resumo e o aviso «em preparação».
const Legal = ({ pagina }: { pagina: PaginaLegal }) => {
  const titulo = t(`legal.${pagina}.titulo`);
  useEffect(() => {
    document.title = `${titulo} · ${t("marca")}`;
  }, [titulo]);

  return (
    <main className="mx-auto min-h-screen max-w-2xl bg-[#faf8f5] px-4 py-10 text-[#111315]">
      <Link to="/" className="inline-flex min-h-12 items-center font-bold underline underline-offset-4">
        {t("legal.voltar")}
      </Link>
      <h1 className="mt-4 text-3xl font-black tracking-tight">{titulo}</h1>
      <p className="mt-6 text-[17px] leading-relaxed">{t(`legal.${pagina}.resumo`, { dias: GARANTIA_DIAS, preco: formatarEuro(PRECO) })}</p>
      <p className="mt-6 rounded-lg bg-[#efe9df] p-4 text-[15px] leading-relaxed">{t("legal.emPreparacao", { email: EMAIL_APOIO })}</p>
      <p className="mt-6 text-[15px]">
        {t("legal.contacto")}{" "}
        <a href={`mailto:${EMAIL_APOIO}`} className="font-bold underline underline-offset-2">
          {EMAIL_APOIO}
        </a>
      </p>
    </main>
  );
};

export default Legal;
