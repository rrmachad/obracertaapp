import { createHmac, timingSafeEqual } from "node:crypto";

/** Comparação de strings em tempo constante (hash de ambas para igualar comprimentos). */
export function igualConstante(a: string, b: string): boolean {
  const ha = createHmac("sha256", "cmp").update(a).digest();
  const hb = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** a***@dominio.com, para logs. */
export function mascararEmail(email: string): string {
  const [local = "", dominio = ""] = email.split("@");
  if (!dominio) return "***";
  return `${local.slice(0, 1)}***@${dominio}`;
}

export function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function emailValido(email: unknown): email is string {
  return typeof email === "string" && email.length <= 254 && EMAIL_RE.test(email.trim());
}
