import { useEffect, useState } from "react";
import { t } from "../../i18n/t";
import { IcoCheck, IcoMic, IcoPdf, IcoTiques, IcoWhats } from "./Icones";

// Ecrãs desenhados em HTML/CSS (maquetas). Valores de exemplo: a conta bate certo
// (40 m² × 13,50 € = 540,00 €; IVA 23% = 124,20 €; total 664,20 €; preços da tabela v2).

const BarraApp = ({ titulo }: { titulo: string }) => (
  <div className="flex items-center justify-between bg-[#111315] px-4 pb-2 pt-9 text-white">
    <span className="text-[13px] font-black tracking-tight">{titulo}</span>
    <span className="h-2 w-2 rounded-full bg-[#f97316]" />
  </div>
);

// Escreve o texto letra a letra quando `animar`; senão mostra-o completo.
const TextoDigitado = ({
  texto,
  animar,
}: {
  texto: string;
  animar: boolean;
}) => {
  const [n, setN] = useState(animar ? 0 : texto.length);
  useEffect(() => {
    if (!animar) return;
    const id = setInterval(
      () => setN((v) => (v < texto.length ? v + 1 : v)),
      75,
    );
    return () => clearInterval(id);
  }, [animar, texto]);
  return (
    <>
      «{texto.slice(0, n)}
      <span className="v-anima ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-[#f97316] [animation:v-cursor_.8s_steps(1)_infinite]" />
      »
    </>
  );
};

export const EcraFalar = ({ animar = false }: { animar?: boolean }) => (
  <div className="flex h-full flex-col bg-[#f6f3ee]">
    <BarraApp titulo={t("vendas.ecra.novo")} />
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 pb-4">
      <div className="relative grid h-28 w-28 place-items-center">
        <span className="v-anima absolute inset-0 rounded-full bg-[#f97316]/40 [animation:v-pulso_1.8s_ease-out_infinite]" />
        <span className="v-anima absolute inset-0 rounded-full bg-[#f97316]/30 [animation:v-pulso_1.8s_.9s_ease-out_infinite]" />
        <span className="relative grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full bg-[#f97316] text-[#111315] shadow-[0_6px_0_#b45309]">
          <IcoMic className="h-9 w-9" />
        </span>
      </div>
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">
        {t("vendas.ecra.ouvir")}
      </p>
      <div className="min-h-[4.2rem] w-full rounded-2xl rounded-tl-sm border-2 border-[#111315] bg-white px-3 py-2.5 text-[15px] font-bold leading-snug text-[#111315] shadow-[3px_3px_0_#111315]">
        <TextoDigitado texto={t("vendas.ecra.fala")} animar={animar} />
      </div>
    </div>
  </div>
);

const PRECOS = [
  { id: "minimo", nome: "vendas.ecra.minimo", valor: "vendas.ecra.pMinimo" },
  { id: "justo", nome: "vendas.ecra.justo", valor: "vendas.ecra.pJusto" },
  { id: "premium", nome: "vendas.ecra.premium", valor: "vendas.ecra.pPremium" },
] as const;

