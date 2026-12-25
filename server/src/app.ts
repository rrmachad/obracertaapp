import type { IncomingMessage, ServerResponse } from "node:http";
import { entrarComLink, pedirCodigo, pedirLink, type DepsAcesso } from "./acesso.js";
import { processarEvento, type DepsNucleo } from "./compras/nucleo.js";
import { criarReferencia } from "./compras/referencia.js";
import * as hotmart from "./compras/adaptadores/hotmart.js";
import * as generico from "./compras/adaptadores/generico.js";
import { interpretarVoz, LIMITE_AUDIO, type DepsVoz } from "./voz.js";

export const LIMITE_CORPO = 256 * 1024;

export interface DepsApp {
  acesso: DepsAcesso;
  nucleo: Omit<DepsNucleo, "confirmar">;
  hottok: string;
  hotmartApi: hotmart.HotmartApi;
  /** Ausente = rota genérica desativada (404). */
  genericoSegredo?: string;
  /** Ausente = voz desativada (404): faltam ELEVENLABS_API_KEY ou APIMART_API_KEY. */
  voz?: DepsVoz;
  /** Referência assinada da conta para os links de compra dentro da app. Ausente = 404. */
  referencia?: { utilizadorDoToken: (token: string) => Promise<string | null>; segredo: string };
  /** Oferta do Diário dentro da app (chave DIARIO_OFERTA). Ausente = desligada. */
  ofertaDiario?: boolean;
  agora: () => number;
  log: (linha: string) => void;
}

class ErroHttp extends Error {
  constructor(
    readonly status: number,
    readonly codigo: string,
  ) {
    super(codigo);
  }
}

async function lerBytes(req: IncomingMessage, limite: number): Promise<Buffer> {
  const declarado = Number(req.headers["content-length"]);
  if (Number.isFinite(declarado) && declarado > limite) throw new ErroHttp(413, "corpo_demasiado_grande");
  const partes: Buffer[] = [];
  let total = 0;
  for await (const p of req) {
    const b = p as Buffer;
    total += b.length;
    if (total > limite) throw new ErroHttp(413, "corpo_demasiado_grande");
    partes.push(b);
  }
  return Buffer.concat(partes);
}

async function lerCorpo(req: IncomingMessage): Promise<string> {
  return (await lerBytes(req, LIMITE_CORPO)).toString("utf8");
}

function parseJson(bruto: string): unknown {
  try {
    return JSON.parse(bruto);
  } catch {
    throw new ErroHttp(400, "json_invalido");
  }
}

function responder(res: ServerResponse, status: number, corpo: unknown) {
  const txt = JSON.stringify(corpo);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(txt),
    "Cache-Control": "no-store",
  });
  res.end(txt);
}

/** O Traefik acrescenta o IP real no fim de X-Forwarded-For; usa-se a última entrada (a primeira é forjável). */
export function ipDoPedido(req: IncomingMessage): string {
  const xff = req.headers["x-forwarded-for"];
  const v = Array.isArray(xff) ? xff.join(",") : xff;
  if (v) {
    const ultimo = v.split(",").map((s) => s.trim()).filter(Boolean).pop();
    if (ultimo) return ultimo;
  }
  return req.socket.remoteAddress ?? "desconhecido";
}

const ROTAS: Record<string, string> = {
  "/api/orcamentos/compra/hotmart": "POST",
  "/api/orcamentos/compra/generico": "POST",
  "/api/orcamentos/acesso/codigo": "POST",
  "/api/orcamentos/acesso/enviar-link": "POST",
  "/api/orcamentos/acesso/link": "POST",
  "/api/orcamentos/saude": "GET",
  "/api/orcamentos/voz/interpretar": "POST",
  "/api/orcamentos/compra/referencia": "GET",
};

