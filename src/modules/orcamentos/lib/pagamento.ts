// Sinal de adjudicação e dados de pagamento (IBAN, MB WAY): cálculo, validação e textos.
import { formatarEuro } from "./moeda";

export const SINAIS = [0, 10, 20, 30, 40, 50] as const;

const euro = (v: number) => formatarEuro(v).replace(/[\u00a0\u202f]/g, " ");
const cent = (v: number) => Math.round(v * 100) / 100;

export interface DadosPagamento {
  pagamento_iban?: string;
  pagamento_mbway?: string;
  sinal_percentagem?: number;
}

/** Sinal e restante, ao cêntimo. O restante absorve o arredondamento, para a soma dar sempre o total. */
export function calcularSinal(total: number, percentagem: number): { sinal: number; restante: number } {
  const p = Number.isFinite(percentagem) ? Math.min(100, Math.max(0, percentagem)) : 0;
  const sinal = cent((total * p) / 100);
  return { sinal, restante: cent(total - sinal) };
}

/** Só letras e dígitos, em maiúsculas. */
export function limparIban(iban: string): string {
  return iban.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
}

/** Em grupos de 4, como no banco: PT50 0002 0123 1234 5678 9015 4. */
export function formatarIban(iban: string): string {
  return limparIban(iban).replace(/(.{4})(?=.)/g, "$1 ");
}

/** Verifica país, tamanho (PT = 25) e os dígitos de controlo (ISO 13616, mod 97). */
export function ibanValido(iban: string): boolean {
  const s = limparIban(iban);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s)) return false;
  if (s.startsWith("PT") && s.length !== 25) return false;
  const rearranjado = s.slice(4) + s.slice(0, 4);
  let resto = 0;
  for (const c of rearranjado) {
    const v = c >= "A" && c <= "Z" ? String(c.charCodeAt(0) - 55) : c;
    for (const d of v) resto = (resto * 10 + Number(d)) % 97;
  }
  return resto === 1;
}

/** Telemóvel português para o MB WAY: 9 dígitos começados por 9 (aceita +351 / 00351). */
export function limparMbway(numero: string): string {
  let d = numero.replace(/\D/g, "");
  if (d.startsWith("00351")) d = d.slice(5);
  else if (d.startsWith("351") && d.length === 12) d = d.slice(3);
  return d;
}

export function mbwayValido(numero: string): boolean {
  return /^9\d{8}$/.test(limparMbway(numero));
}

export function formatarMbway(numero: string): string {
  const d = limparMbway(numero);
  return /^\d{9}$/.test(d) ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : numero.trim();
}

export function temDadosPagamento(p: DadosPagamento): boolean {
  return !!(p.pagamento_iban?.trim() || p.pagamento_mbway?.trim() || (p.sinal_percentagem ?? 0) > 0);
}

/** Linhas do bloco «Pagamento» do PDF. Vazio se o profissional não preencheu nada. */
export function linhasPagamento(total: number, p: DadosPagamento): string[] {
  const linhas: string[] = [];
  const pct = p.sinal_percentagem ?? 0;
  if (pct > 0 && total > 0) {
    const { sinal, restante } = calcularSinal(total, pct);
    linhas.push(`Sinal de adjudicação (${pct}%): ${euro(sinal)}, a pagar na aceitação do orçamento.`);
    if (pct < 100) linhas.push(`Restante (${100 - pct}%): ${euro(restante)}, no fim da obra.`);
  }
  if (p.pagamento_mbway?.trim()) linhas.push(`MB WAY: ${formatarMbway(p.pagamento_mbway)}`);
  if (p.pagamento_iban?.trim()) linhas.push(`Transferência bancária, IBAN: ${formatarIban(p.pagamento_iban)}`);
  return linhas;
}

/** Mensagem para pedir o sinal (ou o pagamento) depois de o cliente aprovar. */
export function mensagemCobranca(o: {
  cliente_nome: string;
  numero?: number;
  total: number;
  profissional: string;
  pagamento: DadosPagamento;
}): string {
  const nome = o.cliente_nome.trim().split(/\s+/)[0];
  const ola = nome ? `Olá ${nome},` : "Olá,";
  const ref = o.numero ? ` n.º ${o.numero}` : "";
  const pct = o.pagamento.sinal_percentagem ?? 0;
  const linhas = [ola, `obrigado por aprovar o orçamento${ref}.`];
  if (pct > 0 && pct < 100) {
    const { sinal } = calcularSinal(o.total, pct);
    linhas.push(`Para marcar o início da obra, peço o sinal de ${pct}%: ${euro(sinal)}.`);
  } else {
    linhas.push(`O valor a pagar é ${euro(o.total)}.`);
  }
  const formas: string[] = [];
  if (o.pagamento.pagamento_mbway?.trim()) formas.push(`por MB WAY para o ${formatarMbway(o.pagamento.pagamento_mbway)}`);
  if (o.pagamento.pagamento_iban?.trim()) formas.push(`por transferência para o IBAN ${formatarIban(o.pagamento.pagamento_iban)}`);
  if (formas.length) linhas.push(`Pode pagar ${formas.join(" ou ")}.`);
  linhas.push("Depois de pagar, envie-me o comprovativo, por favor. Obrigado!");
  if (o.profissional.trim()) linhas.push(o.profissional.trim());
  return linhas.join("\n");
}
