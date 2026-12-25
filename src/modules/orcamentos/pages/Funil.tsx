import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { t } from "../i18n/t";
import {
  linkCompraDiario,
  PRECO_DIARIO,
  PRECO_DIARIO_LITE,
  URL_COMPRA_DIARIO,
  URL_COMPRA_DIARIO_LITE,
  VIDEO_DOWNSELL,
  VIDEO_UPSELL,
  type VideoOferta,
} from "../lib/acesso";
import { depoisDeRecusar, destino, lerFunil, marcar, type Passo } from "../lib/funil";
import { formatarEuro } from "../lib/moeda";

// Textos PROVISÓRIOS: os do ecrã «Conhecer o Diário» (já aprovados na app). As páginas finais da Copy
// (em revisão) substituem-nos quando tiverem o ok do dono.
const CONFIG: Record<
  Passo,
  { titulo: string; subtitulo: string; beneficios: string[]; plano: string; planoTexto: string; preco: number; base: string; comprar: string; video: VideoOferta | null }
> = {
  upsell: {
    titulo: "diario.oferta.titulo",
    subtitulo: "diario.oferta.subtitulo",
    beneficios: ["b1", "b2", "b3", "b4"],
    plano: "diario.oferta.completo",
    planoTexto: "diario.oferta.completoTexto",
    preco: PRECO_DIARIO,
    base: URL_COMPRA_DIARIO,
    comprar: "diario.oferta.comprarCompleto",
    video: VIDEO_UPSELL,
  },
  downsell: {
    titulo: "diario.oferta.essencial",
    subtitulo: "diario.oferta.subtitulo",
    beneficios: ["b1", "b2", "b3"],
    plano: "diario.oferta.essencial",
    planoTexto: "diario.oferta.essencialTexto",
    preco: PRECO_DIARIO_LITE,
    base: URL_COMPRA_DIARIO_LITE,
    comprar: "diario.oferta.comprarEssencial",
    video: VIDEO_DOWNSELL,
  },
};

/** /upsell e /downsell: oferta depois da compra do front. Funciona sem sessão (quem pagou por Multibanco ainda não tem conta). */
const Funil = ({ passo }: { passo: Passo }) => {
  const navegar = useNavigate();
  const [aAbrir, setAAbrir] = useState(false);
  const c = CONFIG[passo];
  const ir = destino(passo, lerFunil());

  useEffect(() => {
    const anterior = document.title;
    document.title = `${t(c.titulo)} · ${t("marca")}`;
    return () => {
      document.title = anterior;
    };
  }, [c.titulo]);

  if (ir) return <Navigate to={ir} replace />;

  async function comprar() {
    setAAbrir(true);
    marcar(passo, "comprar");
    // Com sessão, o link leva a referência da conta (a compra cai nesta conta); sem sessão, vale o email.
    window.location.href = await linkCompraDiario(c.base);
  }

  function recusar() {
    marcar(passo, "recusar");
    navegar(depoisDeRecusar(passo), { replace: true });
  }

  return (
    <section className="space-y-4" data-testid={`funil-${passo}`}>
      <p className="rounded-lg bg-green-100 p-2 text-center text-sm font-medium text-green-800">{t("funil.compraFeita")}</p>
      <div>
        <h1 className="text-2xl font-bold">{t(c.titulo)}</h1>
        <p className="mt-1 text-muted-foreground">{t(c.subtitulo)}</p>
      </div>

      {/* Lugar do vídeo: aparece quando houver ficheiro em VIDEO_UPSELL / VIDEO_DOWNSELL. */}
      {c.video && (
        <video
          className="aspect-[9/16] w-full rounded-xl bg-black"
          src={c.video.mp4}
          poster={c.video.poster}
          controls
          playsInline
          preload="metadata"
        />
      )}

      <ul className="space-y-2 text-sm">
        {c.beneficios.map((b) => (
          <li key={b} className="flex gap-2">
            <span className="text-primary">✓</span>
            <span>{t(`diario.oferta.${b}`)}</span>
          </li>
        ))}
      </ul>

      <div className="space-y-3 rounded-xl border-2 border-primary bg-card p-4">
        <div className="flex items-baseline justify-between">
          <p className="font-bold">{t(c.plano)}</p>
          <p className="text-xl font-bold">{formatarEuro(c.preco)}</p>
        </div>
        <p className="text-sm text-muted-foreground">{t(c.planoTexto)}</p>
        <button
          type="button"
          disabled={!c.base || aAbrir}
          onClick={() => void comprar()}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-primary px-4 font-bold text-primary-foreground shadow disabled:opacity-60"
        >
          {!c.base ? t("diario.oferta.emBreve") : aAbrir ? t("diario.oferta.aAbrir") : t(c.comprar)}
        </button>
        <p className="text-center text-xs text-muted-foreground">{t("funil.mesmoEmail")}</p>
      </div>

      <button type="button" onClick={recusar} className="h-11 w-full text-sm font-medium text-muted-foreground underline">
        {t("funil.recusar")}
      </button>
    </section>
  );
};

export default Funil;
