import { t } from "../i18n/t";
import { formatarQuantidade } from "./calculo";
import { mesAno } from "./fontes";
import type { Linha, Resultado } from "./materiais";

const umaCasaParaCima = (n: number) => Math.ceil(n * 10 - 1e-9) / 10;
const duasCasas = (n: number) => (Math.round(n * 100) / 100).toFixed(2).replace(".", ",");

/** «48 sacos de 25 kg de reboco» ou, sem embalagem, «23,7 kg de pasta de juntas». */
export function textoLinha(l: Linha): string {
  if (l.compra) {
    const { n, embalagem } = l.compra;
    return t("orc.materiais.resultado.linha", { quantidade: n, unidade: n === 1 ? embalagem.singular : embalagem.plural, material: l.material });
  }
  return t("orc.materiais.resultado.linha", { quantidade: formatarQuantidade(umaCasaParaCima(l.quantidade)), unidade: l.unidade, material: l.material });
}

/** Valor exato por baixo, pequeno: «(47,04 sacos)». */
export function textoExato(l: Linha): string {
  return l.compra ? `(${duasCasas(l.compra.exato)} ${l.compra.embalagem.palavra})` : "";
}

/** «Rendimento: Secil Redur Manual, dezembro de 2026.» ou, nas caixas, a nota dos m² por caixa. */
export function textoFonte(l: Linha): string {
  if (!l.fonte.produto) return t("orc.materiais.resultado.fonteCaixa");
  return t("orc.materiais.resultado.fonte", { fonte: l.fonte.produto, data: mesAno(l.fonte.data) });
}

/** Texto do Copiar e do WhatsApp. */
export function textoPartilha(servico: string, area: number, r: Resultado): string {
  return [
    t("orc.materiais.partilha.cabecalho", { servico, medida: `${formatarQuantidade(area)} m²` }),
    ...r.linhas.map((l) => `- ${textoLinha(l)}`),
    r.quebraPct !== null
      ? t("orc.materiais.partilha.quebra", { percentagem: formatarQuantidade(r.quebraPct) })
      : t("orc.materiais.partilha.semQuebra"),
    t("orc.materiais.partilha.rodape"),
  ].join("\n");
}
