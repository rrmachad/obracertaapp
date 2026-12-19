import { t } from "../../i18n/t";
import { URL_COMPRA, urlCompraComOrigem } from "../../lib/acesso";

// Botão de compra. Sem URL_COMPRA (produto ainda não aprovado na Hotmart) mostra "em breve", desativado.
// `destino="oferta"` faz scroll suave até ao cartão da oferta; `destino="compra"` vai para o checkout.
const BASE =
  "flex min-h-14 w-full items-center justify-center rounded-xl px-4 py-3.5 text-center text-[15px] font-black uppercase leading-tight tracking-wide sm:text-base";

export const Cta = ({
  destino,
  className = "",
}: {
  destino: "oferta" | "compra";
  className?: string;
}) =>
  URL_COMPRA ? (
    <a
      href={destino === "oferta" ? "#oferta" : urlCompraComOrigem(URL_COMPRA, typeof window === "undefined" ? "" : window.location.search)}
      className={`${BASE} bg-[#f97316] text-[#111315] shadow-[0_6px_0_#b45309] transition active:translate-y-[3px] active:shadow-[0_3px_0_#b45309] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#facc15] ${className}`}
    >
      {t("vendas.cta")}
    </a>
  ) : (
    <span
      aria-disabled="true"
      className={`${BASE} border-2 border-dashed border-white/30 bg-[#3a3d41] normal-case text-white/85 ${className}`}
    >
      {t("vendas.ctaEmBreve")}
    </span>
  );
