import { createHmac } from "node:crypto";
import { igualConstante } from "../seguranca.js";

// Referência da conta no link de compra (sck da Hotmart), para a 2.ª compra cair na conta certa
// mesmo que o comprador escreva outro email no checkout. Formato: oc1.<uuid em base64url>.<assinatura>.
// Assinada com HMAC: ninguém consegue inventar uma referência para outra conta.

const PREFIXO = "oc1";
const RE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const assinatura = (segredo: string, corpo: string) =>
  createHmac("sha256", segredo).update(`${PREFIXO}.${corpo}`).digest("base64url").slice(0, 16);

export function criarReferencia(userId: string, segredo: string): string {
  const id = userId.toLowerCase();
  if (!RE_UUID.test(id)) throw new Error("id de utilizador inválido");
  const corpo = Buffer.from(id.replace(/-/g, ""), "hex").toString("base64url");
  return `${PREFIXO}.${corpo}.${assinatura(segredo, corpo)}`;
}

/** Devolve o id do utilizador se a referência for válida; senão null (nunca lança). */
export function lerReferencia(ref: string | undefined, segredo: string | undefined): string | null {
  if (!ref || !segredo || ref.length > 80) return null;
  const partes = ref.split(".");
  if (partes.length !== 3 || partes[0] !== PREFIXO) return null;
  const [, corpo, sig] = partes as [string, string, string];
  if (!/^[A-Za-z0-9_-]{22}$/.test(corpo) || !igualConstante(sig, assinatura(segredo, corpo))) return null;
  const hex = Buffer.from(corpo, "base64url").toString("hex");
  if (hex.length !== 32) return null;
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Segredo próprio das referências, derivado da chave secreta do Supabase (sem nova variável de ambiente). */
export function segredoDeReferencia(chaveBase: string): string {
  return createHmac("sha256", chaveBase).update("obracerta-referencia-v1").digest("hex");
}
