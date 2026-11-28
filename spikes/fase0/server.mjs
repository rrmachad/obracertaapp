import http from "node:http";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tokenValido, criarLimitador } from "./seguranca.mjs";
import { FORNECEDORES } from "./stt/index.mjs";
import { extrair } from "./extrair.mjs";
import { FRASES } from "./frases.mjs";
import { extDeMime } from "./stt/util.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PUBLICO = path.join(AQUI, "public");
const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || "/data";
const MAX_AUDIO = 2 * 1024 * 1024;
const TIMEOUT_STT_MS = 20_000;
const limitador = criarLimitador(60, 60_000);

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function json(res, status, obj) {
  const corpo = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(corpo);
}

function lerCorpo(req, max) {
  return new Promise((resolve, reject) => {
    const partes = [];
    let total = 0;
    let excedeu = false;
    req.on("data", (c) => {
      total += c.length;
      if (excedeu) return; // continua a ler (e a descartar) para o cliente receber o 413
      if (total > max) {
        excedeu = true;
        partes.length = 0;
        return;
      }
      partes.push(c);
    });
    req.on("end", () => {
      if (excedeu) {
        const e = new Error("corpo demasiado grande");
        e.status = 413;
        reject(e);
      } else resolve(Buffer.concat(partes));
    });
    req.on("error", reject);
  });
}

const limpar = (s, def) => String(s ?? def).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 20) || def;

async function guardar(nomeBase, ext, dados) {
  try {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(path.join(DATA_DIR, `${nomeBase}.${ext}`), dados);
    return true;
  } catch (e) {
    console.error("erro ao guardar", e.message);
    return false;
  }
}

async function correrFornecedor(f, buffer, mime) {
  const r = { nome: f.nome, ok: false, transcricao: "", ms_stt: 0, itens: [], ms_extracao: 0 };
  if (!f.ativo()) return { ...r, erro: "sem chave" };
  const t0 = performance.now();
  try {
    const { texto } = await f.transcrever(buffer, mime, { signal: AbortSignal.timeout(TIMEOUT_STT_MS) });
    r.ms_stt = Math.round(performance.now() - t0);
    r.transcricao = texto;
    r.ok = true;
  } catch (e) {
    r.ms_stt = Math.round(performance.now() - t0);
    r.erro = e?.name === "TimeoutError" || e?.name === "AbortError" ? "timeout (20 s)" : String(e?.message ?? e).slice(0, 300);
    return r;
  }
  if (!r.transcricao) {
    r.erro_extracao = "transcrição vazia";
    return r;
  }
  const t1 = performance.now();
  const ex = await extrair(r.transcricao);
  r.ms_extracao = Math.round(performance.now() - t1);
  if (ex.ok) {
    r.itens = ex.itens;
    r.nao_entendido = ex.nao_entendido;
  } else {
    r.erro_extracao = ex.erro;
  }
  return r;
}

async function interpretar(req, res, url) {
  const mime = (req.headers["content-type"] || "application/octet-stream").slice(0, 100);
  let buffer;
  try {
    buffer = await lerCorpo(req, MAX_AUDIO);
  } catch (e) {
    return json(res, e.status || 400, { erro: e.message });
  }
  if (buffer.length < 100) return json(res, 400, { erro: "áudio vazio ou demasiado pequeno" });
  const frase = limpar(url.searchParams.get("frase"), "livre");
  const falante = limpar(url.searchParams.get("falante"), "pt");
  const ua = String(url.searchParams.get("ua") || req.headers["user-agent"] || "").slice(0, 400);
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const id = `${ts}_${frase}_${falante}`;

  const provedores = await Promise.all(FORNECEDORES.map((f) => correrFornecedor(f, buffer, mime)));
  const resultado = { id, mime, bytes: buffer.length, frase, falante, ua, provedores };
  await guardar(id, extDeMime(mime), buffer);
  await guardar(id, "json", JSON.stringify(resultado, null, 2));
  json(res, 200, resultado);
}

