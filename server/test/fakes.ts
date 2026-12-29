import type { CodigoAcesso, EnviadorEmail, EstadoAcesso, LinkGuardado, Repositorio, SessaoCriada } from "../src/compras/nucleo.js";
import type { EventoCompra } from "../src/compras/tipos.js";

export interface Utilizador {
  id: string;
  email: string;
  escopo?: string;
  nome?: string;
  perfil: boolean;
  subscricao: { plano: string; trial: string | null };
}
export interface Acesso {
  userId: string;
  email: string;
  productKey: string;
  plataforma: string;
  pedido: string;
  status: string;
  revokedAt?: string;
}

export class RepoMemoria implements Repositorio {
  eventos = new Map<string, { processado: boolean; erro?: string }>();
  produtos = new Map<string, string>();
  utilizadores: Utilizador[] = [];
  acessos: Acesso[] = [];
  codigos = 0;
  falharEm?: keyof Repositorio;

  private chave(p: string, id: string) {
    return `${p}:${id}`;
  }
  private teste(m: keyof Repositorio) {
    if (this.falharEm === m) throw new Error(`falha simulada em ${m}`);
  }

  mapear(plataforma: string, idExterno: string, chave = "orcamento_voz") {
    this.produtos.set(this.chave(plataforma, idExterno), chave);
  }
  adicionarUtilizadorExistente(email: string) {
    const u: Utilizador = {
      id: `u${this.utilizadores.length + 1}`,
      email,
      perfil: true,
      subscricao: { plano: "gold", trial: "2026-12-01T00:00:00Z" },
    };
    this.utilizadores.push(u);
    return u;
  }

