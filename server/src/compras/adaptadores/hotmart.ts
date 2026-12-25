// Adaptador Hotmart (webhook v2.0.0).
//
// Fontes consultadas:
//  - Eventos / payload / hottok: https://developers.hotmart.com/docs/en/2.0.0/webhook/purchase-webhook/
//    (página renderizada em JS, não legível por fetch; confirmado via pesquisa e via SDK de terceiros
//    https://github.com/trichains/hotmart-webhooks: envelope {id, creation_date, event, version, data},
//    cabeçalho X-HOTMART-HOTTOK, data.purchase.{transaction,status,price.value}).
//  - Estados de transação da API: https://developers.hotmart.com/docs/en/v1/sales/sales-history/
//    (APPROVED, BLOCKED, CANCELLED, CHARGEBACK, COMPLETE, EXPIRED, NO_FUNDS, OVERDUE, PARTIALLY_REFUNDED,
//     PRE_ORDER, PRINTED_BILLET, PROCESSING_TRANSACTION, PROTESTED, REFUNDED, STARTED, UNDER_ANALISYS, WAITING_PAYMENT).
//
// NAO CONFIRMADO na documentação oficial (isolado nas constantes abaixo):
//  - nome exato do campo da moeda (currency_code vs currency_value): aceitam-se ambos;
//  - que PURCHASE_BILLET_PRINTED seja emitido para referências Multibanco: tratado como "pendente";
//  - mapeamento de PURCHASE_PROTEST: ignorado (disputa aberta, ainda não é perda de acesso).
import { igualConstante, normalizarEmail, emailValido } from "../../seguranca.js";
import type { EventoCompra, TipoEvento } from "../tipos.js";

export const EVENTOS_HOTMART: Record<string, TipoEvento | "ignorar"> = {
  PURCHASE_APPROVED: "aprovado",
  PURCHASE_COMPLETE: "aprovado",
  PURCHASE_BILLET_PRINTED: "pendente",
  PURCHASE_DELAYED: "pendente",
  PURCHASE_CANCELED: "cancelado",
  PURCHASE_EXPIRED: "cancelado",
  PURCHASE_REFUNDED: "reembolsado",
  PURCHASE_CHARGEBACK: "chargeback",
  PURCHASE_PROTEST: "ignorar",
};

/** Estados da API de vendas que provam o estado alegado pelo webhook. */
export const ESTADOS_API_QUE_CONFIRMAM: Partial<Record<TipoEvento, readonly string[]>> = {
  aprovado: ["APPROVED", "COMPLETE"],
  reembolsado: ["REFUNDED"],
  chargeback: ["CHARGEBACK"],
  cancelado: ["CANCELLED", "EXPIRED"],
};

export interface HotmartApi {
  /** Estado da transação segundo a API da Hotmart, ou null se não existir. */
  obterEstadoTransacao(transaction: string): Promise<string | null>;
}

export function verificarHottok(
  cabecalhos: Record<string, string | string[] | undefined>,
  corpo: unknown,
  esperado: string,
): boolean {
  const h = cabecalhos["x-hotmart-hottok"];
  const doCabecalho = Array.isArray(h) ? h[0] : h;
  const doCorpo =
    corpo && typeof corpo === "object" && typeof (corpo as Record<string, unknown>).hottok === "string"
      ? ((corpo as Record<string, unknown>).hottok as string)
      : undefined;
  const recebido = doCabecalho ?? doCorpo;
  if (!recebido || !esperado) return false;
  return igualConstante(recebido, esperado);
}

const texto = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);

/** Devolve o evento normalizado, ou null se o evento não interessa (desconhecido / ignorado / incompleto). */
export function interpretar(corpo: unknown): EventoCompra | null {
  if (!corpo || typeof corpo !== "object") return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = corpo as Record<string, any>;
  const nomeEvento = texto(c.event);
  const tipo = nomeEvento ? EVENTOS_HOTMART[nomeEvento] : undefined;
  if (!tipo || tipo === "ignorar") return null;

  const d = c.data ?? {};
  const compra = d.purchase ?? {};
  const comprador = d.buyer ?? {};
  const pedido = texto(compra.transaction);
  const email = texto(comprador.email);
  const eventId = texto(c.id);
  if (!pedido || !eventId || !emailValido(email)) return null;

  const idProduto = d.product?.id != null ? String(d.product.id) : undefined;
  if (!idProduto) return null;

  const ms = Number(compra.approved_date ?? compra.order_date ?? c.creation_date);
  const data = Number.isFinite(ms) && ms > 0 ? new Date(ms).toISOString() : new Date().toISOString();

  const preco = compra.price ?? {};
  const sck = texto(compra.origin?.sck);
  return {
    plataforma: "hotmart",
    event_id: eventId,
    pedido,
    tipo,
    email: normalizarEmail(email),
    nome: texto(comprador.name),
    telefone: texto(comprador.checkout_phone) ?? texto(comprador.phone),
    produtos: [{ id: idProduto, nome: texto(d.product?.name) }],
    valor: typeof preco.value === "number" ? preco.value : undefined,
    moeda: texto(preco.currency_code) ?? texto(preco.currency_value),
    data,
    referencia: sck && sck.startsWith("oc1.") ? sck : undefined,
    bruto: corpo,
  };
}

/** Confirma na API da Hotmart que o estado alegado pelo webhook é real (os webhooks não são assinados). */
export async function confirmar(
  evento: EventoCompra,
  api: HotmartApi,
): Promise<{ ok: boolean; motivo?: string }> {
  const aceites = ESTADOS_API_QUE_CONFIRMAM[evento.tipo];
  if (!aceites) return { ok: true };
  const estado = await api.obterEstadoTransacao(evento.pedido);
  if (!estado) return { ok: false, motivo: "transação não encontrada na API da Hotmart" };
  if (!aceites.includes(estado.toUpperCase())) {
    return { ok: false, motivo: `API devolve estado ${estado}, esperado ${aceites.join("/")}` };
  }
  return { ok: true };
}
