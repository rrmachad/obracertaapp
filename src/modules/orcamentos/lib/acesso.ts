import { supabase } from "./supabase";

export const CHAVE_PRODUTO = "orcamento_voz";
export const CHAVE_DIARIO = "diario_obra";
export const CHAVE_DIARIO_LITE = "diario_obra_lite";
// Checkouts da Hotmart do Diário: Diário de Obra (produto 9344567) e Diário Essencial (9344660), registados a 20/12.
// Só funcionam depois de a Hotmart aprovar os produtos. Vazio = oferta sem botão de compra («Disponível em breve»).
export const URL_COMPRA_DIARIO = "https://pay.hotmart.com/R109081964S?off=bmn2zaue";
export const URL_COMPRA_DIARIO_LITE = "https://pay.hotmart.com/N109082089U?off=ik9thcox";
/** Vídeo das páginas /upsell e /downsell. null = sem vídeo (fica a imagem do produto). Ficheiros em public/video/. */
export interface VideoOferta {
  mp4: string;
  poster?: string;
}
export const VIDEO_UPSELL: VideoOferta | null = { mp4: "/video/diario-upsell-v010.mp4", poster: "/video/diario-upsell-v010-capa.jpg" };
export const VIDEO_DOWNSELL: VideoOferta | null = { mp4: "/video/diario-downsell-v010.mp4", poster: "/video/diario-downsell-v010-capa.jpg" };
/** Preços do Diário com IVA (aprovados pelo dono a 20/12/2026). Mudam só aqui. */
export const PRECO_DIARIO = 29.9;
export const PRECO_DIARIO_LITE = 9.9;
// Checkout da Hotmart (produto 9109377, oferta «Preço base», 14,90 €). Vazio = botões em "em breve".
export const URL_COMPRA = "https://pay.hotmart.com/O108726626T?checkoutMode=10";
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

/** "extras": só tem extras (Calculadora e/ou Kit), sem o Orçamentos por Voz: entra para usar o que comprou. */
export type EstadoAcesso = "sem_sessao" | "sem_acesso" | "extras" | "ok";

/** Direitos que deixam entrar: o produto e cada extra (igual a CHAVES_ENTRADA no servidor). */
export const CHAVES_ENTRADA = [CHAVE_PRODUTO, "materiais", "clientes"];

/** Plano do Diário: igual à função diario_plano() da base (U4). */
export type PlanoDiario = "completo" | "essencial" | null;
export interface Direitos {
  orcamento: boolean;
  diario: PlanoDiario;
}
/** "extras": sem o Orçamentos por Voz, mas com extras e/ou Diário: entra, só nos ecrãs do que tem. */
export type EstadoDireitos =
  | { estado: "sem_sessao" | "sem_acesso" }
  | { estado: "ok" | "extras"; direitos: Direitos };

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
    .in("product_key", [...CHAVES_ENTRADA, CHAVE_DIARIO, CHAVE_DIARIO_LITE]);
  if (error) throw error;
  const escopo = (sessao.session.user.app_metadata as { escopo?: string } | undefined)?.escopo;
  const chaves = (data ?? []).map((l: { product_key: string }) => l.product_key);
  const direitos = calcularDireitos(chaves, escopo);
  if (direitos.orcamento) return { estado: "ok", direitos };
  // Sem o Orçamentos por Voz (reembolsado, ou front ainda por pagar no Multibanco): entra só no que tem
  // (extras e/ou as obras do Diário), nunca nos orçamentos.
  const temDiario = escopo === "orcamentos" && !!direitos.diario;
  return chaves.some((c) => CHAVES_ENTRADA.includes(c)) || temDiario ? { estado: "extras", direitos } : { estado: "sem_acesso" };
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
    .select("product_key")
    .in("product_key", CHAVES_ENTRADA)
    .eq("status", "active");
  if (error) throw error;
  const chaves = new Set((data ?? []).map((d: { product_key: string }) => d.product_key));
  if (chaves.has(CHAVE_PRODUTO)) return "ok";
  return chaves.size > 0 ? "extras" : "sem_acesso";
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

/** «Receber link de acesso» e «Esqueci a senha»: resposta neutra, como o código. */
export async function pedirLinkPorEmail(email: string): Promise<"ok" | "limite" | "erro"> {
  try {
    const r = await fetch("/api/orcamentos/acesso/enviar-link", {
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

export type ResultadoLink = "ok" | "link_invalido" | "link_expirado" | "sem_acesso" | "limite" | "erro";

/** Troca o token do link por uma sessão (só no toque em «Entrar»; abrir a página não gasta nada). */
export async function entrarComLink(token: string): Promise<ResultadoLink> {
  try {
    const r = await fetch("/api/orcamentos/acesso/link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    if (r.status === 429) return "limite";
    const corpo = (await r.json().catch(() => ({}))) as {
      ok?: boolean;
      erro?: string;
      sessao?: { access_token: string; refresh_token: string };
    };
    if (r.ok && corpo.sessao) {
      const { error } = await supabase.auth.setSession(corpo.sessao);
      return error ? "erro" : "ok";
    }
    if (corpo.erro === "link_invalido" || corpo.erro === "link_expirado" || corpo.erro === "sem_acesso") return corpo.erro;
    return "erro";
  } catch {
    return "erro";
  }
}

export const SENHA_MINIMA = 8;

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
