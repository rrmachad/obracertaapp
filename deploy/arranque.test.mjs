import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), "arranque.mjs");
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const portaLivre = () => new Promise((r) => { const x = http.createServer().listen(0, () => { const { port } = x.address(); x.close(() => r(port)); }); });

/** Projeto mínimo: o build demora 1,5 s e o servidor responde o texto da versão. */
function pacote(base, texto, { buildFalha = false, servidorMorre = false } = {}) {
  const p = path.join(base, `f-${texto}`, "raiz");
  fs.mkdirSync(path.join(p, "deploy"), { recursive: true });
  fs.writeFileSync(path.join(p, "package.json"), JSON.stringify({ name: "x", version: "1.0.0", scripts: { build: "node build.mjs" } }));
  fs.writeFileSync(path.join(p, "package-lock.json"), JSON.stringify({ name: "x", version: "1.0.0", lockfileVersion: 3, requires: true, packages: { "": { name: "x", version: "1.0.0" } } }));
  fs.writeFileSync(path.join(p, "build.mjs"), `import fs from "node:fs"; await new Promise(r=>setTimeout(r,1500)); ${buildFalha ? "process.exit(3);" : ""} fs.mkdirSync("dist",{recursive:true});`);
  fs.writeFileSync(path.join(p, "deploy", "servidor.mjs"), servidorMorre ? "process.exit(1)" : `import http from "node:http"; http.createServer((q,r)=>r.end("${texto}")).listen(process.env.PORT);`);
  const r = spawnSync("tar", ["-czf", "../p.tgz", "raiz"], { cwd: path.join(p, "..") , shell: false });
  if (r.status !== 0) spawnSync("tar", ["-czf", "p.tgz", "raiz"], { cwd: path.join(p, "..") });
  return fs.readFileSync([path.join(p, "../../p.tgz"), path.join(p, "../p.tgz")].find((f) => fs.existsSync(f)));
}

test("arranque: serve a guardada durante a montagem, troca no fim e nunca publica uma versão má", { timeout: 120000 }, async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "arranque-"));
  let corpo;
  const origem = http.createServer((q, r) => r.end(corpo)).listen(0);
  await new Promise((r) => origem.once("listening", r));
  const porta = await portaLivre();
  const pedir = () => fetch(`http://127.0.0.1:${porta}/`).then((r) => r.text(), () => null);

  const correr = async (pronto) => {
    let saida = "";
    const p = spawn(process.execPath, [SCRIPT, "site"], { env: { ...process.env, PORT: String(porta), ARRANQUE_DADOS: path.join(base, "dados"), ARRANQUE_ORIGEM: `http://127.0.0.1:${origem.address().port}/`, ARRANQUE_LIMITE_SAUDE: "4000" } });
    p.stdout.on("data", (d) => (saida += d));
    p.stderr.on("data", (d) => (saida += d));
    const vistas = [];
    const fim = Date.now() + 40000;
    while (!pronto.test(saida) && Date.now() < fim && p.exitCode === null) { vistas.push(await pedir()); await dormir(40); }
    await dormir(700);
    const final = await pedir();
    const saiu = new Promise((r) => (p.exitCode !== null ? r() : p.once("exit", r)));
    p.kill("SIGTERM");
    await saiu;
    // No Windows o SIGTERM não chega ao filho: liberta a porta pelo pid.
    if (process.platform === "win32") spawnSync("powershell", ["-NoProfile", "-Command", `Get-NetTCPConnection -LocalPort ${porta} -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`]);
    return { saida, vistas, final };
  };

  try {
    corpo = pacote(base, "um");
    let r = await correr(/publicada/);
    assert.equal(r.final, "um", r.saida);

    corpo = pacote(base, "dois");
    r = await correr(/publicada/);
    assert.equal(r.final, "dois", r.saida);
    assert.ok(r.vistas.filter((v) => v === "um").length > 10, "serve a guardada enquanto monta");

    corpo = pacote(base, "tres", { buildFalha: true });
    r = await correr(/NÃO foi publicada/);
    assert.equal(r.final, "dois", r.saida);

    corpo = pacote(base, "quatro", { servidorMorre: true });
    r = await correr(/a voltar à anterior/);
    assert.equal(r.final, "dois", r.saida);

    corpo = pacote(base, "cinco");
    r = await correr(/publicada/);
    assert.equal(r.final, "cinco", r.saida);
    assert.equal(fs.readdirSync(path.join(base, "dados", "versoes")).length, 2, "guarda só a atual e a anterior");
  } finally {
    origem.close();
    fs.rmSync(base, { recursive: true, force: true });
  }
});
