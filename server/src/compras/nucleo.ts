import { mascararEmail } from "../seguranca.js";
import { lerReferencia } from "./referencia.js";
import type { EventoCompra } from "./tipos.js";
import { criarLinkAcessoOuNada } from "../linkAcesso.js";
import { FilaPorChave } from "./fila.js";

/** Produto principal (a app). Os order bumps têm chaves próprias: «clientes», «materiais». */
export const CHAVE_PRINCIPAL = "orcamento_voz";
/** Order bumps do front: num pedido à parte, para quem já tem a app, não levam email. */
export const CHAVES_BUMP = new Set(["materiais", "clientes"]);

export type EstadoAcesso = "refunded" | "chargeback" | "cancelled";

/**
 * Só o código de 6 dígitos. O link mágico do Supabase partilha o mesmo token de uso único:
 * os verificadores de links dos filtros de email (Zoho, Outlook…) abriam-no e gastavam o código
 * antes do cliente. Por isso o link nunca sai do servidor.
 */
export interface CodigoAcesso {
  codigo: string;
}

/** Link de acesso guardado (só o hash do token). Ver linkAcesso.ts. */
export interface LinkGuardado {
  userId: string;
  email: string;
  expiraEm: Date;
  limiteEm: Date;
}

/** Sessão Supabase criada no servidor, entregue ao navegador (que a guarda e renova). */
export interface SessaoCriada {
  access_token: string;
  refresh_token: string;
}

/** Acesso à base de dados (implementado com supabase-js em supabaseAdmin.ts; em memória nos testes). */
export interface Repositorio {
  /** Insere em purchase_events; se (plataforma,event_id) já existe devolve o estado existente. */
  registarEvento(e: EventoCompra): Promise<{ jaExistia: boolean; processado: boolean }>;
  marcarProcessado(plataforma: string, eventId: string): Promise<void>;
  marcarErro(plataforma: string, eventId: string, erro: string): Promise<void>;
  /** checkout_products: (plataforma, id externo) -> product_key */
  chaveDoProduto(plataforma: string, idExterno: string): Promise<string | null>;
  utilizadorIdPorEmail(email: string): Promise<string | null>;
  /** Email da conta (null se não existir). */
  emailDoUtilizador(userId: string): Promise<string | null>;
  /** Cria conta confirmada, escopo orcamentos, perfil e subscrição free sem trial. */
  criarContaDeCompra(dados: { email: string; nome: string; telefone?: string }): Promise<string>;
  /** Devolve true se o acesso é novo; false se este pedido e produto já estavam registados. */
  concederAcesso(dados: {
    userId: string;
    email: string;
    productKey: string;
    plataforma: string;
    pedido: string;
  }): Promise<boolean>;
  /**
   * Marca como revogados os acessos de um pedido; devolve quantos mudaram.
   * Com `chaves`, só os desses produtos (um order bump pode vir no mesmo pedido que o produto principal).
   */
  revogarAcessos(plataforma: string, pedido: string, estado: EstadoAcesso, chaves?: string[]): Promise<number>;
  temAcessoAtivo(email: string, productKey: string): Promise<boolean>;
  /** A conta já tem algum acesso ativo além destes produtos deste pedido? (= isto é uma compra adicional) */
  temOutroAcessoAtivo(userId: string, plataforma: string, pedido: string, chaves: string[]): Promise<boolean>;
  /** A pessoa já entrou alguma vez, ou já tem um link de acesso criado? */
  contaEmUso(userId: string): Promise<boolean>;
  /** Email de boas-vindas desta conta: null = sem registo; false = começado e não confirmado; true = enviado. */
  lerBoasVindas(userId: string): Promise<boolean | null>;
  /** Regista que o email de boas-vindas vai ser enviado (false) ou que já seguiu (true). */
  registarBoasVindas(userId: string, enviadas: boolean): Promise<void>;
  gerarCodigoAcesso(email: string): Promise<CodigoAcesso>;
  guardarLinkAcesso(d: { userId: string; email: string; tokenHash: string; expiraEm: Date; limiteEm: Date }): Promise<void>;
  lerLinkAcesso(tokenHash: string): Promise<LinkGuardado | null>;
  /** Regista o uso e a nova validade. */
  renovarLinkAcesso(tokenHash: string, expiraEm: Date, usadoEm: Date): Promise<void>;
  /** Cria uma sessão para a conta, sem email (generateLink + verifyOtp no servidor). */
  criarSessao(email: string): Promise<SessaoCriada>;
}

