import { supabase } from "./supabase";

export const CHAVE_PRODUTO = "orcamento_voz";
// Checkout da Hotmart. Vazio = os botões de compra mostram "em breve" (produto ainda não aprovado).
export const URL_COMPRA = "";
// Preço ao consumidor, IVA incluído (Hotmart, produto 9109377).
export const PRECO = 14.9;
// Dias de garantia (reembolso pedido na Hotmart). Usado na página de vendas.
export const GARANTIA_DIAS = 30;
// Página de privacidade. Vazio = o rodapé mostra só o texto (ainda não existe a página).
export const URL_PRIVACIDADE = "";

export type EstadoAcesso = "sem_sessao" | "sem_acesso" | "ok";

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
