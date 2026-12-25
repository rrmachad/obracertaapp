import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useOfertaDiario } from "../lib/ofertaDiario";
import { t } from "../i18n/t";
import { linkCompraDiario, PRECO_DIARIO, PRECO_DIARIO_LITE, URL_COMPRA_DIARIO, URL_COMPRA_DIARIO_LITE } from "../lib/acesso";
import { formatarEuro } from "../lib/moeda";

/** Abre o checkout com a referência da conta (U7), para a compra cair nesta conta. */
export const BotaoCompra = ({ base, children, principal = true }: { base: string; children: string; principal?: boolean }) => {
  const [aAbrir, setAAbrir] = useState(false);
  const indisponivel = !base;
  return (
    <button
      type="button"
      disabled={indisponivel || aAbrir}
      onClick={async () => {
        setAAbrir(true);
        window.location.href = await linkCompraDiario(base);
      }}
      className={
        principal
          ? "flex h-12 w-full items-center justify-center rounded-xl bg-primary px-4 font-bold text-primary-foreground shadow disabled:opacity-60"
          : "flex h-11 w-full items-center justify-center rounded-xl border border-border px-4 font-medium disabled:opacity-60"
      }
    >
      {indisponivel ? t("diario.oferta.emBreve") : aAbrir ? t("diario.oferta.aAbrir") : children}
    </button>
  );
};

/** Essencial → Diário de Obra: é uma compra nova (preço à vista), e só aparece com a oferta ligada (DIARIO_OFERTA). */
export const BotaoPassar = ({ principal = true }: { principal?: boolean }) => {
  const oferta = useOfertaDiario();
  if (oferta !== true) return null;
  return (
    <BotaoCompra base={URL_COMPRA_DIARIO} principal={principal}>
      {t("diario.limite.passar", { preco: formatarEuro(PRECO_DIARIO) })}
    </BotaoCompra>
  );
};

/** Quem tem só os Orçamentos vê o que o Diário faz e os dois planos. */
const OfertaDiario = () => {
  const oferta = useOfertaDiario();
  // Oferta desligada (chave DIARIO_OFERTA): quem não tem o Diário volta aos orçamentos.
  if (oferta === null) return null;
  if (!oferta) return <Navigate to="/" replace />;
  return <OfertaConteudo />;
};

const OfertaConteudo = () => (
  <section className="space-y-4" data-testid="oferta-diario">
    <div>
      <h1 className="text-2xl font-bold">{t("diario.oferta.titulo")}</h1>
      <p className="mt-1 text-muted-foreground">{t("diario.oferta.subtitulo")}</p>
    </div>
    <ul className="space-y-2 text-sm">
      {["b1", "b2", "b3", "b4"].map((b) => (
        <li key={b} className="flex gap-2">
          <span className="text-primary">✓</span>
          <span>{t(`diario.oferta.${b}`)}</span>
        </li>
      ))}
    </ul>
    <div className="rounded-xl border-2 border-primary bg-card p-4 space-y-3">
      <div className="flex items-baseline justify-between">
        <p className="font-bold">{t("diario.oferta.completo")}</p>
        <p className="text-xl font-bold">{formatarEuro(PRECO_DIARIO)}</p>
      </div>
      <p className="text-sm text-muted-foreground">{t("diario.oferta.completoTexto")}</p>
      <BotaoCompra base={URL_COMPRA_DIARIO}>{t("diario.oferta.comprarCompleto")}</BotaoCompra>
    </div>
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-baseline justify-between">
        <p className="font-bold">{t("diario.oferta.essencial")}</p>
        <p className="text-xl font-bold">{formatarEuro(PRECO_DIARIO_LITE)}</p>
      </div>
      <p className="text-sm text-muted-foreground">{t("diario.oferta.essencialTexto")}</p>
      <BotaoCompra base={URL_COMPRA_DIARIO_LITE} principal={false}>
        {t("diario.oferta.comprarEssencial")}
      </BotaoCompra>
    </div>
    <p className="text-center text-xs text-muted-foreground">{t("diario.oferta.rodape")}</p>
  </section>
);

export default OfertaDiario;
