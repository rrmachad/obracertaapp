import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { t } from "../../i18n/t";
import { URL_PRIVACIDADE } from "../../lib/acesso";
import { gravarConsentimento, injetarRastreio, lerConsentimento, SCRIPT_RASTREIO } from "../../lib/rastreio";

/** Pede consentimento de marketing (RGPD). Sem script de rastreio configurado não aparece nada. */
const AvisoCookies = ({ codigo = SCRIPT_RASTREIO }: { codigo?: string }) => {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!codigo.trim()) return;
    const c = lerConsentimento();
    if (c === "aceite") injetarRastreio(codigo);
    else if (c === null) setAberto(true);
    const reabrir = () => setAberto(true);
    window.addEventListener("oc:cookies", reabrir);
    return () => window.removeEventListener("oc:cookies", reabrir);
  }, [codigo]);

  if (!aberto) return null;

  const decidir = (v: "aceite" | "recusado") => {
    gravarConsentimento(v);
    if (v === "aceite") injetarRastreio(codigo);
    setAberto(false);
  };

  return (
    <div
      role="dialog"
      aria-label={t("cookies.texto")}
      className="fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-xl border-2 border-[#111315] bg-white p-4 text-[14px] leading-snug text-[#111315] shadow-[4px_4px_0_#111315]"
    >
      <p>
        {t("cookies.texto")}{" "}
        <Link to={URL_PRIVACIDADE} className="font-bold underline underline-offset-2">
          {t("cookies.politica")}
        </Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => decidir("recusado")} className="h-11 rounded-lg border-2 border-[#111315] font-bold">
          {t("cookies.recusar")}
        </button>
        <button type="button" onClick={() => decidir("aceite")} className="h-11 rounded-lg bg-[#111315] font-bold text-white">
          {t("cookies.aceitar")}
        </button>
      </div>
    </div>
  );
};

export default AvisoCookies;
