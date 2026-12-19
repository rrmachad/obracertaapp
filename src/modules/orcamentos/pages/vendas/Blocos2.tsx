import { t } from "../../i18n/t";
import { Link } from "react-router-dom";
import { EMAIL_APOIO, GARANTIA_DIAS, URL_PRIVACIDADE, URL_REEMBOLSO, URL_TERMOS } from "../../lib/acesso";
import { SCRIPT_RASTREIO } from "../../lib/rastreio";
import { Cta } from "./Cta";
import { IcoCadeado, IcoCheck, IcoMais, IcoX } from "./Icones";

// Blocos 07 a 12 da página (antes/depois, empilhamento, oferta, garantia, perguntas, final e rodapé).

const TITULO =
  "text-[2rem] font-black leading-[1.05] tracking-[-0.025em] sm:text-4xl";

export const AntesDepois = () => (
  <section className="bg-[#faf8f5] px-4 py-14 text-[#111315]">
    <div className="mx-auto max-w-3xl">
      <h2 className={TITULO}>{t("vendas.antesDepois.titulo")}</h2>
      <div className="mt-8 grid grid-cols-2 gap-x-2 gap-y-2 sm:gap-x-4">
        <p className="rounded-lg bg-[#b91c1c] px-3 py-2.5 text-[13px] font-black uppercase tracking-wide text-white sm:text-sm">
          {t("vendas.antesDepois.antes")}
        </p>
        <p className="rounded-lg bg-[#111315] px-3 py-2.5 text-[13px] font-black uppercase tracking-wide text-[#f97316] sm:text-sm">
          {t("vendas.antesDepois.depois")}
        </p>
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="contents">
            <div className="flex gap-2 rounded-lg border-2 border-[#fca5a5] bg-[#fef0ee] p-3 text-[#7f1d1d]">
              <IcoX className="mt-0.5 h-4 w-4 shrink-0 text-[#dc2626]" />
              <span className="text-[14px] font-semibold leading-snug sm:text-base">
                {t(`vendas.antesDepois.a${n}`)}
              </span>
            </div>
            <div className="flex gap-2 rounded-lg border-2 border-[#16a34a] bg-[#e7f7e9] p-3 text-[#14301b]">
              <IcoCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span className="text-[14px] font-bold leading-snug sm:text-base">
                {t(`vendas.antesDepois.d${n}`)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export const Recebe = ({ preco }: { preco: string }) => (
  <section className="bg-[#efe9df] px-4 py-14 text-[#111315]">
    <div className="mx-auto max-w-2xl">
      <h2 className={TITULO}>{t("vendas.recebe.titulo", { preco })}</h2>
      <ul className="mt-8 space-y-3">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <li
            key={n}
            className="flex items-start gap-3 rounded-xl border-2 border-[#111315] bg-white p-4 shadow-[4px_4px_0_#111315]"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#f97316] text-[#111315]">
              <IcoCheck className="h-5 w-5" />
            </span>
            <p className="text-[16px] leading-snug text-[#2b2e31]">
              <strong className="font-black text-[#111315]">
                {t(`vendas.recebe.r${n}Titulo`)}
              </strong>{" "}
              — {t(`vendas.recebe.r${n}`)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

const PILULAS = [
  "vendas.oferta.mbway",
  "vendas.oferta.multibanco",
  "vendas.oferta.cartao",
];

export const Oferta = ({ preco }: { preco: string }) => {
  // "14,90 €" → número grande + símbolo pequeno
  const [valor, ...resto] = preco.split(/\s/);
  return (
    <section
      id="oferta"
      className="grelha-obra scroll-mt-12 bg-[#111315] px-4 py-14 text-[#111315]"
    >
      <div className="mx-auto max-w-md">
        <div className="relative rounded-3xl border-4 border-[#f97316] bg-white shadow-[0_0_0_6px_rgba(249,115,22,.25),0_30px_90px_-10px_rgba(249,115,22,.55)]">
          <div className="overflow-hidden rounded-t-[1.35rem]">
            <div className="faixa-perigo" aria-hidden="true" />
            <p className="bg-[#facc15] py-2 text-center text-xs font-black tracking-[0.2em]">
              {t("vendas.oferta.etiqueta")}
            </p>
          </div>
          <div className="px-5 pb-6 pt-6 text-center">
            <h2 className="text-xl font-black leading-tight tracking-tight">
              {t("vendas.oferta.nome")}
            </h2>
            <p className="mx-auto mt-3 max-w-xs text-[15px] font-semibold leading-snug text-neutral-600">
              {t("vendas.oferta.comparacao")}
            </p>
            <p className="mt-5 flex items-start justify-center font-black leading-none tracking-[-0.04em]">
              <span className="text-[5.5rem]">{valor}</span>
              <span className="mt-3 text-[2.4rem] text-[#f97316]">
                {resto.join(" ")}
              </span>
            </p>
            <p className="mt-3 text-[14px] font-bold leading-snug text-neutral-700">
              {t("vendas.oferta.sob")}
            </p>
            <div className="mt-6">
              <Cta destino="compra" />
            </div>
            <ul
              aria-label={t("vendas.oferta.pagamentos")}
              className="mt-5 flex flex-wrap justify-center gap-2"
            >
              {PILULAS.map((k) => (
                <li
                  key={k}
                  className="rounded-full border-2 border-[#111315] bg-[#faf8f5] px-3.5 py-1 text-[13px] font-black"
                >
                  {t(k)}
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-[13px] font-semibold text-neutral-600">
              <IcoCadeado className="h-4 w-4 shrink-0" />
              {t("vendas.oferta.confianca")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

const Selo = () => (
  <svg
    viewBox="0 0 200 200"
    aria-hidden="true"
    focusable="false"
    className="h-48 w-48 shrink-0 drop-shadow-[6px_6px_0_#111315]"
  >
    <defs>
      <path
        id="anel-garantia"
        d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0"
      />
    </defs>
    <circle
      cx="100"
      cy="100"
      r="97"
      fill="#f97316"
      stroke="#111315"
      strokeWidth="5"
    />
    <circle cx="100" cy="100" r="58" fill="#111315" />
    <circle
      cx="100"
      cy="100"
      r="53"
      fill="none"
      stroke="#facc15"
      strokeWidth="2"
      strokeDasharray="3 5"
    />
    <g className="v-anima [animation:v-rodar_40s_linear_infinite] [transform-origin:100px_100px]">
      <text
        fill="#111315"
        fontSize="14.5"
        fontWeight="900"
        letterSpacing="2.6"
        fontFamily="system-ui, sans-serif"
      >
        <textPath href="#anel-garantia">{t("vendas.garantia.anel")}</textPath>
      </text>
    </g>
    <text
      x="100"
      y="112"
      textAnchor="middle"
      fontSize="52"
      fontWeight="900"
      fill="#facc15"
      fontFamily="system-ui, sans-serif"
      letterSpacing="-2"
    >
      {GARANTIA_DIAS}
    </text>
    <text
      x="100"
      y="136"
      textAnchor="middle"
      fontSize="19"
      fontWeight="900"
      fill="#fff"
      fontFamily="system-ui, sans-serif"
      letterSpacing="4"
    >
      {t("vendas.garantia.dias")}
    </text>
  </svg>
);

export const Garantia = ({ preco }: { preco: string }) => (
  <section className="bg-[#faf8f5] px-4 py-14 text-[#111315]">
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-8 text-center md:flex-row md:text-left">
      <Selo />
      <div>
        <p className="text-[13px] font-black tracking-[0.14em] text-[#b45309]">{t("vendas.garantia.selo", { dias: GARANTIA_DIAS })}</p>
        <h2 className={`${TITULO} mt-2`}>{t("vendas.garantia.titulo", { preco })}</h2>
        <p className="mt-4 text-[17px] leading-relaxed text-[#2b2e31]">
          {t("vendas.garantia.texto", { dias: GARANTIA_DIAS, preco })}
        </p>
      </div>
    </div>
  </section>
);

export const Faq = ({ preco }: { preco: string }) => (
  <section className="bg-[#efe9df] px-4 py-14 text-[#111315]">
    <div className="mx-auto max-w-2xl">
      <h2 className={TITULO}>{t("vendas.faq.titulo")}</h2>
      <div className="mt-8 space-y-3">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <details
            key={n}
            className="group rounded-xl border-2 border-[#111315] bg-white open:shadow-[4px_4px_0_#f97316] [&[open]_.mais]:rotate-45"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-[16px] font-black leading-snug focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] [&::-webkit-details-marker]:hidden">
              {t(`vendas.faq.p${n}`)}
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[#f97316]">
                <IcoMais className="mais h-4 w-4 transition-transform" />
              </span>
            </summary>
            <p className="px-4 pb-4 text-[16px] leading-relaxed text-[#2b2e31]">
              {t(`vendas.faq.r${n}`, { preco, dias: GARANTIA_DIAS })}
            </p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export const Final = ({ preco }: { preco: string }) => (
  <section
    id="final"
    className="grelha-obra bg-[#111315] px-4 pb-[calc(3.5rem+env(safe-area-inset-bottom))] pt-16 text-white"
  >
    <div className="mx-auto max-w-xl text-center">
      <h2 className="text-[2rem] font-black leading-[1.05] tracking-[-0.025em] sm:text-4xl">
        {t("vendas.final.titulo")}
      </h2>
      <p className="mt-5 text-[17px] font-bold text-[#facc15]">
        {t("vendas.final.texto", { preco, dias: GARANTIA_DIAS })}
      </p>
      <div className="mx-auto mt-7 max-w-sm">
        <Cta destino="compra" />
      </div>
      <p className="mt-14 border-t border-white/15 pt-6 text-xs leading-relaxed text-white/70">
        {t("vendas.final.rodape")}
        <br />
        <a href={`mailto:${EMAIL_APOIO}`} className="inline-flex min-h-11 items-center underline underline-offset-2">
          {t("vendas.final.apoio", { email: EMAIL_APOIO })}
        </a>
      </p>
      <nav className="mt-2 flex flex-wrap justify-center gap-x-1 text-xs text-white/70" aria-label={t("vendas.final.privacidade")}>
        {[
          [URL_PRIVACIDADE, "vendas.final.privacidade"],
          [URL_TERMOS, "vendas.final.termos"],
          [URL_REEMBOLSO, "vendas.final.reembolso"],
        ].map(([url, chave]) => (
          <Link key={url} to={url} className="inline-flex min-h-11 items-center px-2 underline underline-offset-2">
            {t(chave)}
          </Link>
        ))}
        {SCRIPT_RASTREIO.trim() && (
          <button type="button" onClick={() => window.dispatchEvent(new Event("oc:cookies"))} className="inline-flex min-h-11 items-center px-2 underline underline-offset-2">
            {t("vendas.final.cookies")}
          </button>
        )}
      </nav>
    </div>
  </section>
);
