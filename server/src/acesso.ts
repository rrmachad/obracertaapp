import { Limitador } from "./limitador.js";
import { emailValido, mascararEmail, normalizarEmail } from "./seguranca.js";
import type { EnviadorEmail, Repositorio } from "./compras/nucleo.js";

export const CHAVE_PRODUTO = "orcamento_voz";
/** Direitos que deixam entrar na app: o produto e cada extra (quem só comprou um extra entra para o usar). */
export const CHAVES_ENTRADA = [CHAVE_PRODUTO, "materiais", "clientes"] as const;
export const JANELA_MS = 10 * 60 * 1000;
export const MAX_POR_EMAIL = 3;
export const MAX_POR_IP = 20;

export interface DepsAcesso {
  repo: Repositorio;
  email: EnviadorEmail;
  limitador: Limitador;
  agora: () => number;
  log: (linha: string) => void;
}

export interface RespostaAcesso {
  status: number;
  corpo: Record<string, unknown>;
  /** Trabalho feito depois de responder, para a duração não revelar se o email existe. */
  depois?: Promise<void>;
}

const GENERICA = { ok: true };

/**
 * Pedido de código de login. A resposta é sempre a mesma, exista ou não conta/compra,
 * para não permitir enumerar emails. O limite conta todos os pedidos (existam ou não).
 */
export function pedirCodigo(corpo: unknown, ip: string, deps: DepsAcesso): RespostaAcesso {
  const bruto = corpo && typeof corpo === "object" ? (corpo as Record<string, unknown>).email : undefined;
  if (!emailValido(bruto)) return { status: 400, corpo: { ok: false, erro: "email_invalido" } };
  const email = normalizarEmail(bruto);
  const agora = deps.agora();

  const okIp = deps.limitador.tentar(`ip:${ip}`, MAX_POR_IP, JANELA_MS, agora);
  const okEmail = deps.limitador.tentar(`email:${email}`, MAX_POR_EMAIL, JANELA_MS, agora);
  if (!okIp || !okEmail) {
    deps.log(`acesso/codigo limitado ${mascararEmail(email)}`);
    return { status: 429, corpo: { ok: false, erro: "demasiados_pedidos" } };
  }

  const depois = (async () => {
    try {
      let algum = false;
      for (const chave of CHAVES_ENTRADA) if (!algum) algum = await deps.repo.temAcessoAtivo(email, chave);
      if (!algum) {
        deps.log(`acesso/codigo ${mascararEmail(email)} sem acesso ativo`);
        return;
      }
      const { codigo, link } = await deps.repo.gerarCodigoAcesso(email);
      await deps.email.enviarCodigo({ para: email, codigo, link });
      deps.log(`acesso/codigo ${mascararEmail(email)} enviado`);
    } catch (err) {
      deps.log(`acesso/codigo ${mascararEmail(email)} erro: ${err instanceof Error ? err.message : "desconhecido"}`);
    }
  })();

  return { status: 200, corpo: { ...GENERICA }, depois };
}
