import { t } from "../../i18n/t";
import { Cta } from "./Cta";
import { EcraFalar, EcraPrecos, EcraResumo } from "./Ecras";
import { IcoAviso } from "./Icones";
import PdfExemplo from "./PdfExemplo";
import WhatsappExemplo from "./WhatsappExemplo";

// Blocos 01 a 06 da página (barra do topo, identificação, tese, mecanismo, demonstração).

export const BarraTopo = ({ preco }: { preco: string }) => (
  <div className="sticky top-0 z-40 bg-[#facc15] px-3 pb-1.5 pt-[calc(0.375rem+env(safe-area-inset-top))] text-center text-[10.5px] font-extrabold leading-tight tracking-tight text-[#111315] sm:text-xs">
    {t("vendas.topo", { preco })}
  </div>
);

export const Faixa = () => <div aria-hidden="true" className="faixa-perigo" />;

export const Identificacao = () => (
  <section className="bg-[#faf8f5] px-4 py-14 text-[#111315]">
    <div className="mx-auto max-w-2xl">
      <h2 className="text-[2rem] font-black leading-[1.05] tracking-[-0.025em] sm:text-4xl">
        <span className="marca-amarela">
          {t("vendas.identificacao.titulo")}
        </span>
      </h2>
      <ul className="mt-8 space-y-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <li
            key={n}
            className="flex items-start gap-3 rounded-xl border-2 border-[#111315] bg-white p-4 shadow-[4px_4px_0_#111315]"
          >
            <IcoAviso className="mt-0.5 h-6 w-6 shrink-0 text-[#f97316]" />
            <span className="text-[17px] font-semibold leading-snug">
              {t(`vendas.identificacao.i${n}`)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export const Tese = () => (
  <section className="bg-[#efe9df] px-4 py-14 text-[#111315]">
    <div className="mx-auto max-w-2xl">
      <h2 className="text-[2rem] font-black leading-[1.05] tracking-[-0.025em] sm:text-4xl">
        {t("vendas.tese.titulo")}
      </h2>
      <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-[#2b2e31]">
        <p>{t("vendas.tese.p1")}</p>
        <p>{t("vendas.tese.p2")}</p>
        <p>
          {t("vendas.tese.p3antes")}
          <strong className="font-black text-[#111315]">
            <span className="marca-amarela">{t("vendas.tese.p3nome")}</span>
          </strong>
          {t("vendas.tese.p3depois")}
        </p>
      </div>
      <blockquote className="mt-8 border-l-8 border-[#f97316] bg-[#111315] p-5 text-[1.35rem] font-black leading-snug tracking-tight text-white shadow-[6px_6px_0_#facc15]">
        {t("vendas.tese.destaque")}
      </blockquote>
      <p className="mt-4 text-xs leading-snug text-neutral-600">
        {t("vendas.tese.fonte")}
      </p>
    </div>
  </section>
);

const PASSOS = [
  {
    n: 1,
    Ecra: () => <EcraFalar />,
    titulo: "vendas.mecanismo.p1Titulo",
    texto: "vendas.mecanismo.p1",
  },
  {
    n: 2,
    Ecra: () => <EcraPrecos />,
    titulo: "vendas.mecanismo.p2Titulo",
    texto: "vendas.mecanismo.p2",
  },
  {
    n: 3,
    Ecra: () => <EcraResumo compacto />,
    titulo: "vendas.mecanismo.p3Titulo",
    texto: "vendas.mecanismo.p3",
  },
];

export const Mecanismo = () => (
  <section className="grelha-obra bg-[#111315] px-4 py-14 text-white">
    <div className="mx-auto max-w-5xl">
      <h2 className="text-[2rem] font-black leading-[1.05] tracking-[-0.025em] sm:text-4xl">
        {t("vendas.mecanismo.titulo")}
      </h2>
      <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-white/80">
        {t("vendas.mecanismo.subtitulo")}
      </p>
      <ol className="mt-10 grid gap-8 md:grid-cols-3">
        {PASSOS.map(({ n, Ecra, titulo, texto }) => (
          <li
            key={n}
            className="rounded-2xl border-2 border-[#111315] bg-white p-4 text-[#111315] shadow-[6px_6px_0_#f97316]"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#f97316] text-2xl font-black">
                {n}
              </span>
              <h3 className="text-xl font-black leading-tight tracking-tight">
                {t(titulo)}
              </h3>
            </div>
            <div
              aria-hidden="true"
              className="mx-auto mt-4 h-[330px] max-w-[250px] overflow-hidden rounded-2xl border-2 border-[#111315] bg-[#f6f3ee]"
            >
              <Ecra />
            </div>
            <p className="mt-4 text-[16px] leading-relaxed text-[#2b2e31]">
              {t(texto)}
            </p>
          </li>
        ))}
      </ol>
      <p className="mt-8 border-l-4 border-[#facc15] pl-4 text-[17px] font-bold text-white">
        {t("vendas.mecanismo.barulho")}
      </p>
    </div>
  </section>
);

export const Demonstracao = () => (
  <section className="bg-[#efe9df] px-4 py-14 text-[#111315]">
    <div className="mx-auto max-w-4xl">
      <h2 className="text-[2rem] font-black leading-[1.05] tracking-[-0.025em] sm:text-4xl">
        {t("vendas.demo.titulo")}
      </h2>
      <div className="mt-10 grid items-start gap-10 md:grid-cols-2">
        <div>
          <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-[#c2410c]">
            {t("vendas.demo.pdfRotulo")}
          </p>
          <PdfExemplo />
        </div>
        <div>
          <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-[#c2410c]">
            {t("vendas.demo.zapRotulo")}
          </p>
          <WhatsappExemplo />
        </div>
      </div>
      <p className="mt-8 text-center text-[13px] italic leading-snug text-neutral-600">
        {t("vendas.demo.legenda")}
      </p>
      <div className="mx-auto mt-8 max-w-sm">
        <Cta destino="oferta" />
      </div>
    </div>
  </section>
);
