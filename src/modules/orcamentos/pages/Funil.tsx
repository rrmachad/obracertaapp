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

// Textos da Copy (3.ª versão das páginas, P-0074). A página lê-se inteira sem vídeo, e a primeira dobra
// no telemóvel tem título, prova do produto (imagem ou vídeo), preço e botão.
const CONFIG: Record<Passo, { preco: number; base: string; video: VideoOferta | null; imagem: string }> = {
  upsell: { preco: PRECO_DIARIO, base: URL_COMPRA_DIARIO, video: VIDEO_UPSELL, imagem: imgDiario },
  downsell: { preco: PRECO_DIARIO_LITE, base: URL_COMPRA_DIARIO_LITE, video: VIDEO_DOWNSELL, imagem: imgEssencial },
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
  const up = passo === "upsell";
  const frases = k("titulo").split(/(?<=[.?!])\s+/);

  useEffect(() => {
    const anterior = document.title;
    document.title = `${t(`funil.${passo}.plano`)} · ${t("marca")}`;
    // Fora dos motores de busca (o servidor também manda X-Robots-Tag nestas duas rotas).
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    return () => {
      document.title = anterior;
      robots.remove();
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

  // compacto: no cartão do preço, o texto cabe numa linha (letra e margens menores).
  const Botao = ({ id, compacto = false }: { id: string; compacto?: boolean }) => (
    <button
      type="button"
      data-testid={`comprar-${id}`}
      disabled={!c.base || aAbrir}
      onClick={() => void comprar()}
      className={`flex min-h-14 w-full items-center justify-center rounded-xl bg-orange-700 py-3 text-center font-extrabold uppercase text-white ${
        compacto ? "whitespace-nowrap px-2 text-[0.9rem] tracking-normal min-[380px]:text-base" : "px-4 text-base tracking-wide min-[380px]:text-lg"
      } shadow-lg shadow-orange-900/30 active:bg-orange-800 disabled:opacity-60`}
    >
      {!c.base ? t("diario.oferta.emBreve") : aAbrir ? t("diario.oferta.aAbrir") : k("comprar")}
    </button>
  );

  const Preco = ({ grande = true }: { grande?: boolean }) => (
    <div className="text-center leading-tight">
      <p className="text-sm font-semibold">
        {k("plano")} · {t("funil.umaVez")}
      </p>
      <p className={`${grande ? "text-4xl" : "text-3xl"} font-extrabold tracking-tight`} data-testid="preco">
        {preco}
      </p>
      <p className="text-xs text-muted-foreground">{t("funil.precoLinha")}</p>
    </div>
  );

  const Selos = () => <p className="text-center text-xs text-muted-foreground">{t("funil.selos")}</p>;

  const Conta = () => (
    <p className="text-center text-sm font-semibold">
      {k("conta")} <span className="font-normal text-muted-foreground">{t("funil.exemplo")}</span>
    </p>
  );

  const Mas = ({ n }: { n: number }) => (
    <div className="space-y-3">
      <h2 className="text-xl font-extrabold">{t("funil.masTitulo")}</h2>
      {lista(n).map((i) => (
        <div key={i} className="rounded-xl border border-border p-3 text-sm">
          <p className="font-bold">{k(`mas${i}P`)}</p>
          <p className="mt-1">{k(`mas${i}R`)}</p>
        </div>
      ))}
    </div>
  );

  return (
    <section className="space-y-6" data-testid={`funil-${passo}`}>
      {/* Primeira dobra: barra, título, subtítulo, prova (vídeo 9×16 ou imagem), preço e botão. */}
      <div className="space-y-2.5">
        <p className="rounded-lg bg-green-100 px-3 py-1.5 text-center text-xs font-medium text-green-800">{t("funil.compraFeita")}</p>
        <h1 className="text-[1.6rem] font-extrabold leading-[1.15] tracking-tight" data-testid="titulo">
          {up
            ? // Upsell: uma frase por linha, a última (a pergunta) em laranja.
              frases.map((f, i) => (
                <span key={i} className={`block ${i === frases.length - 1 ? "text-orange-700" : ""}`}>
                  {f}
                </span>
              ))
            : k("titulo")}
        </h1>
        <p className="text-[0.95rem] leading-snug text-muted-foreground">{k("subtitulo")}</p>
        {c.video ? (
          // Vídeo 9×16 com altura limitada (o preço e o botão continuam no primeiro ecrã) e sem descarregar
          // nada antes do toque: só o poster.
          <video
            className="mx-auto block aspect-[9/16] h-[38svh] max-h-[420px] rounded-xl bg-black"
            src={c.video.mp4}
            poster={c.video.poster}
            controls
            playsInline
            preload="none"
            data-testid="video-produto"
          />
        ) : (
          <img
            src={c.imagem}
            alt={k("imagemAlt")}
            width={720}
            height={540}
            fetchPriority="high"
            className="-mx-2 h-[34svh] max-h-[300px] w-[calc(100%+1rem)] max-w-none object-contain"
            data-testid="imagem-produto"
          />
        )}
        <Preco />
        {!up && <p className="text-center text-xs leading-snug text-muted-foreground" data-testid="fora-linha">{k("foraLinha")}</p>}
        <Botao id="topo" />
        <Selos />
      </div>

      {up ? (
        <div className="-mx-4 space-y-3 bg-neutral-900 px-4 py-6 text-white">
          <h2 className="text-xl font-extrabold">{k("bocaTitulo")}</h2>
          <p className="text-sm text-neutral-300">{k("bocaIntro")}</p>
          {lista(4).map((i) => (
            <div key={i} className="rounded-xl border-l-4 border-orange-500 bg-white/5 p-3 text-sm">
              <p className="font-bold text-orange-300">{k(`boca${i}T`)}</p>
              <p className="mt-1 text-neutral-200">{k(`boca${i}`)}</p>
            </div>
          ))}
          <p className="pt-1 font-bold">{k("bocaFecho")}</p>
        </div>
      ) : (
        <div className="-mx-4 space-y-2 bg-neutral-900 px-4 py-5 text-white">
          <p className="text-lg font-bold leading-snug">{k("obra")}</p>
          <p className="text-sm font-semibold text-orange-300">
            {k("conta")} <span className="font-normal text-neutral-400">{t("funil.exemplo")}</span>
          </p>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-xl font-extrabold">{t("funil.comoFunciona")}</h2>
        <ol className="space-y-2 text-sm">
          {lista(3).map((i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-700 text-sm font-bold text-white">{i}</span>
              <span className="pt-0.5">{k(`passo${i}`)}</span>
            </li>
          ))}
        </ol>
        {!up && <p className="text-sm font-medium">{k("passosFecho")}</p>}
      </div>

      {up ? (
        <div className="space-y-3">
          <h2 className="text-xl font-extrabold">{k("temTitulo")}</h2>
          <ul className="space-y-2 text-sm">
            {lista(6).map((i) => (
              <li key={i} className="flex gap-2">
                <span className="font-bold text-orange-700">✓</span>
                <span>{k(`tem${i}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="text-xl font-extrabold">{k("paraQuemTitulo")}</h2>
          <ul className="space-y-2 text-sm">
            {lista(3).map((i) => (
              <li key={i} className="flex gap-2">
                <span className="font-bold text-orange-700">✓</span>
                <span>{k(`paraQuem${i}`)}</span>
              </li>
            ))}
          </ul>
          <h3 className="pt-1 text-base font-extrabold">{k("temRotulo")}</h3>
          <ul className="space-y-2 text-sm" data-testid="tem-lista">
            {lista(4).map((i) => (
              <li key={i} className="flex gap-2">
                <span className="font-bold text-orange-700">✓</span>
                <span>{k(`tem${i}`)}</span>
              </li>
            ))}
          </ul>
          <p className="rounded-xl bg-muted p-3 text-sm" data-testid="mais-diario-obra">
            <span className="font-bold">{k("maisRotulo")}</span> {k("maisTexto")}
          </p>
        </div>
      )}

      <Mas n={up ? 4 : 3} />

      <div className="space-y-3 rounded-2xl border-2 border-orange-700 bg-card p-4">
        <Preco />
        <Conta />
        <Botao id="preco" compacto />
        <Selos />
        <p className="text-center text-xs text-muted-foreground">{t("funil.mesmoEmail")}</p>
      </div>

      <div className="space-y-1 rounded-xl bg-muted p-4 text-sm">
        <p className="font-bold">{t("funil.garantiaTitulo")}</p>
        <p>{t("funil.garantia", { preco })}</p>
      </div>

      {up && (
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
