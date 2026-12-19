import { useEffect } from "react";
import { t } from "../i18n/t";
import { PRECO } from "../lib/acesso";
import { formatarEuro } from "../lib/moeda";
import AvisoCookies from "./vendas/AvisoCookies";
import BarraFixa from "./vendas/BarraFixa";
import {
  AntesDepois,
  Faq,
  Final,
  Garantia,
  Oferta,
  Recebe,
} from "./vendas/Blocos2";
import {
  BarraTopo,
  Demonstracao,
  Faixa,
  Identificacao,
  Mecanismo,
  Tese,
} from "./vendas/Blocos1";
import Hero from "./vendas/Hero";

// Página de vendas (12 blocos do copy-v2). Ocupa o ecrã todo: tem o seu próprio topo, hero e rodapé.
const Vendas = () => {
  useEffect(() => {
    document.title = t("vendas.tituloPagina");
  }, []);

  const preco = formatarEuro(PRECO);

  return (
    <div className="overflow-x-clip bg-[#faf8f5] font-sans text-[#111315]">
      <BarraTopo preco={preco} />
      <main>
        <Hero />
        <Faixa />
        <Identificacao />
        <Tese />
        <Mecanismo />
        <Demonstracao />
        <AntesDepois />
        <Recebe preco={preco} />
        <Oferta preco={preco} />
        <Garantia preco={preco} />
        <Faq preco={preco} />
        <Final preco={preco} />
      </main>
      <BarraFixa preco={preco} />
      <AvisoCookies />
    </div>
  );
};

export default Vendas;
