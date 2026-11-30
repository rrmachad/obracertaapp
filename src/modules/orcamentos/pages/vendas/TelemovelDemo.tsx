import { useEffect, useState, type ReactNode } from "react";
import { t } from "../../i18n/t";
import { EcraFalar, EcraPrecos, EcraResumo, EcraWhatsapp } from "./Ecras";

const DURACOES = [3400, 3000, 2800, 3600];
const CENA_ESTATICA = 2; // com "reduzir movimento": resumo com total e botão

const reduzirMovimento = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Moldura de telemóvel desenhada em CSS. Decorativa: o conteúdo é descrito em texto escondido.
export const Telemovel = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    aria-hidden="true"
    className={`relative mx-auto h-[500px] w-[250px] rounded-[2.5rem] bg-[#0a0b0c] p-[8px] shadow-[0_30px_60px_-10px_rgba(0,0,0,.7),inset_0_0_0_2px_#2d3033] ${className}`}
  >
    <span className="absolute -right-[3px] top-28 h-14 w-[3px] rounded-r bg-[#2d3033]" />
    <span className="absolute -left-[3px] top-24 h-8 w-[3px] rounded-l bg-[#2d3033]" />
    <span className="absolute -left-[3px] top-36 h-12 w-[3px] rounded-l bg-[#2d3033]" />
    <div className="relative h-full overflow-hidden rounded-[2rem] bg-[#f6f3ee]">
      <span className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
      <span className="absolute left-5 top-2.5 z-10 text-[11px] font-bold text-white/90">
        9:41
      </span>
      {children}
    </div>
  </div>
);

const TelemovelDemo = () => {
  const [reduzido] = useState(reduzirMovimento);
  const [cena, setCena] = useState(0);

  useEffect(() => {
    if (reduzido) return;
    const id = setTimeout(
      () => setCena((c) => (c + 1) % DURACOES.length),
      DURACOES[cena],
    );
    return () => clearTimeout(id);
  }, [cena, reduzido]);

  const atual = reduzido ? CENA_ESTATICA : cena;
  const animar = !reduzido;

  return (
    <div className="relative mx-auto w-[250px]">
      <div
        aria-hidden="true"
        className="absolute -inset-10 rounded-full bg-[#f97316]/25 blur-3xl"
      />
      <Telemovel className="relative">
        <div
          key={atual}
          className="v-anima h-full [animation:v-surgir_.45s_ease-out_both]"
        >
          {atual === 0 && <EcraFalar animar={animar} />}
          {atual === 1 && <EcraPrecos animar={animar} />}
          {atual === 2 && <EcraResumo />}
          {atual === 3 && <EcraWhatsapp animar={animar} />}
        </div>
      </Telemovel>
      {!reduzido && (
        <div
          aria-hidden="true"
          className="relative mt-4 flex justify-center gap-1.5"
        >
          {DURACOES.map((_, i) => (
            <span
              key={i}
              className="h-1.5 w-8 overflow-hidden rounded-full bg-white/15"
            >
              {i === cena && (
                <span
                  key={cena}
                  className="v-anima block h-full origin-left rounded-full bg-[#f97316]"
                  style={{
                    animation: `v-progresso ${DURACOES[cena]}ms linear both`,
                  }}
                />
              )}
              {i < cena && (
                <span className="block h-full w-full rounded-full bg-[#f97316]/70" />
              )}
            </span>
          ))}
        </div>
      )}
      <p className="sr-only">{t("vendas.ecra.descricao")}</p>
    </div>
  );
};

export default TelemovelDemo;
