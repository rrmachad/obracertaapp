// Calculadora de Materiais (order bump «materiais»): da área à lista do que comprar.
// Só quantidades, sem preço de material. Os rendimentos vêm da tabela materiais_ref (fichas técnicas, com fonte e data).

export type Calculo = "area" | "area_demao" | "area_cm" | "pecas" | "juntas";
export type Entrada = "area" | "demaos" | "espessura" | "formato";

export interface LinhaMaterial {
  trabalho: string;
  chave: string;
  nome: string;
  calculo: Calculo;
  consumo: number;
  unidade: string;
  embalagem_qtd: number | null;
  embalagem_nome: string | null;
  quebra_pct: number | null;
  lado_min_cm: number | null;
  lado_max_cm: number | null;
  fonte: string;
  fonte_url: string | null;
  data_referencia: string;
  nota: string | null;
  ordem: number;
}

export interface Trabalho {
  chave: string;
  /** Chave i18n do nome: orc.materiais.trabalho.<chave> */
  entradas: Entrada[];
  demaos?: number;
  espessuraCm?: number;
  /** Serviços do catálogo (servicos_ref.chave) que abrem este trabalho no botão «ver materiais». */
  servicos: string[];
}

export const TRABALHOS: Trabalho[] = [
  { chave: "pintura_interior", entradas: ["area", "demaos"], demaos: 2, servicos: ["pintura_interior_paredes", "pintura_teto"] },
  { chave: "pintura_exterior", entradas: ["area", "demaos"], demaos: 2, servicos: ["pintura_fachada"] },
  { chave: "reboco", entradas: ["area", "espessura"], espessuraCm: 1.5, servicos: ["reboco_interior", "reboco_exterior"] },
  { chave: "betonilha", entradas: ["area", "espessura"], espessuraCm: 4, servicos: ["betonilha_regularizacao"] },
  { chave: "ceramica_pavimento", entradas: ["area", "formato"], servicos: ["ceramico_pavimento", "ceramico_grande_formato"] },
  { chave: "ceramica_parede", entradas: ["area", "formato"], servicos: ["azulejo_parede"] },
  {
    chave: "pladur",
    entradas: ["area"],
    servicos: ["gesso_cartonado_parede_simples", "gesso_cartonado_parede_isolamento_hidrofugo", "gesso_cartonado_teto"],
  },
  { chave: "impermeabilizacao", entradas: ["area", "demaos"], demaos: 2, servicos: ["impermeabilizacao_terraco", "impermeabilizacao_casa_banho"] },
];

export function trabalhoDoServico(servicoChave: string | null | undefined): Trabalho | null {
  if (!servicoChave) return null;
  return TRABALHOS.find((t) => t.servicos.includes(servicoChave)) ?? null;
}

export interface Formato {
  /** Lados da peça em cm. */
  ladoA: number;
  ladoB: number;
  /** Largura da junta em mm. */
  juntaMm: number;
  /** Espessura da peça em mm. */
  espessuraMm: number;
  /** m² por caixa (vem na caixa). Opcional: sem ele, sai só a área a comprar. */
  m2Caixa?: number;
}

export interface Entradas {
  area: number;
  demaos?: number;
  espessuraCm?: number;
  formato?: Formato;
}

export interface Resultado {
  chave: string;
  nome: string;
  /** Quantidade com quebra (quando há), arredondada a 1 casa. */
  quantidade: number;
  unidade: string;
  /** Embalagens a comprar (arredondado para cima). null quando não há embalagem conhecida. */
  embalagens: number | null;
  embalagem_nome: string | null;
  quebra_pct: number | null;
  fonte: string;
  fonte_url: string | null;
  data_referencia: string;
  nota: string | null;
}

const positivo = (n: number | undefined): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;
const paraCima = (n: number) => Math.ceil(n - 1e-9);
const umaCasa = (n: number) => Math.round(n * 10) / 10;

/** kg/m² de argamassa de juntas: (A + B) / (A × B) × junta × espessura × densidade, com A e B em mm. */
export function consumoJuntas(f: Formato, densidade: number): number {
  const a = f.ladoA * 10;
  const b = f.ladoB * 10;
  return ((a + b) / (a * b)) * f.juntaMm * f.espessuraMm * densidade;
}

export function formatoValido(f: Formato | undefined): f is Formato {
  return !!f && positivo(f.ladoA) && positivo(f.ladoB) && positivo(f.juntaMm) && positivo(f.espessuraMm);
}

/** Lista do que comprar. Linhas que precisam de um dado que falta (ex.: formato) ficam de fora. */
export function calcularMateriais(trabalho: Trabalho, e: Entradas, linhas: LinhaMaterial[]): Resultado[] {
  if (!positivo(e.area)) return [];
  const demaos = positivo(e.demaos) ? e.demaos : (trabalho.demaos ?? 1);
  const espessura = positivo(e.espessuraCm) ? e.espessuraCm : (trabalho.espessuraCm ?? 0);
  const f = formatoValido(e.formato) ? e.formato : undefined;
  const ladoMaior = f ? Math.max(f.ladoA, f.ladoB) : null;

  const out: Resultado[] = [];
  for (const l of [...linhas].filter((x) => x.trabalho === trabalho.chave).sort((a, b) => a.ordem - b.ordem)) {
    if (l.lado_min_cm !== null || l.lado_max_cm !== null) {
      if (ladoMaior === null) continue;
      if (l.lado_min_cm !== null && ladoMaior < l.lado_min_cm) continue;
      if (l.lado_max_cm !== null && ladoMaior > l.lado_max_cm) continue;
    }
    let base: number;
    switch (l.calculo) {
      case "area":
        base = e.area * l.consumo;
        break;
      case "area_demao":
        base = e.area * l.consumo * demaos;
        break;
      case "area_cm":
        if (!positivo(espessura)) continue;
        base = e.area * l.consumo * espessura;
        break;
      case "pecas":
        base = e.area;
        break;
      case "juntas":
        if (!f) continue;
        base = e.area * consumoJuntas(f, l.consumo);
        break;
    }
    const total = base * (1 + (l.quebra_pct ?? 0) / 100);
    let embalagens: number | null = null;
    if (l.calculo === "pecas") embalagens = f && positivo(f.m2Caixa) ? paraCima(total / f.m2Caixa) : null;
    else if (positivo(l.embalagem_qtd ?? undefined)) embalagens = Math.max(1, paraCima(total / l.embalagem_qtd!));
    out.push({
      chave: l.chave,
      nome: l.nome,
      quantidade: umaCasa(total),
      unidade: l.unidade,
      embalagens,
      embalagem_nome: l.embalagem_nome,
      quebra_pct: l.quebra_pct,
      fonte: l.fonte,
      fonte_url: l.fonte_url,
      data_referencia: l.data_referencia,
      nota: l.nota,
    });
  }
  return out;
}
