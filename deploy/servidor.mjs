// Servidor estático sem dependências para o dist/ (Node 22+).
// Serve a app (SPA) e o módulo /orcamentos (orcamentos.html) a partir do mesmo domínio.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath, pathToFileURL } from "node:url";

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

// O Safari do iPhone só toca vídeo se o servidor responder a pedidos Range (206).
const COM_RANGE = new Set([".mp4", ".webm"]);

/** Interpreta "bytes=a-b" (um só intervalo). Devolve null se não houver Range e "invalido" se não der para servir. */
export function lerRange(cabecalho, tamanho) {
  if (!cabecalho) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(cabecalho).trim());
  if (!m || (m[1] === "" && m[2] === "")) return "invalido";
  let inicio, fim;
  if (m[1] === "") {
    inicio = Math.max(0, tamanho - Number(m[2]));
    fim = tamanho - 1;
  } else {
    inicio = Number(m[1]);
    fim = m[2] === "" ? tamanho - 1 : Math.min(Number(m[2]), tamanho - 1);
  }
  if (inicio > fim || inicio >= tamanho) return "invalido";
  return { inicio, fim };
}

const COMPRIMIVEIS = new Set([".html", ".js", ".mjs", ".css", ".json", ".svg", ".webmanifest", ".txt", ".xml"]);
const LIMITE_COMPRESSAO = 1024;

const SEM_CACHE = /^(sw\.js|registerSW\.js|workbox-[^/]*\.js|manifest[^/]*\.webmanifest|orcamentos\.webmanifest)$/;

function cabecalhoCache(relativo, ext) {
  if (ext === ".html" || SEM_CACHE.test(relativo)) return "no-cache";
  if (relativo.startsWith("assets/")) return "public, max-age=31536000, immutable";
  return "public, max-age=3600";
}

async function ficheiroExiste(caminho) {
  try {
    return (await fs.promises.stat(caminho)).isFile();
  } catch {
    return false;
  }
}

const SEM_INDICE = /^\/orcamentos\/(upsell|downsell)\/?$/;