async function texto(req, res) {
  let corpo;
  try {
    corpo = JSON.parse((await lerCorpo(req, 20_000)).toString("utf8"));
  } catch (e) {
    return json(res, e.status || 400, { erro: "JSON inválido" });
  }
  const t = String(corpo?.texto ?? "").trim().slice(0, 1000);
  if (!t) return json(res, 400, { erro: "texto vazio" });
  const t0 = performance.now();
  const ex = await extrair(t);
  json(res, 200, { texto: t, ms_extracao: Math.round(performance.now() - t0), ...ex });
}

// Volta a passar todos os áudios guardados pelos fornecedores atuais (para comparar depois de
// mudar configurações). Não grava nada; devolve { id, frase, falante, provedores }[].
async function reprocessar(res) {
  let ficheiros = [];
  try {
    ficheiros = (await readdir(DATA_DIR)).filter((f) => !f.endsWith(".json")).sort();
  } catch {
    /* pasta ainda não existe */
  }
  const lista = [];
  for (const f of ficheiros) {
    const id = f.replace(/\.[^.]+$/, "");
    let meta = {};
    try { meta = JSON.parse(await readFile(path.join(DATA_DIR, `${id}.json`), "utf8")); } catch { continue; }
    const buffer = await readFile(path.join(DATA_DIR, f));
    const provedores = await Promise.all(FORNECEDORES.map((p) => correrFornecedor(p, buffer, meta.mime)));
    lista.push({ id, frase: meta.frase, falante: meta.falante, mime: meta.mime, provedores });
  }
  json(res, 200, lista);
}

async function resultados(res) {
  let ficheiros = [];
  try {
    ficheiros = (await readdir(DATA_DIR)).filter((f) => f.endsWith(".json")).sort();
  } catch {
    /* pasta ainda não existe */
  }
  const lista = [];
  for (const f of ficheiros) {
    try {
      lista.push(JSON.parse(await readFile(path.join(DATA_DIR, f), "utf8")));
    } catch {
      /* ignora ficheiros corrompidos */
    }
  }
  json(res, 200, lista);
}

async function estatico(req, res, pathname) {
  const rel = pathname === "/" ? "index.html" : decodeURIComponent(pathname).replace(/^\/+/, "");
  const alvo = path.resolve(PUBLICO, rel);
  if (alvo !== PUBLICO && !alvo.startsWith(PUBLICO + path.sep)) return json(res, 403, { erro: "proibido" });
  try {
    const dados = await readFile(alvo);
    res.writeHead(200, {
      "Content-Type": TIPOS[path.extname(alvo)] || "application/octet-stream",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(dados);
  } catch {
    json(res, 404, { erro: "não encontrado" });
  }
}

const servidor = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const p = url.pathname;
    if (p.startsWith("/api/")) {
      const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "?").split(",")[0].trim();
      if (!limitador(ip)) return json(res, 429, { erro: "demasiados pedidos" });
      if (!tokenValido(url.searchParams.get("token"), process.env.TESTE_TOKEN)) return json(res, 401, { erro: "token inválido" });
      if (p === "/api/frases" && req.method === "GET") return json(res, 200, FRASES.map(({ id, texto, esperado }) => ({ id, texto, esperado })));
      if (p === "/api/reprocessar" && req.method === "POST") return await reprocessar(res);
      if (p === "/api/interpretar" && req.method === "POST") return await interpretar(req, res, url);
      if (p === "/api/texto" && req.method === "POST") return await texto(req, res);
      if (p === "/api/resultados" && req.method === "GET") return await resultados(res);
      return json(res, 404, { erro: "não encontrado" });
    }
    if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { erro: "método não permitido" });
    return await estatico(req, res, p);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { erro: "erro interno" });
    else res.end();
  }
});

servidor.listen(PORT, () => {
  const ativos = FORNECEDORES.filter((f) => f.ativo()).map((f) => f.nome);
  console.log(`Spike fase 0 a ouvir na porta ${PORT}. Fornecedores ativos: ${ativos.join(", ") || "nenhum"}. DATA_DIR=${DATA_DIR}`);
});

for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => servidor.close(() => process.exit(0)));
