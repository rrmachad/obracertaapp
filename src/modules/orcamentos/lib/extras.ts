import { supabase } from "./supabase";

/** Order bumps do front: chave do direito (entitlements.product_key) gravada pelo webhook da Hotmart. */
export type ChaveExtra = "clientes" | "materiais";

/** Ficheiro de cada extra na pasta privada «extras» do Storage (a pasta tem o nome do direito). */
export const FICHEIRO_EXTRA: Partial<Record<ChaveExtra, { caminho: string; nome: string }>> = {
  clientes: { caminho: "clientes/kit-clientes-diretos.pdf", nome: "Kit-Clientes-Diretos.pdf" },
};

const CHAVES: readonly ChaveExtra[] = ["clientes", "materiais"];

/** Preço de cada extra (IVA incluído), igual ao do order bump. */
export const PRECO_EXTRA: Record<ChaveExtra, number> = { clientes: 5.9, materiais: 7.9 };

// Checkout Hotmart de cada extra, para quem não o comprou no order bump (vêm da sessão Hotmart).
// Vazio = o extra não aparece a quem não o tem (não há onde o comprar).
const env = import.meta.env as Record<string, string | undefined>;
export const URL_COMPRA_EXTRA: Record<ChaveExtra, string> = {
  clientes: (env.VITE_URL_COMPRA_CLIENTES ?? "").trim(),
  materiais: (env.VITE_URL_COMPRA_MATERIAIS ?? "").trim(),
};

/** Link do checkout com o email da conta já preenchido, para o webhook dar o direito a esta mesma conta. */
export function linkCompraExtra(chave: ChaveExtra, email: string | null | undefined, base = URL_COMPRA_EXTRA[chave]): string {
  if (!base) return "";
  const url = new URL(base);
  if (email && !url.searchParams.has("email")) url.searchParams.set("email", email);
  return url.toString();
}

// Compra começada na app: enquanto o pagamento não chega (MB WAY e Multibanco podem demorar uns minutos),
// a app mostra «a aguardar confirmação» e volta a verificar o direito.
const PENDENTE = (c: ChaveExtra) => `oc.compraPendente.${c}`;
export const ESPERA_MAX_MS = 60 * 60 * 1000;

export function marcarCompraPendente(chave: ChaveExtra, agora = Date.now()) {
  try {
    localStorage.setItem(PENDENTE(chave), String(agora));
  } catch {
    /* sem localStorage: só não mostra a espera */
  }
}

export function compraPendente(chave: ChaveExtra, agora = Date.now()): boolean {
  try {
    const t = Number(localStorage.getItem(PENDENTE(chave)));
    return Number.isFinite(t) && t > 0 && agora - t < ESPERA_MAX_MS;
  } catch {
    return false;
  }
}

export function limparCompraPendente(chave: ChaveExtra) {
  try {
    localStorage.removeItem(PENDENTE(chave));
  } catch {
    /* nada */
  }
}

/** Email da sessão (para pré-preencher o checkout). */
export async function emailDaConta(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.email ?? null;
}

/** Extras que a conta tem ativos. Em erro devolve vazio: um extra que não aparece é melhor do que a lista partida. */
export async function listarExtras(): Promise<Set<ChaveExtra>> {
  const { data, error } = await supabase
    .from("entitlements")
    .select("product_key")
    .in("product_key", CHAVES as string[])
    .eq("status", "active");
  if (error || !data) return new Set();
  return new Set(data.map((d) => d.product_key as ChaveExtra));
}

/**
 * Leitura feita na hora de mostrar um cartão de oferta: o que a conta tem e o que já devolveu (reembolso, estorno ou
 * cancelamento). null = não se conseguiu confirmar; nesse caso não se oferece nada, para não vender o que a pessoa já tem.
 */
export async function lerExtrasParaOferta(): Promise<{ tem: Set<ChaveExtra>; semCartao: Set<ChaveExtra> } | null> {
  try {
    const { data, error } = await supabase
      .from("entitlements")
      .select("product_key, status")
      .in("product_key", CHAVES as string[]);
    if (error || !data) return null;
    const com = (estados: string[]) =>
      new Set(data.filter((d) => estados.includes(d.status as string)).map((d) => d.product_key as ChaveExtra));
    return { tem: com(["active"]), semCartao: com(["refunded", "chargeback", "cancelled"]) };
  } catch {
    return null;
  }
}

/** Link temporário (5 min) para descarregar o ficheiro do extra. Só funciona com o direito ativo (regra no Storage). */
export async function linkDoExtra(chave: ChaveExtra): Promise<string | null> {
  const f = FICHEIRO_EXTRA[chave];
  if (!f) return null;
  const { data, error } = await supabase.storage.from("extras").createSignedUrl(f.caminho, 300, { download: f.nome });
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
