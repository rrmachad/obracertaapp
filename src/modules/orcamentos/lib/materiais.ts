// Calculadora de Materiais (extra «materiais»): da medida à lista do que comprar.
// Só quantidades, nunca preço de material. Rendimentos e embalagens: fichas técnicas oficiais lidas pelo Espião
// (dossiê Materiais-e-Canais-Order-Bumps §A, P-0060), cada uma com fonte e data.
// Só entram serviços com ficha lida; sem ficha, o serviço fica escondido (ativo: false).

export interface Fonte {
  produto: string;
  url: string;
  /** yyyy-MM-dd da consulta. */
  data: string;
}

const CONSULTA = "2026-12-20";
export const FONTES = {
  tinta: { produto: "CIN Vinylmatt 10-250", url: "https://tintasepintura.pt/wp-content/assets/artigos/pt/ProdutosFichasTecnicas/ProdFichCin/10-250_VINYLMATT_P_.PDF", data: CONSULTA },
  barrar: { produto: "Secil Redur PK 08", url: "https://www.secil.pt/content/dam/secilComercial/documents/pt/argamassas/revestimentos/manual-tecnico-redur-pt.pdf.coredownload.pdf", data: CONSULTA },
  estuque: { produto: "Knauf MP 75 L", url: "https://tools.knauf.pt/sites/default/files/2020-11/KNAUF_ENLUCIDOS_nov%202020%20portugues%20web.pdf", data: CONSULTA },
  pladur: { produto: "Pladur, teto contínuo", url: "https://www.construbiz.com/images/uploaded/Catalogos/Pladur/construbiz_pladur_constru%C3%A7%C3%A3o_tetos_4.3.1-TETOS-Sem-apoios.pdf", data: CONSULTA },
  reboco: { produto: "Secil Redur Manual", url: "https://www.secil.pt/content/dam/secilComercial/documents/pt/argamassas/revestimentos/redur-manual-irp-manual/PT%20Ficha%20t%C3%A9cnica_REDUR%20MANUAL_FT.02005.08.pdf.coredownload.pdf", data: CONSULTA },
  cola: { produto: "weber.col classic", url: "https://www.saint-gobain.pt/produtos/weber/webercol-classic", data: CONSULTA },
  juntas: { produto: "weber.color classic", url: "https://www.saint-gobain.pt/Documentos/ficha-tecnica/ft-webercolor-classic-0.pdf", data: CONSULTA },
  impermeabilizante: { produto: "weber.dry 824", url: "https://www.saint-gobain.pt/Documentos/ficha-tecnica/ficha-tecnica-weberdry-824.pdf", data: CONSULTA },
  autonivelante: { produto: "Secil Plan Level 315", url: "https://www.secil.pt/content/dam/secilComercial/documents/pt/argamassas/regulariza%C3%A7%C3%A3o-de-pavimentos/plan-level-315/PT%20Ficha%20t%C3%A9cnica_PLAN%20LEVEL%20315_FT.09004.08.pdf.coredownload.pdf", data: CONSULTA },
} satisfies Record<string, Fonte>;

export type Campo =
  | "area"
  | "demaos"
  | "lata"
  | "espessuraMm"
  | "espessuraCm"
  | "talocha"
  | "colagem"
  | "formato"
  | "junta"
  | "espessuraPeca"
  | "m2Caixa";

/** Campos que podem ficar vazios (os outros são obrigatórios para calcular). */
export const CAMPOS_OPCIONAIS: readonly Campo[] = ["lata"];

export type Formula =
  | "pintura"
  | "barramento"
  | "estuque"
  | "pladur_teto"
  | "reboco"
  | "ceramica"
  | "impermeabilizacao"
  | "flutuante"
  | "autonivelante";

export interface Servico {
  /** Chave do serviço na tabela de preços (servicos_ref.chave), ou própria se não estiver lá. */
  chave: string;
  formula: Formula;
  campos: Campo[];
  /** Escondido da lista (sem ficha lida, ou à espera de decisão do dono). */
  ativo: boolean;
}

