import { formatarData } from "./calculo";
import { formatarEuro } from "./moeda";

/**
 * Número no formato do wa.me (só dígitos, com indicativo). Sem indicativo, assume Portugal (351)
 * para números de 9 dígitos. Devolve "" se não parecer um número de telefone.
 */
export function numeroWhatsapp(telefone: string): string {
  let d = telefone.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (d.length === 9) d = `351${d}`;
  d = d.replace(/\D/g, "");
  return d.length >= 11 && d.length <= 15 ? d : "";
}

export function nomeFicheiroPdf(numero: number | undefined, cliente: string, adenda = false): string {
  const base = cliente
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${adenda ? "Adenda" : "Orcamento"}-${numero ?? "novo"}${base ? `-${base}` : ""}.pdf`;
}

export function mensagemWhatsapp(o: {
  cliente_nome: string;
  numero?: number;
  total: number;
  valido_ate?: string | null;
  profissional: string;
  /** Número do orçamento original, quando é uma adenda (trabalho a mais). */
  adenda_numero?: number | null;
  adenda?: boolean;
}): string {
  const ola = o.cliente_nome.trim() ? `Olá ${o.cliente_nome.trim().split(" ")[0]},` : "Olá,";
  const ref = o.numero ? ` n.º ${o.numero}` : "";
  const valor = formatarEuro(o.total).replace(/[\u00a0\u202f]/g, " ");
  const doc = o.adenda
    ? `a adenda${ref}${o.adenda_numero ? ` ao orçamento n.º ${o.adenda_numero}` : ""} (trabalhos a mais)`
    : `o orçamento${ref}`;
  const linhas = [ola, `segue ${doc} no valor de ${valor}.`];
  if (o.valido_ate) linhas.push(`É válido até ${formatarData(o.valido_ate)}.`);
  linhas.push("Qualquer dúvida, diga.");
  if (o.profissional.trim()) linhas.push(o.profissional.trim());
  return linhas.join("\n");
}

export function linkWhatsapp(telefone: string, mensagem: string): string {
  const n = numeroWhatsapp(telefone);
  return `https://wa.me/${n}?text=${encodeURIComponent(mensagem)}`;
}