export const EcraPrecos = ({ animar = false }: { animar?: boolean }) => (
  <div className="flex h-full flex-col bg-[#f6f3ee]">
    <BarraApp titulo={t("vendas.ecra.novo")} />
    <div className="flex flex-1 flex-col gap-3 p-3.5">
      <div className="flex items-center justify-between rounded-xl border-2 border-[#111315] bg-white px-3 py-2.5">
        <span className="text-[15px] font-black text-[#111315]">
          {t("vendas.ecra.servico")}
        </span>
        <span className="rounded-md bg-[#facc15] px-2 py-0.5 text-[12px] font-black text-[#111315]">
          {t("vendas.ecra.medida")}
        </span>
      </div>
      <div className="space-y-2">
        {PRECOS.map((p) => {
          const escolhido = p.id === "justo";
          const cls = escolhido
            ? animar
              ? "v-anima [animation:v-selecionar_.35s_1s_both] border-neutral-300 bg-white"
              : "border-[#111315] bg-[#f97316]"
            : "border-neutral-300 bg-white";
          return (
            <div
              key={p.id}
              className={`flex min-h-12 items-center justify-between rounded-xl border-2 px-3 text-[#111315] ${cls}`}
            >
              <span className="flex items-center gap-1.5 text-[13px] font-black">
                {escolhido && <IcoCheck className="h-3.5 w-3.5" />}
                {t(p.nome)}
              </span>
              <span className="text-[13px] font-bold tabular-nums">
                {t(p.valor)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-auto flex items-center justify-between rounded-xl bg-[#111315] px-3 py-2.5 text-white">
        <span className="text-[12px] font-bold text-white/70">
          {t("vendas.ecra.servico")} · {t("vendas.ecra.medida")}
        </span>
        <span className="text-[16px] font-black tabular-nums text-[#facc15]">
          {t("vendas.ecra.linhaTotal")}
        </span>
      </div>
    </div>
  </div>
);

const Linha = ({ rotulo, valor }: { rotulo: string; valor: string }) => (
  <div className="flex items-center justify-between text-[13px] font-semibold text-neutral-600">
    <span>{rotulo}</span>
    <span className="font-bold tabular-nums text-[#111315]">{valor}</span>
  </div>
);

export const EcraResumo = ({ compacto = false }: { compacto?: boolean }) => (
  <div className="flex h-full flex-col bg-[#f6f3ee]">
    <BarraApp titulo={t("vendas.ecra.novo")} />
    <div className="flex flex-1 flex-col gap-3 p-3.5">
      <div className="space-y-2 rounded-xl border-2 border-[#111315] bg-white p-3">
        {!compacto && (
          <>
            <div className="flex items-center justify-between border-b border-dashed border-neutral-300 pb-2 text-[13px] font-black text-[#111315]">
              <span>
                {t("vendas.ecra.servico")} · {t("vendas.ecra.medida")}
              </span>
              <span className="tabular-nums">
                {t("vendas.ecra.linhaTotal")}
              </span>
            </div>
            <Linha
              rotulo={t("vendas.ecra.subtotal")}
              valor={t("vendas.ecra.vSubtotal")}
            />
            <Linha
              rotulo={t("vendas.ecra.iva")}
              valor={t("vendas.ecra.vIva")}
            />
          </>
        )}
        <div className="flex items-baseline justify-between pt-1">
          <span className="text-[13px] font-black uppercase tracking-wide text-[#111315]">
            {t("vendas.ecra.total")}
          </span>
          <span className="text-[26px] font-black leading-none tabular-nums text-[#111315]">
            {t("vendas.ecra.vTotal")}
          </span>
        </div>
      </div>
      <div className="mt-auto flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#1fa855] px-3 text-[14px] font-black text-white shadow-[0_4px_0_#0f6b34]">
        <IcoWhats className="h-5 w-5" />
        {t("vendas.ecra.enviar")}
      </div>
    </div>
  </div>
);

export const EcraWhatsapp = ({
  animar = false,
  notch = true,
}: {
  animar?: boolean;
  notch?: boolean;
}) => (
  <div className="flex h-full flex-col bg-[#ece5dd]">
    <div
      className={`flex items-center gap-2.5 bg-[#0b6b5f] px-3 pb-2.5 text-white ${notch ? "pt-9" : "pt-3"}`}
    >
      <span className="grid h-8 w-8 place-items-center rounded-full bg-[#9fb7b1] text-[14px] font-black text-[#0b3f38]">
        A
      </span>
      <span className="text-[14px] font-bold">{t("vendas.ecra.cliente")}</span>
    </div>
    <div className="flex flex-1 flex-col justify-end gap-2 p-3">
      <div
        className={`${animar ? "v-anima [animation:v-surgir_.5s_.15s_both]" : ""} ml-auto w-[92%] rounded-xl rounded-tr-sm bg-[#d9fdd3] p-1.5 shadow-sm`}
      >
        <div className="flex items-center gap-2 rounded-lg bg-[#c4ecbd] p-2">
          <IcoPdf className="h-8 w-7 shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-bold text-[#111315]">
              {t("vendas.ecra.ficheiro")}
            </p>
            <p className="text-[11px] text-neutral-600">
              {t("vendas.ecra.paginas")} · PDF
            </p>
          </div>
        </div>
        <p className="px-1.5 pb-0.5 pt-1.5 text-[13px] leading-snug text-[#111315]">
          {t("vendas.ecra.mensagem")}
        </p>
        <p className="flex items-center justify-end gap-1 pr-1 text-[10.5px] text-neutral-500">
          {t("vendas.ecra.hora")}
          <IcoTiques
            className={`h-3 w-4 ${animar ? "v-anima [animation:v-azul_.3s_1.5s_both] text-[#9aa5ab]" : "text-[#34b7f1]"}`}
          />
        </p>
      </div>
    </div>
  </div>
);
