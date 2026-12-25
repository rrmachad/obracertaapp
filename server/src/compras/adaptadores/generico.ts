import { createHmac } from "node:crypto";
import { igualConstante, normalizarEmail, emailValido } from "../../seguranca.js";
import { TIPOS_EVENTO, type EventoCompra, type TipoEvento } from "../tipos.js";

export const TOLERANCIA_SEGUNDOS = 300;

export function assinar(segredo: string, t: number, corpoBruto: string): string {
  return createHmac("sha256", segredo).update(`${t}.${corpoBruto}`).digest("hex");
}

/** Cabeçalho X-Assinatura: t=<unix>,v1=<hex hmac-sha256("<t>.<corpo>")>. */
export function verificarAssinatura(
  cabecalho: string | undefined,
  corpoBruto: string,
  segredo: string,
  agoraMs: number,
): { ok: boolean; motivo?: string } {
  if (!cabecalho) return { ok: false, motivo: "assinatura em falta" };
  const partes: Record<string, string> = {};
  for (const p of cabecalho.split(",")) {
    const i = p.indexOf("=");
    if (i > 0) partes[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  }
  const t = Number(partes["t"]);
  const v1 = partes["v1"];
  if (!Number.isFinite(t) || !v1) return { ok: false, motivo: "assinatura malformada" };
  if (Math.abs(agoraMs / 1000 - t) > TOLERANCIA_SEGUNDOS) return { ok: false, motivo: "timestamp fora da janela" };
  return igualConstante(v1.toLowerCase(), assinar(segredo, t, corpoBruto))
    ? { ok: true }
    : { ok: false, motivo: "assinatura inválida" };
}

const str = (v: unknown, max = 300) => (typeof v === "string" && v.length > 0 && v.length <= max ? v : undefined);

/** Valida o corpo normalizado enviado por pontes (n8n, etc.). */
export function interpretar(corpo: unknown): { evento?: EventoCompra; erro?: string } {
  if (!corpo || typeof corpo !== "object") return { erro: "corpo inválido" };
  const c = corpo as Record<string, unknown>;
  const plataforma = str(c.plataforma, 30);
  if (!plataforma || !/^[a-z0-9_-]+$/.test(plataforma)) return { erro: "plataforma inválida" };
  const event_id = str(c.event_id, 200);
  const pedido = str(c.pedido, 200);
  if (!event_id) return { erro: "event_id em falta" };
  if (!pedido) return { erro: "pedido em falta" };
  if (!TIPOS_EVENTO.includes(c.tipo as TipoEvento)) return { erro: "tipo inválido" };
  if (!emailValido(c.email)) return { erro: "email inválido" };
  if (!Array.isArray(c.produtos) || c.produtos.length === 0 || c.produtos.length > 20) {
    return { erro: "produtos inválidos" };
  }
  const produtos: { id: string; nome?: string }[] = [];
  for (const p of c.produtos) {
    const o = p && typeof p === "object" ? (p as Record<string, unknown>) : {};
    const id = str(o.id, 100);
    if (!id) return { erro: "produto sem id" };
    produtos.push({ id, nome: str(o.nome) });
  }
  const data = str(c.data, 40);
  if (!data || Number.isNaN(Date.parse(data))) return { erro: "data inválida" };
  return {
    evento: {
      plataforma,
      event_id,
      pedido,
      tipo: c.tipo as TipoEvento,
      email: normalizarEmail(c.email as string),
      nome: str(c.nome),
      telefone: str(c.telefone, 40),
      produtos,
      valor: typeof c.valor === "number" && Number.isFinite(c.valor) ? c.valor : undefined,
      moeda: str(c.moeda, 10),
      referencia: str(c.referencia, 80),
      data: new Date(data).toISOString(),
      bruto: corpo,
    },
  };
}
