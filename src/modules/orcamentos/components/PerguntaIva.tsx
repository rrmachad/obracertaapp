import { t } from "../i18n/t";
import { REGIMES_IVA, type RegimeIva } from "../lib/calculo";

/** 1.º orçamento: que IVA cobra normalmente? Evita orçamentos a 23% de quem está isento pelo art. 53.º. */
const PerguntaIva = ({ aoEscolher }: { aoEscolher: (r: RegimeIva) => void }) => (
  <div className="fixed inset-0 z-50 flex items-end bg-black/50" role="dialog" aria-modal="true" aria-labelledby="titulo-iva">
    <div className="w-full space-y-3 rounded-t-2xl bg-background p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
      <h2 id="titulo-iva" className="text-lg font-bold">
        {t("orc.perguntaIva.titulo")}
      </h2>
      <p className="text-sm text-muted-foreground">{t("orc.perguntaIva.texto")}</p>
      {REGIMES_IVA.map((r) => (
        <button
          key={r}
          type="button"
          onClick={() => aoEscolher(r)}
          className="block w-full rounded-xl border border-border bg-card p-3 text-left hover:border-primary"
        >
          <span className="block font-semibold">{t(`orc.perguntaIva.${r}.titulo`)}</span>
          <span className="block text-xs text-muted-foreground">{t(`orc.perguntaIva.${r}.texto`)}</span>
        </button>
      ))}
      <p className="text-xs text-muted-foreground">{t("orc.perguntaIva.rodape")}</p>
    </div>
  </div>
);

export default PerguntaIva;
