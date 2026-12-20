import { supabase } from "./supabase";

export const CHAVE_PRODUTO = "orcamento_voz";
export const CHAVE_DIARIO = "diario_obra";
export const CHAVE_DIARIO_LITE = "diario_obra_lite";
// Checkouts da Hotmart do Diário (upsell ~29 € e downsell 9 €). Vazio = oferta sem botão de compra.
export const URL_COMPRA_DIARIO = "";
export const URL_COMPRA_DIARIO_LITE = "";
/** Preços do Diário com IVA (aprovados pelo dono a 20/12/2026). Mudam só aqui. */
export const PRECO_DIARIO = 29.9;
export const PRECO_DIARIO_LITE = 9.9;
// Checkout da Hotmart (produto 9109377, oferta «Preço base», 14,90 €). Vazio = botões em "em breve".
export const URL_COMPRA = "https://pay.hotmart.com/O108726626T";
// Preço ao consumidor, IVA incluído (Hotmart, produto 9109377).
export const PRECO = 14.9;
// Dias de garantia (reembolso pedido na Hotmart). Usado na página de vendas.
export const GARANTIA_DIAS = 30;
// Contacto de apoio (rodapé, páginas legais).
export const EMAIL_APOIO = "apoio.obracerta@gmail.com";
// Páginas legais (rotas do módulo, dentro de /orcamentos).
export const URL_PRIVACIDADE = "/privacidade";
export const URL_TERMOS = "/termos";
export const URL_REEMBOLSO = "/reembolso";
// Mini VSL do hero: ficheiros servidos pelo VPS a partir de public/ (ex.: "/video/obra-certa-vsl-v005.mp4").
// Vazio = mostra a demonstração animada do telemóvel no lugar do vídeo.
export const VIDEO_HERO = { mp4: "/video/obra-certa-vsl-v005.mp4", poster: "/video/obra-certa-vsl-capa.jpg" };

/** Link de compra com a origem da visita atual (só UTM e sck). */
export function linkCompra(): string {
  return urlCompraComOrigem(URL_COMPRA, typeof window === "undefined" ? "" : window.location.search);
}

// Só estes parâmetros seguem para o checkout. `src` e `xcod` ficam de fora de propósito: a CashFlow
// decora o link no clique e grava o rastro nesses campos; se o link já levar `sck` E `src`, ela
// assume que outra ferramenta decorou e não grava nada.
const PARAMETROS_CHECKOUT = /^(utm_(source|medium|campaign|content|term|id)|sck)$/;

/** Leva as UTM e o sck da página até ao checkout da Hotmart, sem `src`/`xcod`. */
export function urlCompraComOrigem(base: string, pesquisa: string): string {
  if (!base || !pesquisa || pesquisa === "?") return base;
  const url = new URL(base);
  new URLSearchParams(pesquisa).forEach((valor, chave) => {
    if (PARAMETROS_CHECKOUT.test(chave) && !url.searchParams.has(chave)) url.searchParams.set(chave, valor);
  });
  return url.toString();
}

export type EstadoAcesso = "sem_sessao" | "sem_acesso" | "ok";

/** Plano do Diário: igual à função diario_plano() da base (U4). */
export type PlanoDiario = "completo" | "essencial" | null;
export interface Direitos {
  orcamento: boolean;
  diario: PlanoDiario;
}
export type EstadoDireitos = { estado: "sem_sessao" | "sem_acesso" } | { estado: "ok"; direitos: Direitos };

/** Contas sem escopo «orcamentos» (clientes do Brasil) têm o Diário completo, como na base. */
export function calcularDireitos(chavesAtivas: Iterable<string>, escopo: string | undefined): Direitos {
  const k = new Set(chavesAtivas);
  const diario: PlanoDiario =
    escopo !== "orcamentos" || k.has(CHAVE_DIARIO) ? "completo" : k.has(CHAVE_DIARIO_LITE) ? "essencial" : null;
  return { orcamento: k.has(CHAVE_PRODUTO), diario };
}

/** Todos os direitos da conta numa só leitura. Lança se não conseguir verificar (rede, etc.). */
export async function obterDireitos(): Promise<EstadoDireitos> {
  const { data: sessao } = await supabase.auth.getSession();
  if (!sessao.session) return { estado: "sem_sessao" };
  const { data, error } = await supabase
    .from("entitlements")
    .select("product_key")
    .eq("status", "active")
    .in("product_key", [CHAVE_PRODUTO, CHAVE_DIARIO, CHAVE_DIARIO_LITE]);
  if (error) throw error;
  const escopo = (sessao.session.user.app_metadata as { escopo?: string } | undefined)?.escopo;
  const direitos = calcularDireitos((data ?? []).map((l: { product_key: string }) => l.product_key), escopo);
  return direitos.orcamento || (escopo === "orcamentos" && direitos.diario)
    ? { estado: "ok", direitos }
    : { estado: "sem_acesso" };
}

/**
 * Link de compra do Diário com a referência assinada da conta no `sck` (U7): a compra cai nesta conta
 * mesmo que se escreva outro email no checkout. Sem referência (rede), segue o link simples.
 */
export async function linkCompraDiario(base: string): Promise<string> {
  if (!base) return "";
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return base;
    const r = await fetch("/api/orcamentos/compra/referencia", { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return base;
    const j = (await r.json()) as { referencia?: string };
    if (!j.referencia) return base;
    const url = new URL(base);
    url.searchParams.set("sck", j.referencia);
    return url.toString();
  } catch {
    return base;
  }
}

/** Lança se não conseguir verificar (rede, etc.), para a interface não confundir falha com "sem acesso". */
export async function obterEstadoAcesso(): Promise<EstadoAcesso> {
  const { data: sessao } = await supabase.auth.getSession();
  if (!sessao.session) return "sem_sessao";
  const { data, error } = await supabase
    .from("entitlements")
    .select("id")
    .eq("product_key", CHAVE_PRODUTO)
    .eq("status", "active")
    .limit(1);
  if (error) throw error;
  return data && data.length > 0 ? "ok" : "sem_acesso";
}

export async function pedirCodigoPorEmail(email: string): Promise<"ok" | "limite" | "erro"> {
  try {
    const r = await fetch("/api/orcamentos/acesso/codigo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (r.status === 429) return "limite";
    return r.ok ? "ok" : "erro";
  } catch {
    return "erro";
  }
}

const CHAVE_EMAIL = "orcamentos_ultimo_email";
export function lembrarEmail(email: string) {
  try {
    localStorage.setItem(CHAVE_EMAIL, email);
  } catch {
    /* sem armazenamento: ignora */
  }
}
export function emailLembrado(): string {
  try {
    return localStorage.getItem(CHAVE_EMAIL) ?? "";
  } catch {
    return "";
  }
}
