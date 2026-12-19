import { useRef, useState } from "react";
import { t } from "../../i18n/t";
import { VIDEO_HERO } from "../../lib/acesso";
import TelemovelDemo from "./TelemovelDemo";

// Mini VSL do hero: <video> nativo, sem barra de duração (toque para tocar/pausar, botão de som).
// Sem ficheiro configurado mostra a demonstração animada no mesmo lugar.
const VideoHero = ({ mp4 = VIDEO_HERO.mp4, poster = VIDEO_HERO.poster }: { mp4?: string; poster?: string }) => {
  const video = useRef<HTMLVideoElement>(null);
  const [aTocar, setATocar] = useState(false);
  const [comSom, setComSom] = useState(true);

  if (!mp4) return <TelemovelDemo />;

  const alternar = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  return (
    <div className="relative mx-auto w-full max-w-[340px] overflow-hidden rounded-[1.6rem] border-4 border-[#2b2e31] bg-black shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
      <video
        ref={video}
        className="block aspect-[9/16] w-full object-cover"
        src={mp4}
        poster={poster || undefined}
        playsInline
        preload="metadata"
        muted={!comSom}
        aria-label={t("vendas.hero.video.rotulo")}
        onPlay={() => setATocar(true)}
        onPause={() => setATocar(false)}
        onEnded={() => setATocar(false)}
        onClick={alternar}
        data-testid="video-hero"
      />
      {!aTocar && (
        <button
          type="button"
          onClick={alternar}
          className="absolute inset-0 grid place-items-center bg-black/25"
          aria-label={t("vendas.hero.video.ver")}
        >
          <span className="grid h-20 w-20 place-items-center rounded-full bg-[#f97316] shadow-[0_6px_0_#b45309]">
            <svg viewBox="0 0 24 24" className="ml-1 h-9 w-9 fill-[#111315]" aria-hidden="true">
              <path d="M7 4.5v15l13-7.5z" />
            </svg>
          </span>
        </button>
      )}
      {aTocar && (
        <button
          type="button"
          onClick={() => setComSom((s) => !s)}
          className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white"
          aria-label={comSom ? t("vendas.hero.video.semSom") : t("vendas.hero.video.som")}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
            {comSom ? <path d="M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14" /> : <path d="M16 9l5 6M21 9l-5 6" />}
          </svg>
        </button>
      )}
    </div>
  );
};

export default VideoHero;
