import { useEffect, useState } from "react";
import { t } from "../../i18n/t";
import { linkCompra, URL_COMPRA } from "../../lib/acesso";

// Barra de compra fixa no fundo (telemóvel). Só aparece depois de a hero sair do ecrã
// e esconde-se quando o cartão da oferta ou o CTA final já estão à vista.
const BarraFixa = ({ preco }: { preco: string }) => {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const hero = document.getElementById("hero");
    if (!hero) return;
    const estado = { heroPassou: false, ofertaVista: false, finalVisto: false };
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.target.id === "hero")
          estado.heroPassou =
            !e.isIntersecting && e.boundingClientRect.bottom < 0;
        else if (e.target.id === "oferta")
          estado.ofertaVista = e.isIntersecting;
        else estado.finalVisto = e.isIntersecting;
      }
      setVisivel(
        estado.heroPassou && !estado.ofertaVista && !estado.finalVisto,
      );
    });
    for (const id of ["hero", "oferta", "final"]) {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, []);

  if (!visivel) return null;

  return (
    <div className="v-anima fixed inset-x-0 bottom-0 z-50 border-t-4 border-[#f97316] bg-[#111315] px-3 pb-[calc(0.625rem+env(safe-area-inset-bottom))] pt-2.5 text-white shadow-[0_-10px_30px_rgba(0,0,0,.4)] [animation:v-subir_.3s_ease-out_both]">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <p className="text-[13px] font-black leading-tight text-[#facc15]">
          {t("vendas.barra.preco", { preco })}
        </p>
        {URL_COMPRA ? (
          <a
            href={linkCompra()}
            className="ml-auto flex min-h-12 items-center justify-center rounded-xl bg-[#f97316] px-4 text-center text-[14px] font-black leading-tight text-[#111315] shadow-[0_4px_0_#b45309] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#facc15]"
          >
            {t("vendas.barra.cta")}
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="ml-auto flex min-h-12 items-center justify-center rounded-xl border-2 border-dashed border-white/30 bg-[#3a3d41] px-4 text-center text-[13px] font-bold leading-tight text-white/85"
          >
            {t("vendas.ctaEmBreve")}
          </span>
        )}
      </div>
    </div>
  );
};

export default BarraFixa;