export interface EnviadorEmail {
  /** linkToken ausente = não foi possível criar o link; o email segue só com o código. */
  enviarBoasVindas(d: { para: string; nome?: string; codigo: string; linkToken?: string }): Promise<void>;
  enviarCodigo(d: { para: string; codigo: string; linkToken?: string }): Promise<void>;
  enviarLink(d: { para: string; linkToken: string }): Promise<void>;
  /** Compra adicional numa conta que já tem acesso: sem código (a pessoa já sabe entrar). */
  enviarProdutoAdicionado(d: { para: string; nome?: string; produtos: string[] }): Promise<void>;
}

export interface DepsNucleo {
  repo: Repositorio;
  email: EnviadorEmail;
  agora: () => Date;
  log: (linha: string) => void;
  /** Confirmação junto da plataforma (Hotmart: API de vendas). Omitir quando o canal já é autenticado. */
  confirmar?: (e: EventoCompra) => Promise<{ ok: boolean; motivo?: string }>;
  /** Segredo das referências de conta no link de compra. Ausente = só se procura por email. */
  segredoReferencia?: string;
}

export type Resultado =
  | "concedido"
  | "revogado"
  | "registado"
  | "duplicado"
  | "produto_nao_mapeado"
  | "nao_confirmado"
  | "erro";

export interface RespostaNucleo {
  resultado: Resultado;
  /** Código HTTP a devolver à plataforma. */
  http: number;
  detalhe?: string;
}

function nomeParaConta(e: EventoCompra): string {
  return e.nome?.trim() || e.email.split("@")[0] || "Cliente";
}

async function chavesDosProdutos(e: EventoCompra, repo: Repositorio): Promise<Set<string>> {
  const chaves = new Set<string>();
  for (const p of e.produtos) {
    if (!p.id) continue;
    const k = await repo.chaveDoProduto(e.plataforma, p.id);
    if (k) chaves.add(k);
  }
  return chaves;
}

/** Um comprador de cada vez: os webhooks do mesmo carrinho chegam ao mesmo segundo, um por produto. */
const filaCompradores = new FilaPorChave();

/** Concede/revoga/regista consoante o tipo de evento. Nunca lança: erros ficam em purchase_events e devolvem 500. */
export async function processarEvento(e: EventoCompra, deps: DepsNucleo): Promise<RespostaNucleo> {
  const { repo } = deps;
  const rotulo = `${e.plataforma} ${e.tipo} ${e.event_id}`;
  const terminar = (r: RespostaNucleo): RespostaNucleo => {
    deps.log(`compra ${rotulo} ${mascararEmail(e.email)} -> ${r.resultado}`);
    return r;
  };

  try {
    const reg = await repo.registarEvento(e);
    if (reg.jaExistia && reg.processado) return terminar({ resultado: "duplicado", http: 200 });

    if (e.tipo === "pendente" || e.tipo === "teste") {
      await repo.marcarProcessado(e.plataforma, e.event_id);
      return terminar({ resultado: "registado", http: 200 });
    }

    if (deps.confirmar) {
      const c = await deps.confirmar(e);
      if (!c.ok) {
        const motivo = `não confirmado pela plataforma: ${c.motivo ?? "sem detalhe"}`;
        await repo.marcarErro(e.plataforma, e.event_id, motivo);
        // 503: a plataforma volta a tentar (a API pode ter um pequeno atraso em relação ao webhook).
        return terminar({ resultado: "nao_confirmado", http: 503, detalhe: motivo });
      }
    }

    return await filaCompradores.correr(e.email, () => aplicarEvento(e, deps, reg.jaExistia, terminar));
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    try {
      await repo.marcarErro(e.plataforma, e.event_id, msg.slice(0, 500));
    } catch {
      /* já estamos num caminho de erro */
    }
    return terminar({ resultado: "erro", http: 500, detalhe: msg });
  }
}