  async registarEvento(e: EventoCompra) {
    this.teste("registarEvento");
    const k = this.chave(e.plataforma, e.event_id);
    const ex = this.eventos.get(k);
    if (ex) return { jaExistia: true, processado: ex.processado };
    this.eventos.set(k, { processado: false });
    return { jaExistia: false, processado: false };
  }
  async marcarProcessado(p: string, id: string) {
    this.teste("marcarProcessado");
    this.eventos.set(this.chave(p, id), { processado: true });
  }
  async marcarErro(p: string, id: string, erro: string) {
    const ev = this.eventos.get(this.chave(p, id)) ?? { processado: false };
    this.eventos.set(this.chave(p, id), { ...ev, erro });
  }
  async chaveDoProduto(p: string, id: string) {
    this.teste("chaveDoProduto");
    return this.produtos.get(this.chave(p, id)) ?? null;
  }
  async utilizadorIdPorEmail(email: string) {
    return this.utilizadores.find((u) => u.email === email)?.id ?? null;
  }
  async emailDoUtilizador(userId: string) {
    return this.utilizadores.find((u) => u.id === userId)?.email ?? null;
  }
  async temOutroAcessoAtivo(userId: string, plataforma: string, pedido: string, chaves: string[]) {
    return this.acessos.some(
      (a) =>
        a.userId === userId &&
        a.status === "active" &&
        !(a.plataforma === plataforma && a.pedido === pedido && chaves.includes(a.productKey)),
    );
  }
  async criarContaDeCompra(d: { email: string; nome: string; telefone?: string }) {
    this.teste("criarContaDeCompra");
    // Igual à base real: o email é único; se dois eventos criarem a conta ao mesmo tempo, o 2.º recebe a existente.
    const ja = this.utilizadores.find((x) => x.email === d.email);
    if (ja) return ja.id;
    const u: Utilizador = {
      id: `u${this.utilizadores.length + 1}`,
      email: d.email,
      escopo: "orcamentos",
      nome: d.nome,
      perfil: true,
      subscricao: { plano: "free", trial: null },
    };
    this.utilizadores.push(u);
    return u.id;
  }
  async concederAcesso(d: { userId: string; email: string; productKey: string; plataforma: string; pedido: string }) {
    const ex = this.acessos.find(
      (a) => a.plataforma === d.plataforma && a.pedido === d.pedido && a.productKey === d.productKey,
    );
    // Igual à base real: um pedido já registado nunca é reativado (um reembolso é definitivo).
    if (!ex) this.acessos.push({ ...d, status: "active" });
    return !ex;
  }
  async revogarAcessos(plataforma: string, pedido: string, estado: EstadoAcesso, chaves?: string[]) {
    let n = 0;
    for (const a of this.acessos) {
      if (chaves && !chaves.includes(a.productKey)) continue;
      if (a.plataforma === plataforma && a.pedido === pedido && a.status === "active") {
        a.status = estado;
        a.revokedAt = "agora";
        n++;
      }
    }
    return n;
  }
  async temAcessoAtivo(email: string, productKey: string) {
    return this.acessos.some((a) => a.email === email && a.productKey === productKey && a.status === "active");
  }
  /** Contas que já entraram na app (last_sign_in_at na base real). */
  entraram = new Set<string>();
  boasVindas = new Map<string, boolean>();
  async contaEmUso(userId: string) {
    return this.entraram.has(userId) || [...this.links.values()].some((l) => l.userId === userId);
  }
  async lerBoasVindas(userId: string) {
    return this.boasVindas.get(userId) ?? null;
  }
  async registarBoasVindas(userId: string, enviadas: boolean) {
    this.teste("registarBoasVindas");
    this.boasVindas.set(userId, enviadas);
  }
  async gerarCodigoAcesso(_email: string): Promise<CodigoAcesso> {
    this.teste("gerarCodigoAcesso");
    this.codigos++;
    return { codigo: String(100000 + this.codigos) };
  }
  links = new Map<string, LinkGuardado & { usadoEm?: Date }>();
  sessoes: string[] = [];
  async guardarLinkAcesso(d: { userId: string; email: string; tokenHash: string; expiraEm: Date; limiteEm: Date }) {
    this.teste("guardarLinkAcesso");
    this.links.set(d.tokenHash, { userId: d.userId, email: d.email, expiraEm: d.expiraEm, limiteEm: d.limiteEm });
  }
  async lerLinkAcesso(tokenHash: string) {
    this.teste("lerLinkAcesso");
    const l = this.links.get(tokenHash);
    return l ? { userId: l.userId, email: l.email, expiraEm: l.expiraEm, limiteEm: l.limiteEm } : null;
  }
  async renovarLinkAcesso(tokenHash: string, expiraEm: Date, usadoEm: Date) {
    const l = this.links.get(tokenHash);
    if (l) Object.assign(l, { expiraEm, usadoEm });
  }
  async criarSessao(email: string): Promise<SessaoCriada> {
    this.teste("criarSessao");
    this.sessoes.push(email);
    return { access_token: `at-${email}`, refresh_token: `rt-${email}` };
  }
}

export class EmailMemoria implements EnviadorEmail {
  boasVindas: { para: string; nome?: string; codigo: string; linkToken?: string }[] = [];
  codigos: { para: string; codigo: string; linkToken?: string }[] = [];
  linksEnviados: { para: string; linkToken: string }[] = [];
  adicionados: { para: string; nome?: string; produtos: string[] }[] = [];
  /** Quantos envios seguintes falham (o Resend em baixo). */
  falhas = 0;
  private envio() {
    if (this.falhas > 0) {
      this.falhas--;
      throw new Error("Resend falhou (500)");
    }
  }
  async enviarLink(d: { para: string; linkToken: string }) {
    this.linksEnviados.push(d);
  }
  async enviarBoasVindas(d: { para: string; nome?: string; codigo: string; linkToken?: string }) {
    this.envio();
    this.boasVindas.push(d);
  }
  async enviarCodigo(d: { para: string; codigo: string; linkToken?: string }) {
    this.codigos.push(d);
  }
  async enviarProdutoAdicionado(d: { para: string; nome?: string; produtos: string[] }) {
    this.envio();
    this.adicionados.push(d);
  }
}

export function evento(sobrepor: Partial<EventoCompra> = {}): EventoCompra {
  return {
    plataforma: "hotmart",
    event_id: "ev-1",
    pedido: "HP0001",
    tipo: "aprovado",
    email: "cliente@exemplo.pt",
    nome: "Ana Silva",
    produtos: [{ id: "123" }],
    data: "2026-11-30T10:00:00.000Z",
    ...sobrepor,
  };
}
