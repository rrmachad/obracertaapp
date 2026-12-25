export type TipoEvento = "aprovado" | "pendente" | "reembolsado" | "chargeback" | "cancelado" | "teste";

export const TIPOS_EVENTO: readonly TipoEvento[] = [
  "aprovado",
  "pendente",
  "reembolsado",
  "chargeback",
  "cancelado",
  "teste",
];

export interface EventoCompra {
  plataforma: string;
  event_id: string;
  pedido: string;
  tipo: TipoEvento;
  email: string;
  nome?: string;
  telefone?: string;
  produtos: { id: string; nome?: string }[];
  valor?: number;
  moeda?: string;
  /** ISO 8601 */
  data: string;
  /** Referência assinada da conta (sck do link de compra dentro da app); tem prioridade sobre o email. */
  referencia?: string;
  /** Corpo original da plataforma (guardado em purchase_events.payload). */
  bruto?: unknown;
}