export function criarManipulador(deps: DepsApp) {
  return async function manipular(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const caminho = (req.url ?? "").split("?")[0] ?? "";
    try {
      const metodo = ROTAS[caminho];
      if (
        !metodo ||
        (caminho.endsWith("/generico") && !deps.genericoSegredo) ||
        (caminho.endsWith("/voz/interpretar") && !deps.voz) ||
        (caminho.endsWith("/compra/referencia") && !deps.referencia)
      ) {
        return responder(res, 404, { ok: false, erro: "nao_encontrado" });
      }
      if (req.method !== metodo) {
        res.setHeader("Allow", metodo);
        return responder(res, 405, { ok: false, erro: "metodo_nao_permitido" });
      }
      if (caminho.endsWith("/saude")) return responder(res, 200, { ok: true, voz: Boolean(deps.voz), diario: Boolean(deps.ofertaDiario) });

      if (caminho.endsWith("/voz/interpretar") && deps.voz) {
        const audio = await lerBytes(req, LIMITE_AUDIO);
        const tipo = (header(req, "content-type") ?? "").split(";")[0]!.trim().toLowerCase();
        const r = await interpretarVoz(header(req, "authorization"), audio, tipo, deps.voz);
        return responder(res, r.status, r.corpo);
      }

      if (caminho.endsWith("/compra/referencia") && deps.referencia) {
        const token = (header(req, "authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
        if (!token) return responder(res, 401, { ok: false, erro: "sem_sessao" });
        const uid = await deps.referencia.utilizadorDoToken(token);
        if (!uid) return responder(res, 401, { ok: false, erro: "sem_sessao" });
        res.setHeader("Cache-Control", "no-store");
        return responder(res, 200, { ok: true, referencia: criarReferencia(uid, deps.referencia.segredo) });
      }

      const bruto = await lerCorpo(req);

      if (caminho.endsWith("/acesso/link")) {
        const r = await entrarComLink(parseJson(bruto), ipDoPedido(req), deps.acesso);
        return responder(res, r.status, r.corpo);
      }

      if (caminho.endsWith("/acesso/codigo") || caminho.endsWith("/acesso/enviar-link")) {
        const pedir = caminho.endsWith("/acesso/codigo") ? pedirCodigo : pedirLink;
        const r = pedir(parseJson(bruto), ipDoPedido(req), deps.acesso);
        responder(res, r.status, r.corpo);
        if (r.depois) await r.depois;
        return;
      }

      if (caminho.endsWith("/hotmart")) {
        const corpo = parseJson(bruto);
        if (!hotmart.verificarHottok(req.headers, corpo, deps.hottok)) {
          deps.log("webhook hotmart rejeitado: hottok inválido");
          return responder(res, 401, { ok: false, erro: "nao_autorizado" });
        }
        const evento = hotmart.interpretar(corpo);
        if (!evento) {
          const nome = (corpo as { event?: unknown } | null)?.event;
          deps.log(`webhook hotmart ignorado: evento ${typeof nome === "string" ? nome.slice(0, 40) : "?"}`);
          return responder(res, 200, { ok: true, ignorado: true });
        }
        const r = await processarEvento(evento, {
          ...deps.nucleo,
          confirmar: (e) => hotmart.confirmar(e, deps.hotmartApi),
        });
        return responder(res, r.http, { ok: r.http < 300, resultado: r.resultado });
      }

      // genérico
      const assin = generico.verificarAssinatura(
        header(req, "x-assinatura"),
        bruto,
        deps.genericoSegredo as string,
        deps.agora(),
      );
      if (!assin.ok) {
        deps.log(`webhook generico rejeitado: ${assin.motivo}`);
        return responder(res, 401, { ok: false, erro: "nao_autorizado" });
      }
      const { evento, erro } = generico.interpretar(parseJson(bruto));
      if (!evento) return responder(res, 400, { ok: false, erro: erro ?? "evento_invalido" });
      const r = await processarEvento(evento, deps.nucleo);
      return responder(res, r.http, { ok: r.http < 300, resultado: r.resultado });
    } catch (err) {
      if (err instanceof ErroHttp) return responder(res, err.status, { ok: false, erro: err.codigo });
      deps.log(`erro inesperado: ${err instanceof Error ? err.message : "desconhecido"}`);
      if (!res.headersSent) responder(res, 500, { ok: false, erro: "erro_interno" });
    }
  };
}

function header(req: IncomingMessage, nome: string): string | undefined {
  const v = req.headers[nome];
  return Array.isArray(v) ? v[0] : v;
}
