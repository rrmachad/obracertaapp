// Cartões de oferta dentro da app (P-0076): um cartão curto por extra que a conta ainda não tem, no momento em que serve.
// A lógica é pura (testável); o armazenamento no aparelho fica no fim. Textos em pt-PT.json (orc.cartoes).
import type { ChaveExtra } from "./extras";

export interface EstadoProduto {
  /** Quantas vezes a pessoa tocou em «Agora não» ou no X. */
  recusas: number;
  /** Até quando o cartão fica escondido depois de uma recusa (ms desde 1970). */
  voltaEm: number | null;
}

export interface EstadoCartoes {
  /** Dia (AAAA-MM-DD, hora local) em que apareceu o último cartão: no máximo um por dia, somando todos. */
  dia: string | null;
  /** Quantas vezes a pessoa tocou em enviar pelo WhatsApp (o cartão do Kit só aparece a partir do 2.º envio). */
  envios: number;
  produtos: Partial<Record<ChaveExtra, EstadoProduto>>;
}

export const ESTADO_INICIAL: EstadoCartoes = { dia: null, envios: 0, produtos: {} };
export const VOLTA_MS = 14 * 24 * 60 * 60 * 1000;
export const MAX_RECUSAS = 3;
/** Empate: Calculadora primeiro. */
const ORDEM: ChaveExtra[] = ["materiais", "clientes"];

export function diaLocal(agora: number): string {
  const d = new Date(agora);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export interface Contexto {
  /** O orçamento tem pelo menos um serviço que a Calculadora conhece. */
  temServicoDaCalculadora: boolean;
  /** Neste painel a pessoa tocou em enviar pelo WhatsApp. */
  enviouPeloWhatsapp: boolean;
  /** Extras que a conta tem ativos. */
  tem: ReadonlySet<ChaveExtra>;
  /** Extras reembolsados, com estorno ou cancelados: o cartão desse produto não volta. */
  semCartao: ReadonlySet<ChaveExtra>;
  /** Extras com link de compra (sem link não há onde comprar). */
  aVenda: ReadonlySet<ChaveExtra>;
}

/** Que cartão mostrar agora (ou nenhum). Nunca mais de um. */
export function escolherCartao(ctx: Contexto, e: EstadoCartoes, agora: number): ChaveExtra | null {
  if (e.dia === diaLocal(agora)) return null;
  const momento: Record<ChaveExtra, boolean> = {
    materiais: ctx.temServicoDaCalculadora,
    clientes: ctx.enviouPeloWhatsapp && e.envios >= 2,
  };
  const livres = ORDEM.filter((c) => {
    const p = e.produtos[c];
    return (
      momento[c] &&
      !ctx.tem.has(c) &&
      !ctx.semCartao.has(c) &&
      ctx.aVenda.has(c) &&
      (p?.recusas ?? 0) < MAX_RECUSAS &&
      !(p?.voltaEm && agora < p.voltaEm)
    );
  });
  // Primeiro o que a pessoa ainda nunca recusou; depois a ordem fixa.
  const nunca = livres.filter((c) => !(e.produtos[c]?.recusas ?? 0));
  return nunca[0] ?? livres[0] ?? null;
}

export const depoisDeMostrar = (e: EstadoCartoes, agora: number): EstadoCartoes => ({ ...e, dia: diaLocal(agora) });

export const depoisDeEnviar = (e: EstadoCartoes): EstadoCartoes => ({ ...e, envios: e.envios + 1 });

export function depoisDeRecusar(e: EstadoCartoes, c: ChaveExtra, agora: number): EstadoCartoes {
  const recusas = (e.produtos[c]?.recusas ?? 0) + 1;
  return { ...e, produtos: { ...e.produtos, [c]: { recusas, voltaEm: agora + VOLTA_MS } } };
}

/** Lê o estado guardado sem rebentar com dados estranhos. */
export function lerEstado(bruto: unknown): EstadoCartoes {
  if (!bruto || typeof bruto !== "object") return ESTADO_INICIAL;
  const o = bruto as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  const produtos: EstadoCartoes["produtos"] = {};
  const ps = o.produtos && typeof o.produtos === "object" ? (o.produtos as Record<string, unknown>) : {};
  for (const c of ORDEM) {
    const p = ps[c] as Record<string, unknown> | undefined;
    if (p && typeof p === "object") produtos[c] = { recusas: Math.max(0, Math.floor(num(p.recusas) ?? 0)), voltaEm: num(p.voltaEm) };
  }
  return {
    dia: typeof o.dia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.dia) ? o.dia : null,
    envios: Math.max(0, Math.floor(num(o.envios) ?? 0)),
    produtos,
  };
}

// ---------- aparelho ----------
const CHAVE = "oc.cartoes";

export function estadoGuardado(): EstadoCartoes {
  try {
    return lerEstado(JSON.parse(localStorage.getItem(CHAVE) ?? "null"));
  } catch {
    return ESTADO_INICIAL;
  }
}

export function guardarEstado(e: EstadoCartoes) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(e));
  } catch {
    /* sem localStorage: o cartão pode repetir, nada parte */
  }
}
