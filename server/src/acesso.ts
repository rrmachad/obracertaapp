import { Limitador } from "./limitador.js";
import { emailValido, mascararEmail, normalizarEmail } from "./seguranca.js";
import type { EnviadorEmail, Repositorio, SessaoCriada } from "./compras/nucleo.js";
import { criarLinkAcesso, criarLinkAcessoOuNada, formatoTokenValido, hashToken, validadeDepoisDeUsar } from "./linkAcesso.js";

export const CHAVE_PRODUTO = "orcamento_voz";
/**
 * Direitos que deixam entrar na app: o produto, cada extra (quem só comprou um extra entra para o usar)
 * e o Diário (quem pagou o front por Multibanco e o Diário por cartão tem só o Diário até o front confirmar).
 */
export const CHAVES_ENTRADA = [CHAVE_PRODUTO, "materiais", "clientes", "diario_obra", "diario_obra_lite"] as const;
export const JANELA_MS = 10 * 60 * 1000;
export const MAX_POR_EMAIL = 3;
export const MAX_POR_IP = 20;
/** Entrar com link: tentativas por IP e por token, na mesma janela de 10 minutos. */
export const MAX_LINK_POR_IP = 30;
export const MAX_LINK_POR_TOKEN = 10;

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
      const { codigo } = await deps.repo.gerarCodigoAcesso(email);
      // O link é um extra no email do código: se falhar, o código segue na mesma.
      const userId = await deps.repo.utilizadorIdPorEmail(email);
      const linkToken = userId
        ? await criarLinkAcessoOuNada(deps.repo, userId, email, new Date(deps.agora()), deps.log)
        : undefined;
      await deps.email.enviarCodigo({ para: email, codigo, linkToken });
      deps.log(`acesso/codigo ${mascararEmail(email)} enviado`);
    } catch (err) {
      deps.log(`acesso/codigo ${mascararEmail(email)} erro: ${err instanceof Error ? err.message : "desconhecido"}`);
    }
  })();

  return { status: 200, corpo: { ...GENERICA }, depois };
}

async function temAlgumAcesso(repo: Repositorio, email: string): Promise<boolean> {
  for (const chave of CHAVES_ENTRADA) if (await repo.temAcessoAtivo(email, chave)) return true;
  return false;
}

/**
 * Pedido do link de acesso por email («Receber link de acesso», «Esqueci a senha»).
 * Mesma resposta neutra e mesmos limites do código (contadores próprios).
 */
export function pedirLink(corpo: unknown, ip: string, deps: DepsAcesso): RespostaAcesso {
  const bruto = corpo && typeof corpo === "object" ? (corpo as Record<string, unknown>).email : undefined;
  if (!emailValido(bruto)) return { status: 400, corpo: { ok: false, erro: "email_invalido" } };
  const email = normalizarEmail(bruto);
  const agora = deps.agora();

  const okIp = deps.limitador.tentar(`link-ip:${ip}`, MAX_POR_IP, JANELA_MS, agora);
  const okEmail = deps.limitador.tentar(`link-email:${email}`, MAX_POR_EMAIL, JANELA_MS, agora);
  if (!okIp || !okEmail) {
    deps.log(`acesso/enviar-link limitado ${mascararEmail(email)}`);
    return { status: 429, corpo: { ok: false, erro: "demasiados_pedidos" } };
  }

  const depois = (async () => {
    try {
      if (!(await temAlgumAcesso(deps.repo, email))) {
        deps.log(`acesso/enviar-link ${mascararEmail(email)} sem acesso ativo`);
        return;
      }
      const userId = await deps.repo.utilizadorIdPorEmail(email);
      if (!userId) throw new Error("conta não encontrada");
      const linkToken = await criarLinkAcesso(deps.repo, userId, email, new Date(agora));
      await deps.email.enviarLink({ para: email, linkToken });
      deps.log(`acesso/enviar-link ${mascararEmail(email)} enviado`);
    } catch (err) {
      deps.log(`acesso/enviar-link ${mascararEmail(email)} erro: ${err instanceof Error ? err.message : "desconhecido"}`);
    }
  })();

  return { status: 200, corpo: { ...GENERICA }, depois };
}

export type RespostaEntrar =
  | { status: 200; corpo: { ok: true; sessao: SessaoCriada } }
  | { status: 400 | 401 | 403 | 429 | 500; corpo: { ok: false; erro: string } };

/**
 * Troca o token do link por uma sessão. Só corre no POST do botão «Entrar» (abrir o link não gasta nada).
 * Erros: link_invalido (não existe ou formato errado), link_expirado, sem_acesso, demasiados_pedidos.
 */
export async function entrarComLink(corpo: unknown, ip: string, deps: DepsAcesso): Promise<RespostaEntrar> {
  const agora = deps.agora();
  if (!deps.limitador.tentar(`entrar-ip:${ip}`, MAX_LINK_POR_IP, JANELA_MS, agora)) {
    deps.log("acesso/link limitado por ip");
    return { status: 429, corpo: { ok: false, erro: "demasiados_pedidos" } };
  }
  const token = corpo && typeof corpo === "object" ? (corpo as Record<string, unknown>).token : undefined;
  if (!formatoTokenValido(token)) return { status: 400, corpo: { ok: false, erro: "link_invalido" } };
  const hash = hashToken(token);
  if (!deps.limitador.tentar(`entrar-token:${hash}`, MAX_LINK_POR_TOKEN, JANELA_MS, agora)) {
    deps.log("acesso/link limitado por link");
    return { status: 429, corpo: { ok: false, erro: "demasiados_pedidos" } };
  }
  try {
    const link = await deps.repo.lerLinkAcesso(hash);
    if (!link) {
      deps.log("acesso/link inválido");
      return { status: 401, corpo: { ok: false, erro: "link_invalido" } };
    }
    const quem = mascararEmail(link.email);
    if (link.expiraEm.getTime() <= agora) {
      deps.log(`acesso/link ${quem} expirado`);
      return { status: 401, corpo: { ok: false, erro: "link_expirado" } };
    }
    if (!(await temAlgumAcesso(deps.repo, link.email))) {
      deps.log(`acesso/link ${quem} sem acesso ativo`);
      return { status: 403, corpo: { ok: false, erro: "sem_acesso" } };
    }
    const sessao = await deps.repo.criarSessao(link.email);
    const agoraD = new Date(agora);
    await deps.repo.renovarLinkAcesso(hash, validadeDepoisDeUsar(agoraD, link.limiteEm), agoraD);
    deps.log(`acesso/link ${quem} entrou`);
    return { status: 200, corpo: { ok: true, sessao } };
  } catch (err) {
    deps.log(`acesso/link erro: ${err instanceof Error ? err.message : "desconhecido"}`);
    return { status: 500, corpo: { ok: false, erro: "erro_interno" } };
  }
}
