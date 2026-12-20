import { dataValidade, formatarData } from "./calculo";
import { formatarEuro } from "./moeda";

// Seguimento dos orçamentos enviados que ficaram sem resposta (aprovado/recusado).

export const SEGUIMENTO_DIAS_PADRAO = 3;
export const OPCOES_SEGUIMENTO_DIAS = [2, 3, 5, 7, 10, 14];
const CHAVE = "oc.seguimentoDias";

export function lerDiasSeguimento(): number {
  try {
    const n = Number(localStorage.getItem(CHAVE));
    return Number.isInteger(n) && n >= 1 && n <= 60 ? n : SEGUIMENTO_DIAS_PADRAO;
  } catch {
    return SEGUIMENTO_DIAS_PADRAO;
  }
}

export function guardarDiasSeguimento(n: number) {
  try {
    localStorage.setItem(CHAVE, String(n));
  } catch {
    /* sem armazenamento: fica o valor por defeito */
  }
}

/** Dias de calendário entre a data (ISO) e hoje. */
export function diasDesde(iso: string, hoje: Date = new Date()): number {
  const a = new Date(`${dataValidade(new Date(iso), 0)}T12:00:00`);
  const b = new Date(`${dataValidade(hoje, 0)}T12:00:00`);
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

/** Enviado há N dias ou mais e ainda sem resposta. */
export function precisaSeguimento(
  o: { estado: string; enviado_em?: string | null },
  dias: number,
  hoje: Date = new Date(),
): boolean {
  return o.estado === "enviado" && !!o.enviado_em && diasDesde(o.enviado_em, hoje) >= dias;
}

/** Mensagem curta e educada para lembrar o cliente, pronta para o WhatsApp. */
export function mensagemSeguimento(
  o: { cliente_nome: string; numero?: number; total: number; valido_ate?: string | null; profissional: string },
  hoje: Date = new Date(),
): string {
  const ola = o.cliente_nome.trim() ? `Olá ${o.cliente_nome.trim().split(" ")[0]},` : "Olá,";
  const ref = o.numero ? ` n.º ${o.numero}` : "";
  const valor = formatarEuro(o.total).replace(/[\u00a0\u202f]/g, " ");
  const linhas = [ola, `envio só um lembrete do orçamento${ref}, no valor de ${valor}.`];
  if (o.valido_ate && o.valido_ate >= dataValidade(hoje, 0)) linhas.push(`Continua válido até ${formatarData(o.valido_ate)}.`);
  linhas.push("Já teve oportunidade de ver? Se tiver alguma dúvida ou quiser ajustar alguma coisa, diga.");
  if (o.profissional.trim()) linhas.push(o.profissional.trim());
  return linhas.join("\n");
}
