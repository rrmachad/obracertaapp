import { supabase } from "./supabase";

export const CHAVE_PRODUTO = "orcamento_voz";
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