/** Corre dentro da fila do comprador. `repetido`: este mesmo evento já tinha chegado e não ficou processado. */
async function aplicarEvento(
  e: EventoCompra,
  deps: DepsNucleo,
  repetido: boolean,
  terminar: (r: RespostaNucleo) => RespostaNucleo,
): Promise<RespostaNucleo> {
  const { repo } = deps;
  // O mesmo evento entregue duas vezes em paralelo: a 1.ª entrega pode ter acabado enquanto esta esperava.
  if (repetido && (await repo.registarEvento(e)).processado) return terminar({ resultado: "duplicado", http: 200 });

  if (e.tipo === "reembolsado" || e.tipo === "chargeback" || e.tipo === "cancelado") {
    const estado: EstadoAcesso =
      e.tipo === "reembolsado" ? "refunded" : e.tipo === "chargeback" ? "chargeback" : "cancelled";
    // Só o produto reembolsado: o reembolso do bump não tira a app, nem o da app tira o bump.
    // Produto sem mapeamento (ou evento sem produto): revoga o pedido todo, como antes.
    const chaves = await chavesDosProdutos(e, repo);
    const n = await repo.revogarAcessos(e.plataforma, e.pedido, estado, chaves.size > 0 ? [...chaves] : undefined);
    await repo.marcarProcessado(e.plataforma, e.event_id);
    return terminar({ resultado: n > 0 ? "revogado" : "registado", http: 200 });
  }

  // aprovado
  const chaves = await chavesDosProdutos(e, repo);
  if (chaves.size === 0) {
    const motivo = "produto não mapeado";
    await repo.marcarErro(e.plataforma, e.event_id, motivo);
    return terminar({ resultado: "produto_nao_mapeado", http: 200, detalhe: motivo });
  }

  // 1.º a referência assinada do link (compra feita de dentro da app), depois o email do checkout.
  let userId: string | null = null;
  let emailConta = e.email;
  let compraFeitaNaApp = false;
  const porReferencia = lerReferencia(e.referencia, deps.segredoReferencia);
  if (porReferencia) {
    const em = await repo.emailDoUtilizador(porReferencia);
    if (em) {
      userId = porReferencia;
      emailConta = em;
      compraFeitaNaApp = true;
    }
  }
  if (!userId) userId = await repo.utilizadorIdPorEmail(e.email);
  if (!userId) {
    userId = await repo.criarContaDeCompra({ email: e.email, nome: nomeParaConta(e), telefone: e.telefone });
  }
  let acessoNovo = false;
  for (const productKey of chaves) {
    const novo = await repo.concederAcesso({ userId, email: emailConta, productKey, plataforma: e.plataforma, pedido: e.pedido });
    acessoNovo ||= novo;
  }
  // Pedido já reembolsado/contestado: o acesso não reabre, por isso também não se envia email.
  let algumAtivo = false;
  for (const productKey of chaves) algumAtivo ||= await repo.temAcessoAtivo(emailConta, productKey);
  if (!algumAtivo) {
    await repo.marcarProcessado(e.plataforma, e.event_id);
    return terminar({ resultado: "registado", http: 200 });
  }
  // Order bump num pedido à parte (só chaves de bump) para quem já tem a app: a pessoa já recebeu o código
  // com a compra principal; um 2.º email só confundia. O bump aparece na app ao entrar.
  const soBumps = [...chaves].every((k) => CHAVES_BUMP.has(k));
  if (soBumps && (await repo.temAcessoAtivo(emailConta, CHAVE_PRINCIPAL))) {
    await repo.marcarProcessado(e.plataforma, e.event_id);
    return terminar({ resultado: "concedido", http: 200 });
  }
  // A pessoa já tem como entrar? O registo das boas-vindas manda; as contas anteriores a esse registo decidem-se pelo
  // uso. Ter outro acesso ativo não chega: o extra do mesmo carrinho pode ter entrado sem que o email tenha seguido.
  const boasVindas = await repo.lerBoasVindas(userId);
  const jaSabeEntrar = boasVindas ?? (compraFeitaNaApp || (await repo.contaEmUso(userId)));
  const compraAdicional = await repo.temOutroAcessoAtivo(userId, e.plataforma, e.pedido, [...chaves]);
  // Compra já anunciada, não repete o email: outro evento da mesma compra (ex.: PURCHASE_COMPLETE depois de
  // PURCHASE_APPROVED), ou nova tentativa de uma 1.ª compra cujo email seguiu e só falhou a marcação final.
  if (jaSabeEntrar && !acessoNovo && (!repetido || (boasVindas === true && !compraAdicional))) {
    await repo.marcarProcessado(e.plataforma, e.event_id);
    return terminar({ resultado: "concedido", http: 200, detalhe: "ja_anunciado" });
  }
  // Compra adicional (ex.: o Diário, a conta já tinha acesso por outro pedido): «produto adicionado», sem código novo.
  if (jaSabeEntrar && compraAdicional) {
    await deps.email.enviarProdutoAdicionado({ para: emailConta, nome: e.nome, produtos: [...chaves] });
    await repo.marcarProcessado(e.plataforma, e.event_id);
    return terminar({ resultado: "concedido", http: 200, detalhe: "produto_adicionado" });
  }
  await repo.registarBoasVindas(userId, false);
  const { codigo } = await repo.gerarCodigoAcesso(emailConta);
  const linkToken = await criarLinkAcessoOuNada(repo, userId, emailConta, deps.agora(), deps.log);
  await deps.email.enviarBoasVindas({ para: emailConta, nome: e.nome, codigo, linkToken });
  try {
    await repo.registarBoasVindas(userId, true);
  } catch (err) {
    // O email já seguiu: devolver erro aqui só faria a plataforma repetir o evento e mandar um 2.º email.
    deps.log(`boas-vindas enviadas mas não registadas: ${err instanceof Error ? err.message : "desconhecido"}`);
  }
  await repo.marcarProcessado(e.plataforma, e.event_id);
  return terminar({ resultado: "concedido", http: 200 });
}
