import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { criarServidor } from "./servidor.mjs";

const INDEX = "<!doctype html><title>app</title>" + "x".repeat(2000);
const ORC = "<!doctype html><title>orcamentos</title>" + "y".repeat(2000);
const JS = "console.log('a');" + "// ".repeat(1000);

let tmp;
let servidor;
let porta;

// http.request em vez de fetch: o fetch normaliza "/../" e "%2e%2e" antes de enviar.
function pedir(caminho, { method = "GET", headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: "127.0.0.1", port: porta, path: caminho, method, headers }, (res) => {
      const partes = [];
      res.on("data", (c) => partes.push(c));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, corpo: Buffer.concat(partes) }));
    });
    req.on("error", reject);
    req.end();
  });
}

before(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "obra-certa-dist-"));
  const dist = path.join(tmp, "dist");
  fs.mkdirSync(path.join(dist, "assets"), { recursive: true });
  fs.writeFileSync(path.join(dist, "index.html"), INDEX);
  fs.writeFileSync(path.join(dist, "orcamentos.html"), ORC);
  fs.writeFileSync(path.join(dist, "orcamentos-extras.html"), "<p>extras</p>");
  fs.writeFileSync(path.join(dist, "assets", "a.js"), JS);
  fs.writeFileSync(path.join(dist, "sw.js"), "// sw");
  fs.mkdirSync(path.join(dist, "video"), { recursive: true });
  fs.writeFileSync(path.join(dist, "video", "vsl.mp4"), Buffer.from(Array.from({ length: 100 }, (_, i) => i)));
  fs.writeFileSync(path.join(dist, "orcamentos.webmanifest"), "{}");
  fs.writeFileSync(path.join(tmp, "segredo.txt"), "segredo");
  servidor = criarServidor(dist);
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  porta = servidor.address().port;
});

after(async () => {
  await new Promise((r) => servidor.close(r));
  fs.rmSync(tmp, { recursive: true, force: true });
});

test("/ e rotas da app devolvem index.html", async () => {
  for (const p of ["/", "/dashboard", "/obra/123/estoque"]) {
    const r = await pedir(p);
    assert.equal(r.status, 200, p);
    assert.equal(r.corpo.toString(), INDEX, p);
    assert.match(r.headers["content-type"], /text\/html/);
    assert.equal(r.headers["cache-control"], "no-cache");
  }
});

test("/orcamentos/upsell e /downsell levam noindex; o resto não", async () => {
  for (const p of ["/orcamentos/upsell", "/orcamentos/downsell", "/orcamentos/upsell/?x=1"]) {
    const r = await pedir(p);
    assert.equal(r.status, 200, p);
    assert.equal(r.headers["x-robots-tag"], "noindex, nofollow", p);
  }
  for (const p of ["/orcamentos", "/orcamentos/conhecer", "/orcamentos/upsell-x"]) {
    const r = await pedir(p);
    assert.equal(r.headers["x-robots-tag"], undefined, p);
  }
});

test("/orcamentos e sub-caminhos devolvem orcamentos.html", async () => {
  for (const p of ["/orcamentos", "/orcamentos/", "/orcamentos/entrar", "/orcamentos/a/b?x=1"]) {
    const r = await pedir(p);
    assert.equal(r.status, 200, p);
    assert.equal(r.corpo.toString(), ORC, p);
  }
});

test("/orcamentos/extras é a página estática dos extras (sem a app)", async () => {
  for (const p of ["/orcamentos/extras", "/orcamentos/extras/", "/orcamentos/extras?x=1"]) {
    const r = await pedir(p);
    assert.equal(r.status, 200, p);
    assert.equal(r.corpo.toString(), "<p>extras</p>", p);
  }
  assert.equal((await pedir("/orcamentos/extrasX")).corpo.toString(), ORC);
});

test("/orcamentosX não é o módulo", async () => {
  const r = await pedir("/orcamentosX");
  assert.equal(r.corpo.toString(), INDEX);
});

test("asset existente: js com cache imutável", async () => {
  const r = await pedir("/assets/a.js");
  assert.equal(r.status, 200);
  assert.match(r.headers["content-type"], /text\/javascript/);
  assert.equal(r.headers["cache-control"], "public, max-age=31536000, immutable");
  assert.equal(r.headers["x-content-type-options"], "nosniff");
  assert.equal(r.corpo.toString(), JS);
});

