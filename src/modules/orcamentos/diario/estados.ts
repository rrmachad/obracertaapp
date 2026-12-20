import type { EstadoObra } from "../lib/diario";

export const COR_ESTADO_OBRA: Record<EstadoObra, string> = {
  planejamento: "bg-muted text-muted-foreground",
  em_andamento: "bg-blue-100 text-blue-800",
  pausada: "bg-amber-100 text-amber-800",
  concluida: "bg-green-100 text-green-800",
};