export const SERVICOS: Servico[] = [
  { chave: "pintura_interior_paredes", formula: "pintura", campos: ["area", "demaos", "lata"], ativo: true },
  { chave: "pintura_teto", formula: "pintura", campos: ["area", "demaos", "lata"], ativo: true },
  { chave: "barramento_parede", formula: "barramento", campos: ["area", "espessuraMm"], ativo: true },
  { chave: "estuque_projetado", formula: "estuque", campos: ["area", "espessuraMm"], ativo: true },
  { chave: "gesso_cartonado_teto", formula: "pladur_teto", campos: ["area"], ativo: true },
  { chave: "reboco_interior", formula: "reboco", campos: ["area", "espessuraCm"], ativo: true },
  { chave: "reboco_exterior", formula: "reboco", campos: ["area", "espessuraCm"], ativo: true },
  { chave: "ceramico_pavimento", formula: "ceramica", campos: ["area", "talocha", "colagem", "formato", "junta", "espessuraPeca", "m2Caixa"], ativo: true },
  { chave: "azulejo_parede", formula: "ceramica", campos: ["area", "talocha", "colagem", "formato", "junta", "espessuraPeca", "m2Caixa"], ativo: true },
  { chave: "impermeabilizacao_terraco", formula: "impermeabilizacao", campos: ["area"], ativo: true },
  // À espera de decisão do dono: preparados, escondidos.
  { chave: "pavimento_flutuante", formula: "flutuante", campos: ["area", "m2Caixa"], ativo: true },
  { chave: "autonivelante", formula: "autonivelante", campos: ["area", "espessuraMm"], ativo: true },
];

export const SERVICOS_ATIVOS = SERVICOS.filter((s) => s.ativo);

/** Serviço da calculadora para uma linha do orçamento (só os ativos). */
export function servicoDaCalculadora(chave: string | null | undefined): Servico | null {
  if (!chave) return null;
  return SERVICOS_ATIVOS.find((s) => s.chave === chave) ?? null;
}

export const DEMAOS_PADRAO = 2;
/** m² por litro e por demão (CIN Vinylmatt: 11 a 15; usa-se o meio). */
const RENDIMENTO_TINTA = 13;
/** Cimento-cola (weber.col classic), kg/m² por talocha (mm) e colagem. */
const COLA: Record<6 | 9, Record<"simples" | "dupla", number>> = { 6: { simples: 5, dupla: 6 }, 9: { simples: 7, dupla: 8 } };

export interface Entradas {
  area?: number;
  demaos?: number;
  lata?: number;
  espessuraMm?: number;
  espessuraCm?: number;
  talocha?: 6 | 9;
  colagem?: "simples" | "dupla";
  /** Formato da peça em cm. */
  ladoA?: number;
  ladoB?: number;
  junta?: number;
  espessuraPeca?: number;
  m2Caixa?: number;
}

export interface Embalagem {
  /** «saco de 25 kg» */
  singular: string;
  /** «sacos de 25 kg» */
  plural: string;
  /** «sacos» (para o valor exato por baixo) */
  palavra: string;
}

export interface Linha {
  chave: string;
  /** Nome do material, em minúsculas, para «… de {material}». */
  material: string;
  /** Quantidade exata (sem arredondar) na unidade. */
  quantidade: number;
  unidade: "L" | "kg" | "m²" | "m";
  /** Embalagens a comprar (para cima) e o valor exato; null quando não há embalagem com fonte. */
  compra: { n: number; exato: number; embalagem: Embalagem } | null;
  fonte: Fonte;
  /** Chave i18n de uma nota a mostrar na linha (ex.: limite de formato da cola). */
  nota?: string;
}

export interface Resultado {
  linhas: Linha[];
  /** % de quebra incluída (só com fonte); null = sem quebra. */
  quebraPct: number | null;
  /** Caixas sem quebra (cerâmica, flutuante): avisar para juntar as peças dos cortes. */
  caixasSemQuebra: boolean;
  /** Número de camadas a aplicar (reboco, impermeabilização). */
  camadas: number | null;
  /** Reboco: camadas de 1 a 2 cm. */
  camadasReboco: boolean;
}

const pos = (n: number | undefined): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;
const paraCima = (n: number) => Math.ceil(n - 1e-9);

const saco = (kg: number): Embalagem => ({ singular: `saco de ${kg} kg`, plural: `sacos de ${kg} kg`, palavra: "sacos" });
const lata = (l: number): Embalagem => {
  const txt = String(l).replace(".", ",");
  return { singular: `lata de ${txt} L`, plural: `latas de ${txt} L`, palavra: "latas" };
};
/** As peças (cerâmico, flutuante) não têm ficha de rendimento: as caixas saem dos m² que o profissional lê na caixa. */
export const CAIXA_DO_PROFISSIONAL: Fonte = { produto: "", url: "", data: "" };
const CAIXA: Embalagem = { singular: "caixa", plural: "caixas", palavra: "caixas" };

function comprar(quantidade: number, porEmbalagem: number, embalagem: Embalagem) {
  const exato = quantidade / porEmbalagem;
  return { n: Math.max(1, paraCima(exato)), exato, embalagem };
}

