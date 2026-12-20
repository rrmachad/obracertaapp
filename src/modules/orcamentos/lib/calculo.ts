import { arredondarCentimos } from "./moeda";

// Regimes de IVA que o profissional pode escolher (Portugal continental).
export type RegimeIva = "23" | "6" | "isento";
export type NivelPreco = "minimo" | "justo" | "premium" | "proprio";

export const REGIMES_IVA: RegimeIva[] = ["23", "6", "isento"];

export const TAXA_IVA: Record<RegimeIva, number> = { "23": 23, "6": 6, isento: 0 };

// Menção obrigatória no documento quando não se cobra IVA ou se usa a taxa reduzida.
export const MENCAO_IVA: Record<RegimeIva, string | null> = {
  "23": null,
  "6": "IVA à taxa reduzida de 6% (verba 2.27 da Lista I anexa ao CIVA: empreitada de reabilitação de habitação).",
  isento: "IVA - regime de isenção [art.º 53.º do CIVA].",
};

export interface PrecosReferencia {
  preco_min: number;
  preco_justo: number;
  preco_premium: number;
}

export interface LinhaCalculo {
  quantidade: number;
  preco_unitario: number;
}

export interface Totais {
  subtotal: number;
  taxa: number;
  iva: number;
  total: number;
  /**
   * Só a 6%: parte do material que passa de 20% do valor global e paga IVA a 23%
   * (verba 2.27 da Lista I do CIVA). Zero nos outros casos.
   */
  materialA23: number;
}

/** Limite do material à taxa reduzida: 20% do valor global da empreitada. */
export const LIMITE_MATERIAL_6 = 0.2;

/** Lê um número escrito à portuguesa («40,5», «1 234,50», «7.5»). Devolve NaN se não for número. */
export function lerNumero(texto: string): number {
  const limpo = texto.trim().replace(/[\s\u00a0\u202f€]/g, "");
  if (!limpo) return NaN;
  // «1.234,50» -> milhares com ponto e decimal com vírgula.
  const normal = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
  if (!/^-?\d*\.?\d+$/.test(normal) && !/^-?\d+\.$/.test(normal)) return NaN;
  return Number(normal);
}

/** Número válido e não negativo; o resto conta como zero nos totais. */
function seguro(valor: number): number {
  return Number.isFinite(valor) && valor > 0 ? valor : 0;
}

export function totalLinha(linha: LinhaCalculo): number {
  return arredondarCentimos(seguro(linha.quantidade) * seguro(linha.preco_unitario));
}

/**
 * Totais do orçamento. Cada linha é arredondada ao cêntimo e o IVA é calculado uma vez
 * sobre o subtotal (como numa fatura), também arredondado ao cêntimo.
 */
export function calcularTotais(linhas: LinhaCalculo[], regime: RegimeIva, valorMaterial?: number | null): Totais {
  const subtotal = arredondarCentimos(linhas.reduce((soma, l) => soma + totalLinha(l), 0));
  const taxa = TAXA_IVA[regime];
  const materialA23 = regime === "6" ? materialAcimaDoLimite(subtotal, valorMaterial) : 0;
  const iva =
    materialA23 > 0
      ? arredondarCentimos(((subtotal - materialA23) * taxa) / 100 + (materialA23 * TAXA_IVA["23"]) / 100)
      : arredondarCentimos((subtotal * taxa) / 100);
  return { subtotal, taxa, iva, total: arredondarCentimos(subtotal + iva), materialA23 };
}

/**
 * Valor do material (incluído no subtotal) que passa de 20% do valor global.
 * O material nunca conta acima do próprio subtotal.
 */
export function materialAcimaDoLimite(subtotal: number, valorMaterial: number | null | undefined): number {
  const m = Math.min(seguro(valorMaterial ?? 0), subtotal);
  return arredondarCentimos(Math.max(0, m - subtotal * LIMITE_MATERIAL_6));
}

/** Menção de IVA para o PDF, com a parte do material a 23% quando existe. */
export function mencaoIva(regime: RegimeIva, materialA23: number, euro: (v: number) => string): string | null {
  const base = MENCAO_IVA[regime];
  if (regime !== "6" || materialA23 <= 0) return base;
  return `${base} O material acima de 20% do valor global (${euro(materialA23)}) é tributado à taxa normal de 23%.`;
}

export function precoDoNivel(ref: PrecosReferencia, nivel: Exclude<NivelPreco, "proprio">): number {
  if (nivel === "minimo") return ref.preco_min;
  if (nivel === "premium") return ref.preco_premium;
  return ref.preco_justo;
}

/** Linha abaixo do mínimo habitual de deslocação (ex.: um só ponto de luz). */
export function abaixoDoMinimo(linha: LinhaCalculo, minimo: number | null | undefined): boolean {
  if (!minimo || minimo <= 0) return false;
  const total = totalLinha(linha);
  return total > 0 && total < minimo;
}

/** Data (AAAA-MM-DD) em que o orçamento deixa de ser válido, contada a partir de `desde`. */
export function dataValidade(desde: Date, dias: number): string {
  const d = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate() + Math.max(0, Math.round(dias)));
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** «2026-12-19» -> «19/12/2026». */
export function formatarData(iso: string | null | undefined): string {
  if (!iso) return "";
  const [a, m, d] = iso.slice(0, 10).split("-");
  return a && m && d ? `${d}/${m}/${a}` : "";
}

/** Quantidade sem zeros inúteis, com vírgula: 40 -> «40», 12.5 -> «12,5». */
export function formatarQuantidade(valor: number): string {
  if (!Number.isFinite(valor)) return "";
  return String(Math.round(valor * 1000) / 1000).replace(".", ",");
}

/** Valor do material que entra na regra dos 20%: só a 6% e com material incluído. */
export function materialParaIva(o: { iva_regime: RegimeIva; inclui_material: boolean; valor_material?: number | null }): number | null {
  return o.iva_regime === "6" && o.inclui_material && o.valor_material ? o.valor_material : null;
}

/**
 * Data de emissão do orçamento (AAAA-MM-DD), de onde conta a validade:
 * a data do envio; um rascunho ainda por enviar conta de hoje; sem data de envio, a de criação.
 */
export function dataEmissao(
  o: { estado: string; enviado_em?: string | null; created_at?: string | null },
  hoje: Date = new Date(),
): string {
  if (o.enviado_em) return dataValidade(new Date(o.enviado_em), 0);
  if (o.estado === "rascunho" || !o.created_at) return dataValidade(hoje, 0);
  return dataValidade(new Date(o.created_at), 0);
}
