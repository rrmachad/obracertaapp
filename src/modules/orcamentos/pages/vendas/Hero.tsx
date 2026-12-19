import { Link } from "react-router-dom";
import { t } from "../../i18n/t";
import { GARANTIA_DIAS, PRECO } from "../../lib/acesso";
import { formatarEuro } from "../../lib/moeda";
import { Cta } from "./Cta";
import { IcoCapacete, IcoEuro, IcoSemInstalar, IcoTelemovel } from "./Icones";
import VideoHero from "./VideoHero";

// Plano B (se a voz não estiver pronta): trocar para "vendas.hero.tituloA_planoB" («Fale ou escreva o trabalho.»).
const TITULO_A = "vendas.hero.tituloA";

const SELOS = [
  { Ico: IcoSemInstalar, chave: "vendas.hero.selo1" },
  { Ico: IcoTelemovel, chave: "vendas.hero.selo2" },
  { Ico: IcoEuro, chave: "vendas.hero.selo3" },
];

const Hero = () => (
  <section
    id="hero"
    className="grelha-obra relative overflow-hidden bg-[#111315] text-white"
  >
    <div
      aria-hidden="true"
      className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#f97316]/20 blur-3xl"
    />
    <div className="relative mx-auto grid max-w-5xl gap-x-12 px-4 pb-14 pt-5 lg:grid-cols-2 lg:items-center lg:pt-10">
      <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
        <p className="flex items-center gap-2 text-[15px] font-black tracking-tight">
          <IcoCapacete className="h-6 w-7" />
          {t("marca")}
        </p>
        <p className="mt-4 inline-block -rotate-1 bg-[#facc15] px-3 py-1.5 text-[11px] font-black leading-tight tracking-[0.12em] text-[#111315]">
          {t("vendas.hero.selo")}
        </p>
        <h1 className="mt-4 text-[2.05rem] font-black leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
          <span className="block">{t(TITULO_A)}</span>{" "}
          <span className="block">{t("vendas.hero.tituloB")}</span>{" "}
          <span className="mt-3 block leading-[1.28]">
            <span className="bg-[#facc15] px-2 text-[#111315] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">
              {t("vendas.hero.tituloC")}
            </span>
          </span>
        </h1>
        <p className="mt-4 text-[16px] leading-snug text-white/85">
          {t("vendas.hero.subtitulo")}
        </p>
      </div>

      <div className="relative mt-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
        <VideoHero />
      </div>

      <div className="mt-8 lg:col-start-1 lg:row-start-2 lg:self-start">
        <Cta destino="oferta" />
        <p className="mt-3 text-center text-[13px] leading-snug text-white/75">
          {t("vendas.hero.microcopy", {
            preco: formatarEuro(PRECO),
            dias: GARANTIA_DIAS,
          })}
        </p>
        <p className="mt-3 text-center">
          <Link
            to="/entrar"
            className="inline-flex min-h-12 items-center px-3 font-bold text-[#facc15] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#facc15]"
          >
            {t("vendas.hero.jaComprei")}
          </Link>
        </p>
        <ul className="mt-5 grid grid-cols-3 gap-2 border-t border-white/15 pt-5">
          {SELOS.map(({ Ico, chave }) => (
            <li
              key={chave}
              className="flex flex-col items-center gap-1.5 text-center text-[12px] font-bold leading-tight text-white/85"
            >
              <Ico className="h-6 w-6 text-[#facc15]" />
              {t(chave)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default Hero;