export function criarServidor(distDir) {
  const raiz = path.resolve(distDir);
  // Os ficheiros não mudam durante a vida do processo (cada deploy reinicia), por isso a cache é segura.
  const cacheBrutos = new Map();
  const cacheComprimidos = new Map();

  async function lerBruto(caminho) {
    let buf = cacheBrutos.get(caminho);
    if (!buf) {
      buf = await fs.promises.readFile(caminho);
      cacheBrutos.set(caminho, buf);
    }
    return buf;
  }

  async function comprimir(caminho, buf, codificacao) {
    const chave = `${caminho}|${codificacao}`;
    let comprimido = cacheComprimidos.get(chave);
    if (!comprimido) {
      comprimido =
        codificacao === "br"
          ? await new Promise((res, rej) =>
              zlib.brotliCompress(
                buf,
                { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } },
                (e, r) => (e ? rej(e) : res(r)),
              ),
            )
          : await new Promise((res, rej) => zlib.gzip(buf, { level: 9 }, (e, r) => (e ? rej(e) : res(r))));
      cacheComprimidos.set(chave, comprimido);
    }
    return comprimido;
  }

  // Devolve o caminho absoluto do ficheiro a servir, ou null (404).
  async function resolverFicheiro(pathname) {
    let decodificado;
    try {
      decodificado = decodeURIComponent(pathname);
    } catch {
      return null;
    }
    if (decodificado.includes("\0")) return null;

    const relativo = path.posix.normalize(decodificado).replace(/^\/+/, "");
    const absoluto = path.resolve(raiz, relativo);
    // Recusa path traversal: o caminho final tem de ficar dentro de dist/.
    if (absoluto !== raiz && !absoluto.startsWith(raiz + path.sep)) return null;

    const existe = relativo !== "" && (await ficheiroExiste(absoluto));
    const normalizado = "/" + relativo;
    const emOrcamentos = normalizado === "/orcamentos" || normalizado.startsWith("/orcamentos/");

    if (existe) return absoluto;
    // Página estática dos extras (sem a app nem a CashFlow).
    if (normalizado === "/orcamentos/extras" || normalizado === "/orcamentos/extras/") return path.join(raiz, "orcamentos-extras.html");
    if (emOrcamentos) return path.join(raiz, "orcamentos.html");
    // Ficheiro em falta (tem extensão): 404 verdadeiro, nunca index.html no lugar de um .js.
    if (path.posix.extname(relativo) !== "") return null;
    return path.join(raiz, "index.html");
  }

  const servidor = http.createServer(async (req, res) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") {
        res.writeHead(405, { Allow: "GET, HEAD", "X-Content-Type-Options": "nosniff" });
        res.end();
        return;
      }

      const { pathname } = new URL(req.url, "http://localhost");
      const caminho = await resolverFicheiro(pathname);
      if (!caminho || !(await ficheiroExiste(caminho))) {
        res.writeHead(404, {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-cache",
          "X-Content-Type-Options": "nosniff",
        });
        res.end(req.method === "HEAD" ? undefined : "Não encontrado");
        return;
      }

      const ext = path.extname(caminho).toLowerCase();
      const relativo = path.relative(raiz, caminho).split(path.sep).join("/");
      if (COM_RANGE.has(ext)) {
        const tamanho = (await fs.promises.stat(caminho)).size;
        const intervalo = lerRange(req.headers.range, tamanho);
        const base = {
          "Content-Type": TIPOS[ext],
          "Cache-Control": cabecalhoCache(relativo, ext),
          "Accept-Ranges": "bytes",
          "X-Content-Type-Options": "nosniff",
        };
        if (intervalo === "invalido") {
          res.writeHead(416, { ...base, "Content-Range": `bytes */${tamanho}` });
          res.end();
          return;
        }
        const { inicio, fim } = intervalo ?? { inicio: 0, fim: tamanho - 1 };
        res.writeHead(intervalo ? 206 : 200, {
          ...base,
          "Content-Length": fim - inicio + 1,
          ...(intervalo ? { "Content-Range": `bytes ${inicio}-${fim}/${tamanho}` } : {}),
        });
        if (req.method === "HEAD" || tamanho === 0) {
          res.end();
          return;
        }
        fs.createReadStream(caminho, { start: inicio, end: fim }).pipe(res);
        return;
      }

      let corpo = await lerBruto(caminho);

      const cabecalhos = {
        "Content-Type": TIPOS[ext] ?? "application/octet-stream",
        "Cache-Control": cabecalhoCache(relativo, ext),
        "X-Content-Type-Options": "nosniff",
        Vary: "Accept-Encoding",
      };
      // Páginas do funil depois da compra (/upsell e /downsell): fora dos motores de busca.
      if (SEM_INDICE.test(pathname)) cabecalhos["X-Robots-Tag"] = "noindex, nofollow";

      if (COMPRIMIVEIS.has(ext) && corpo.length > LIMITE_COMPRESSAO) {
        const aceita = String(req.headers["accept-encoding"] ?? "");
        const codificacao = /\bbr\b/.test(aceita) ? "br" : /\bgzip\b/.test(aceita) ? "gzip" : null;
        if (codificacao) {
          corpo = await comprimir(caminho, corpo, codificacao);
          cabecalhos["Content-Encoding"] = codificacao;
        }
      }

      cabecalhos["Content-Length"] = corpo.length;
      res.writeHead(200, cabecalhos);
      res.end(req.method === "HEAD" ? undefined : corpo);
    } catch (erro) {
      console.error("Erro ao servir pedido:", req.url, erro);
      if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Erro interno");
    }
  });

  return servidor;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const aqui = path.dirname(fileURLToPath(import.meta.url));
  const distDir = path.resolve(aqui, "..", "dist");
  const porta = Number(process.env.PORT) || 3000;
  const servidor = criarServidor(distDir);

  servidor.listen(porta, "0.0.0.0", () => {
    console.log(`Obra Certa: a servir ${distDir} em http://0.0.0.0:${porta}`);
  });

  process.on("SIGTERM", () => {
    servidor.close(() => process.exit(0));
  });
}
