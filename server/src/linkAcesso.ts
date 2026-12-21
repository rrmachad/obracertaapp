import { createHash, randomBytes } from "node:crypto";
import type { Repositorio } from "./compras/nucleo.js";

/**
 * Link de acesso duradouro (/orcamentos/acesso?t=…), alternativa ao código de 6 dígitos.
 *
 * - O token é aleatório (32 bytes); na base de dados só fica o SHA-256.
 * - Abrir o link (GET) só mostra a página: a entrada só acontece no POST disparado pelo toque
 *   em «Entrar». Os verificadores de links dos filtros de email não o gastam.
 * - Pode ser usado várias vezes. Cada uso empurra a validade para 30 dias depois desse uso,
 *   até ao máximo de 90 dias depois de criado. Pedir um link novo não anula os anteriores.
 * - Só deixa entrar quem tem um direito ativo no momento do uso (um reembolso corta o link).
 */
export const DIA_MS = 24 * 60 * 60 * 1000;
export const VALIDADE_LINK_MS = 30 * DIA_MS;
export const LIMITE_LINK_MS = 90 * DIA_MS;

export function novoToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** 32 bytes em base64url = 43 caracteres. Qualquer outra coisa nem chega à base de dados. */
export function formatoTokenValido(t: unknown): t is string {
  return typeof t === "string" && /^[A-Za-z0-9_-]{43}$/.test(t);
}

export function urlLinkAcesso(siteUrl: string, token: string): string {
  return `${siteUrl}/orcamentos/acesso?t=${token}`;
}

/** Cria e guarda um link novo; devolve o token em claro (só vai no email). */
export async function criarLinkAcesso(
  repo: Pick<Repositorio, "guardarLinkAcesso">,
  userId: string,
  email: string,
  agora: Date,
): Promise<string> {
  const token = novoToken();
  await repo.guardarLinkAcesso({
    userId,
    email,
    tokenHash: hashToken(token),
    expiraEm: new Date(agora.getTime() + VALIDADE_LINK_MS),
    limiteEm: new Date(agora.getTime() + LIMITE_LINK_MS),
  });
  return token;
}

/**
 * Para os emails de boas-vindas e de código, onde o link é um extra: se não der para o criar
 * (ex.: tabela em falta), regista no log e o email segue só com o código.
 */
export async function criarLinkAcessoOuNada(
  repo: Pick<Repositorio, "guardarLinkAcesso">,
  userId: string,
  email: string,
  agora: Date,
  log: (linha: string) => void,
): Promise<string | undefined> {
  try {
    return await criarLinkAcesso(repo, userId, email, agora);
  } catch (err) {
    log(`link de acesso indisponível: ${err instanceof Error ? err.message : "desconhecido"}`);
    return undefined;
  }
}

/** Nova validade depois de um uso: 30 dias a partir de agora, sem passar o limite. */
export function validadeDepoisDeUsar(agora: Date, limiteEm: Date): Date {
  return new Date(Math.min(agora.getTime() + VALIDADE_LINK_MS, limiteEm.getTime()));
}
