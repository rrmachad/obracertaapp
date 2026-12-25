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
import imgDiario from "../assets/diario-de-obra.jpg";
import imgEssencial from "../assets/diario-essencial.jpg";

// Textos da Copy (páginas de 20/12, revistas a 25/12 para o P-0074). A página lê-se inteira sem vídeo:
// o preço e o botão aparecem logo no primeiro ecrã, com ou sem vídeo.
const CONFIG: Record<
  Passo,
  {
    preTitulo: boolean;
    boca: boolean;
    tem: number;
    fora: number;
    botaoNoFim: boolean;
    preco: number;
    base: string;
    video: VideoOferta | null;
    imagem: string;
  }
> = {
  upsell: { preTitulo: true, boca: true, tem: 6, fora: 0, botaoNoFim: true, preco: PRECO_DIARIO, base: URL_COMPRA_DIARIO, video: VIDEO_UPSELL, imagem: imgDiario },
  downsell: { preTitulo: false, boca: false, tem: 4, fora: 4, botaoNoFim: false, preco: PRECO_DIARIO_LITE, base: URL_COMPRA_DIARIO_LITE, video: VIDEO_DOWNSELL, imagem: imgEssencial },
};

const lista = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

/** /upsell e /downsell: oferta depois da compra do front. Funciona sem sessão (quem pagou por Multibanco ainda não tem conta). */
const Funil = ({ passo }: { passo: Passo }) => {
  const navegar = useNavigate();
  const [aAbrir, setAAbrir] = useState(false);
  const c = CONFIG[passo];
  const k = (chave: string) => t(`funil.${passo}.${chave}`);
  const ir = destino(passo, lerFunil());
  const preco = formatarEuro(c.preco);

  useEffect(() => {
    const anterior = document.title;
    document.title = `${t(`funil.${passo}.plano`)} · ${t("marca")}`;
    return () => {
      document.title = anterior;
    };
  }, [passo]);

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

  const Botao = ({ id }: { id: string }) => (
    <button
      type="button"
      data-testid={`comprar-${id}`}
      disabled={!c.base || aAbrir}
      onClick={() => void comprar()}
      className="flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-center font-bold text-primary-foreground shadow disabled:opacity-60"
    >
      {!c.base ? t("diario.oferta.emBreve") : aAbrir ? t("diario.oferta.aAbrir") : k("comprar")}
    </button>
  );

  const Preco = () => (
    <p className="text-center">
      <span className="font-bold">{k("plano")}</span> · <span className="text-xl font-bold">{preco}</span>
      <span className="block text-xs text-muted-foreground">{t("funil.precoLinha")}</span>
    </p>
  );

  const Selos = () => <p className="text-center text-xs text-muted-foreground">{t("funil.selos")}</p>;

  return (
    <section className="space-y-5" data-testid={`funil-${passo}`}>
      <p className="rounded-lg bg-green-100 p-2 text-center text-sm font-medium text-green-800">{t("funil.compraFeita")}</p>

      <div className="space-y-2">
        {c.preTitulo && <p className="text-sm font-medium text-muted-foreground">{k("preTitulo")}</p>}
        <h1 className="text-2xl font-bold leading-tight">{k("titulo")}</h1>
      </div>

      {/* Com vídeo, o vídeo; sem vídeo, a imagem do produto (ecrãs reais, dados de exemplo). O preço e o botão vêm logo a seguir. */}
      {!c.video && (
        <img
          src={c.imagem}
          alt={k("imagemAlt")}
          width={720}
          height={540}
          className="-mx-2 h-auto w-[calc(100%+1rem)] max-w-none"
          data-testid="imagem-produto"
        />
      )}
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
      <div className="space-y-2">
        <Preco />
        <Botao id="topo" />
        <Selos />
      </div>

      <p className="text-muted-foreground">{k("subtitulo")}</p>

      {c.boca && (
        <div className="space-y-2">
          <h2 className="text-lg font-bold">{k("bocaTitulo")}</h2>
          <p className="text-sm">{k("bocaIntro")}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {lista(4).map((i) => (
              <li key={i}>{k(`boca${i}`)}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-2">
        <h2 className="text-lg font-bold">{t("funil.comoFunciona")}</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {lista(3).map((i) => (
            <li key={i}>{k(`passo${i}`)}</li>
          ))}
        </ol>
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-bold">{k("temTitulo")}</h2>
        <ul className="space-y-2 text-sm">
          {lista(c.tem).map((i) => (
            <li key={i} className="flex gap-2">
              <span className="text-primary">✓</span>
              <span>{k(`tem${i}`)}</span>
            </li>
          ))}
        </ul>
      </div>

      {c.fora > 0 && (
        <div className="space-y-2">
          <h2 className="text-lg font-bold">{k("foraTitulo")}</h2>
          <ul className="space-y-1 text-sm">
            {lista(c.fora).map((i) => (
              <li key={i} className="flex gap-2">
                <span className="text-muted-foreground">–</span>
                <span>{k(`fora${i}`)}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">{k("foraNota")}</p>
        </div>
      )}

      <div className="space-y-3 rounded-xl border-2 border-primary bg-card p-4">
        <Preco />
        <Botao id="preco" />
        <Selos />
        <p className="text-center text-xs text-muted-foreground">{t("funil.mesmoEmail")}</p>
      </div>

      <div className="space-y-1 rounded-xl bg-muted p-4 text-sm">
        <p className="font-bold">{t("funil.garantiaTitulo")}</p>
        <p>{t("funil.garantia", { preco })}</p>
      </div>

      {c.botaoNoFim && (
        <div className="space-y-2">
          <Botao id="fim" />
          <Selos />
        </div>
      )}

      <button type="button" onClick={recusar} className="min-h-11 w-full text-sm text-muted-foreground underline">
        {t("funil.recusar")}
      </button>
    </section>
  );
};

export default Funil;