/** Campos obrigatórios que faltam (vazios ou não positivos). */
export function camposEmFalta(s: Servico, e: Entradas): Campo[] {
  const falta: Campo[] = [];
  for (const c of s.campos) {
    if (CAMPOS_OPCIONAIS.includes(c)) continue;
    const ok =
      c === "formato"
        ? pos(e.ladoA) && pos(e.ladoB)
        : c === "junta"
          ? pos(e.junta)
          : c === "talocha"
            ? e.talocha === 6 || e.talocha === 9
            : c === "colagem"
              ? e.colagem === "simples" || e.colagem === "dupla"
              : pos(e[c as "area" | "demaos" | "espessuraMm" | "espessuraCm" | "espessuraPeca" | "m2Caixa"]);
    if (!ok) falta.push(c);
  }
  return falta;
}

/** Lista do que comprar. Devolve null se faltar algum campo obrigatório. */
export function calcular(s: Servico, e: Entradas): Resultado | null {
  if (camposEmFalta(s, e).length > 0) return null;
  const area = e.area!;
  const r: Resultado = { linhas: [], quebraPct: null, caixasSemQuebra: false, camadas: null, camadasReboco: false };
  const kgEmSacos = (chave: string, material: string, kg: number, porSaco: number, fonte: Fonte) =>
    r.linhas.push({ chave, material, quantidade: kg, unidade: "kg", compra: comprar(kg, porSaco, saco(porSaco)), fonte });

  switch (s.formula) {
    case "pintura": {
      const litros = (area * (e.demaos ?? DEMAOS_PADRAO)) / RENDIMENTO_TINTA;
      r.linhas.push({
        chave: "tinta",
        material: "tinta plástica",
        quantidade: litros,
        unidade: "L",
        compra: pos(e.lata) ? comprar(litros, e.lata, lata(e.lata)) : null,
        fonte: FONTES.tinta,
      });
      break;
    }
    case "barramento":
      kgEmSacos("massa", "massa de barrar", area * e.espessuraMm! * 0.85, 20, FONTES.barrar);
      break;
    case "estuque":
      kgEmSacos("gesso", "gesso projetado", area * e.espessuraMm! * 0.8, 17, FONTES.estuque);
      break;
    case "pladur_teto":
      // A ficha já inclui 5% de quebra nestes consumos. Sem tamanho de saco nem de placa com fonte: m², kg e m.
      r.linhas.push(
        { chave: "placa", material: "placa de gesso cartonado", quantidade: area * 1.05, unidade: "m²", compra: null, fonte: FONTES.pladur },
        { chave: "pasta", material: "pasta de juntas", quantidade: area * 0.42, unidade: "kg", compra: null, fonte: FONTES.pladur },
        { chave: "fita", material: "fita de juntas", quantidade: area * 1.89, unidade: "m", compra: null, fonte: FONTES.pladur },
      );
      r.quebraPct = 5;
      break;
    case "reboco":
      kgEmSacos("reboco", "reboco", area * e.espessuraCm! * 15, 25, FONTES.reboco);
      r.camadas = Math.max(1, paraCima(e.espessuraCm! / 2));
      r.camadasReboco = true;
      break;
    case "ceramica": {
      r.linhas.push({
        chave: "pecas",
        material: "cerâmico",
        quantidade: area,
        unidade: "m²",
        compra: { n: paraCima(area / e.m2Caixa!), exato: area / e.m2Caixa!, embalagem: CAIXA },
        fonte: CAIXA_DO_PROFISSIONAL,
      });
      kgEmSacos("cola", "cimento-cola", area * COLA[e.talocha!][e.colagem!], 25, FONTES.cola);
      // Uma só linha de cola, para peças até 60 × 60 cm (a ficha não liga o consumo ao formato).
      r.linhas[r.linhas.length - 1]!.nota = "orc.materiais.resultado.notaCola";
      const a = e.ladoA!, b = e.ladoB!;
      const kgM2 = (0.16 * e.junta! * e.espessuraPeca! * (a + b)) / (a * b);
      kgEmSacos("juntas", "argamassa de juntas", area * kgM2, 5, FONTES.juntas);
      r.caixasSemQuebra = true;
      break;
    }
    case "impermeabilizacao":
      kgEmSacos("impermeabilizante", "impermeabilizante", area * 3.5, 20, FONTES.impermeabilizante);
      // Pelo menos 2 camadas e no máximo 1,5 kg/m² por camada: 3,5 kg/m² dá 3.
      r.camadas = Math.max(2, paraCima(3.5 / 1.5));
      break;
    case "flutuante":
      r.linhas.push({
        chave: "pecas",
        material: "pavimento flutuante",
        quantidade: area,
        unidade: "m²",
        compra: { n: paraCima(area / e.m2Caixa!), exato: area / e.m2Caixa!, embalagem: CAIXA },
        fonte: CAIXA_DO_PROFISSIONAL,
      });
      r.caixasSemQuebra = true;
      break;
    case "autonivelante":
      kgEmSacos("autonivelante", "autonivelante", area * e.espessuraMm! * 1.6, 25, FONTES.autonivelante);
      break;
  }
  return r;
}
