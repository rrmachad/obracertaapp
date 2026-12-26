// Funil depois da compra do front: obrigado da Hotmart → /upsell (Diário de Obra) → se recusar, /downsell
// (Diário Essencial) → /obrigado. A escolha fica no aparelho para a oferta não se repetir
// (voltar atrás, abrir de novo o link). Não guarda dados pessoais.

export type Passo = "upsell" | "downsell";
export type Escolha = "comprar" | "recusar";
export type EstadoFunil = Partial<Record<Passo, Escolha>>;

const CHAVE = "orcamentos_funil";

/** Para onde mandar quem abre este passo. null = mostrar a oferta. */
export function destino(passo: Passo, e: EstadoFunil): "/downsell" | "/obrigado" | null {
  if (passo === "upsell") {
    if (e.upsell === "comprar") return "/obrigado";
    if (e.upsell === "recusar") return e.downsell ? "/obrigado" : "/downsell";
    return null;
  }
  // Quem comprou o Diário de Obra não vê o Essencial; quem já decidiu o Essencial segue.
  if (e.upsell === "comprar" || e.downsell) return "/obrigado";
  return null;
}

/** Diário de Obra em /obrigado: só para quem ainda não decidiu (quem o recusou, o comprou ou levou o Essencial não o volta a ver). */
export const mostrarDiarioNoObrigado = (e: EstadoFunil): boolean => !e.upsell && e.downsell !== "comprar";

/** Depois de recusar: o próximo passo. */
export const depoisDeRecusar = (passo: Passo): "/downsell" | "/obrigado" =>
  passo === "upsell" ? "/downsell" : "/obrigado";

export function lerFunil(): EstadoFunil {
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE) ?? "null") as unknown;
    if (!bruto || typeof bruto !== "object") return {};
    const o = bruto as Record<string, unknown>;
    const ok = (v: unknown): v is Escolha => v === "comprar" || v === "recusar";
    return { ...(ok(o.upsell) ? { upsell: o.upsell } : {}), ...(ok(o.downsell) ? { downsell: o.downsell } : {}) };
  } catch {
    return {};
  }
}

export function marcar(passo: Passo, escolha: Escolha) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ ...lerFunil(), [passo]: escolha }));
  } catch {
    /* sem armazenamento: a oferta pode repetir-se, mas o funil anda */
  }
}