test("asset em falta dá 404 (não index.html)", async () => {
  const r = await pedir("/assets/nao.js");
  assert.equal(r.status, 404);
  assert.doesNotMatch(r.corpo.toString(), /<title>/);
});

test("path traversal nunca sai de dist", async () => {
  for (const p of ["/../segredo.txt", "/%2e%2e/segredo.txt", "/%2e%2e%2fsegredo.txt", "/assets/../../segredo.txt", "/..%5csegredo.txt", "/%00"]) {
    const r = await pedir(p);
    assert.ok([200, 400, 404].includes(r.status), `${p} -> ${r.status}`);
    assert.doesNotMatch(r.corpo.toString(), /segredo/, p);
    if (r.status === 200) assert.equal(r.corpo.toString(), INDEX, p);
  }
});

test("métodos que não são GET/HEAD dão 405", async () => {
  for (const method of ["POST", "PUT", "DELETE"]) {
    const r = await pedir("/", { method });
    assert.equal(r.status, 405, method);
  }
});

test("HEAD devolve cabeçalhos sem corpo", async () => {
  const r = await pedir("/", { method: "HEAD" });
  assert.equal(r.status, 200);
  assert.equal(r.corpo.length, 0);
});

test("gzip e br descomprimem para o original", async () => {
  const gz = await pedir("/assets/a.js", { headers: { "accept-encoding": "gzip" } });
  assert.equal(gz.headers["content-encoding"], "gzip");
  assert.equal(gz.headers.vary, "Accept-Encoding");
  assert.equal(Number(gz.headers["content-length"]), gz.corpo.length);
  assert.equal(zlib.gunzipSync(gz.corpo).toString(), JS);

  const br = await pedir("/assets/a.js", { headers: { "accept-encoding": "gzip, deflate, br" } });
  assert.equal(br.headers["content-encoding"], "br");
  assert.equal(zlib.brotliDecompressSync(br.corpo).toString(), JS);

  // segunda vez vem da cache e continua correto
  const br2 = await pedir("/assets/a.js", { headers: { "accept-encoding": "br" } });
  assert.equal(zlib.brotliDecompressSync(br2.corpo).toString(), JS);

  const sem = await pedir("/assets/a.js");
  assert.equal(sem.headers["content-encoding"], undefined);
});

test("ficheiros pequenos não são comprimidos", async () => {
  const r = await pedir("/sw.js", { headers: { "accept-encoding": "br" } });
  assert.equal(r.headers["content-encoding"], undefined);
});

test("sw.js e manifests do módulo sem cache", async () => {
  assert.equal((await pedir("/sw.js")).headers["cache-control"], "no-cache");
  const m = await pedir("/orcamentos.webmanifest");
  assert.equal(m.headers["cache-control"], "no-cache");
  assert.match(m.headers["content-type"], /application\/manifest\+json/);
});

test("vídeo mp4: inteiro com Accept-Ranges, e pedaços 206 para o iPhone", async () => {
  const inteiro = await pedir("/video/vsl.mp4");
  assert.equal(inteiro.status, 200);
  assert.equal(inteiro.headers["content-type"], "video/mp4");
  assert.equal(inteiro.headers["accept-ranges"], "bytes");
  assert.equal(inteiro.corpo.length, 100);
  const sonda = await pedir("/video/vsl.mp4", { headers: { Range: "bytes=0-1" } });
  assert.equal(sonda.status, 206);
  assert.equal(sonda.headers["content-range"], "bytes 0-1/100");
  assert.deepEqual([...sonda.corpo], [0, 1]);
  const fim = await pedir("/video/vsl.mp4", { headers: { Range: "bytes=90-" } });
  assert.equal(fim.status, 206);
  assert.equal(fim.corpo.length, 10);
  const sufixo = await pedir("/video/vsl.mp4", { headers: { Range: "bytes=-5" } });
  assert.deepEqual([...sufixo.corpo], [95, 96, 97, 98, 99]);
  assert.equal((await pedir("/video/vsl.mp4", { headers: { Range: "bytes=500-" } })).status, 416);
  assert.equal((await pedir("/video/falta.mp4")).status, 404);
});
