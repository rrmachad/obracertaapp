import { mascararEmail } from "../seguranca.js";
import { lerReferencia } from "./referencia.js";
import type { EventoCompra } from "./tipos.js";

export type EstadoAcesso = "refunded" | "chargeback" | "cancelled";

export interface CodigoAcesso {
  codigo: string;
  link: string;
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
  concederAcesso(dados: {
    userId: string;
    email: string;
    productKey: string;
    plataforma: string;
    pedido: string;
  }): Promise<void>;
  /** Marca como revogados todos os acessos de um pedido; devolve quantos mudaram. */
  revogarAcessos(plataforma: string, pedido: string, estado: EstadoAcesso): Promise<number>;
  temAcessoAtivo(email: string, productKey: string): Promise<boolean>;
  /** A conta já tem algum acesso ativo vindo de OUTRO pedido? (= isto é uma compra adicional) */
  temOutroAcessoAtivo(userId: string, plataforma: string, pedido: string): Promise<boolean>;
  gerarCodigoAcesso(email: string): Promise<CodigoAcesso>;
}

export interface EnviadorEmail {
  enviarBoasVindas(d: { para: string; nome?: string; codigo: string; link: string }): Promise<void>;
  enviarCodigo(d: { para: string; codigo: string; link: string }): Promise<void>;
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

    if (e.tipo === "reembolsado" || e.tipo === "chargeback" || e.tipo === "cancelado") {
      const estado: EstadoAcesso =
        e.tipo === "reembolsado" ? "refunded" : e.tipo === "chargeback" ? "chargeback" : "cancelled";
      const n = await repo.revogarAcessos(e.plataforma, e.pedido, estado);
      await repo.marcarProcessado(e.plataforma, e.event_id);
      return terminar({ resultado: n > 0 ? "revogado" : "registado", http: 200 });
    }

    // aprovado
    const chaves = new Set<string>();
    for (const p of e.produtos) {
      const k = await repo.chaveDoProduto(e.plataforma, p.id);
      if (k) chaves.add(k);
    }
    if (chaves.size === 0) {
      const motivo = "produto não mapeado";
      await repo.marcarErro(e.plataforma, e.event_id, motivo);
      return terminar({ resultado: "produto_nao_mapeado", http: 200, detalhe: motivo });
    }

    // 1.º a referência assinada do link (compra feita de dentro da app), depois o email do checkout.
    let userId: string | null = null;
    let emailConta = e.email;
    const porReferencia = lerReferencia(e.referencia, deps.segredoReferencia);
    if (porReferencia) {
      const em = await repo.emailDoUtilizador(porReferencia);
      if (em) {
        userId = porReferencia;
        emailConta = em;
      }
    }
    if (!userId) userId = await repo.utilizadorIdPorEmail(e.email);
    if (!userId) {
      userId = await repo.criarContaDeCompra({ email: e.email, nome: nomeParaConta(e), telefone: e.telefone });
    }
    for (const productKey of chaves) {
      await repo.concederAcesso({ userId, email: emailConta, productKey, plataforma: e.plataforma, pedido: e.pedido });
    }
    // Pedido já reembolsado/contestado: o acesso não reabre, por isso também não se envia email.
    let algumAtivo = false;
    for (const productKey of chaves) algumAtivo ||= await repo.temAcessoAtivo(emailConta, productKey);
    if (!algumAtivo) {
      await repo.marcarProcessado(e.plataforma, e.event_id);
      return terminar({ resultado: "registado", http: 200 });
    }
    // Compra adicional (a conta já tinha acesso por outro pedido): «produto adicionado», sem código novo.
    // Decide-se pelos acessos e não por «conta acabada de criar», para uma nova tentativa da 1.ª compra
    // (ex.: o email falhou depois de criar a conta) continuar a mandar o código.
    if (await repo.temOutroAcessoAtivo(userId, e.plataforma, e.pedido)) {
      await deps.email.enviarProdutoAdicionado({ para: emailConta, nome: e.nome, produtos: [...chaves] });
      await repo.marcarProcessado(e.plataforma, e.event_id);
      return terminar({ resultado: "concedido", http: 200, detalhe: "produto_adicionado" });
    }
    const { codigo, link } = await repo.gerarCodigoAcesso(emailConta);
    await deps.email.enviarBoasVindas({ para: emailConta, nome: e.nome, codigo, link });
    await repo.marcarProcessado(e.plataforma, e.event_id);
    return terminar({ resultado: "concedido", http: 200 });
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
