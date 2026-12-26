import { useRef, useState, type ReactNode } from "react";
import { t } from "../i18n/t";
import type { VideoOferta as Video } from "../lib/acesso";

/**
 * Vídeo 9×16 de /upsell e /downsell. Antes do toque só descarrega a capa e fica baixo, para o preço e o botão de compra
 * caberem no primeiro ecrã. Ao tocar, cresce (as legendas estão gravadas na imagem) e arranca com som.
 * Se o vídeo falhar, mostra `reserva` (a imagem do produto).
 */
const VideoOferta = ({ video, rotulo, reserva }: { video: Video; rotulo: string; reserva: ReactNode }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [aberto, setAberto] = useState(false);
  const [falhou, setFalhou] = useState(false);

  if (falhou) return <>{reserva}</>;

  const ver = () => {
    const v = ref.current;
    if (!v) return;
    setAberto(true);
    // Se o navegador recusar o arranque, ficam os controlos. Um ficheiro em falta chega por onError.
    v.play()?.catch(() => {});
    requestAnimationFrame(() => v.scrollIntoView?.({ block: "start", behavior: "smooth" }));
  };

  return (
    <div className={`relative mx-auto aspect-[9/16] overflow-hidden rounded-xl bg-black ${aberto ? "h-[68svh] max-h-[640px] max-w-full" : "h-[max(180px,min(38svh,calc(100svh-464px)))] max-h-[420px]"}`}>
      <video
        ref={ref}
        className="block h-full w-full scroll-mt-2"
        src={video.mp4}
        poster={video.poster}
        controls={aberto}
        playsInline
        preload="none"
        aria-label={rotulo}
        onError={() => setFalhou(true)}
        data-testid="video-produto"
      />
      {!aberto && (
        <button type="button" onClick={ver} aria-label={`${t("vendas.hero.video.ver")}: ${rotulo}`} className="absolute inset-0 flex items-end justify-center pb-[5%]">
          <span className="grid h-16 w-16 place-items-center [@media(max-height:740px)]:h-11 [@media(max-height:740px)]:w-11 rounded-full bg-orange-700 shadow-lg shadow-black/50 ring-4 ring-white/80">
            <svg viewBox="0 0 24 24" className="ml-[6%] h-1/2 w-1/2 fill-white" aria-hidden="true">
              <path d="M7 4.5v15l13-7.5z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
};

export default VideoOferta;
