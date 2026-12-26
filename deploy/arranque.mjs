// Arranque sem queda no VPS (Node 22+, sem dependências). Uso: node arranque.mjs site|api
// Serve logo a última versão boa guardada no volume e, ao mesmo tempo, descarrega e monta a nova.
// Só troca quando a nova está montada; se a montagem falhar ou a nova não responder, fica a anterior.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { spawn } from "node:child_process";

const SERVICOS = {
  // O site não precisa de node_modules depois do build. Um vídeo a meio não atrasa a troca: o navegador volta a pedir.
  site: { pasta: ".", instalar: ["npm ci", "npm run build"], iniciar: "deploy/servidor.mjs", porta: 3000, saude: "/orcamentos", espera: 1000, apagar: ["node_modules"] },
  // A API acaba os pedidos em curso (webhooks de compra). Nunca há duas a correr ao mesmo tempo.
  api: { pasta: "server", instalar: ["npm ci --include=dev", "npm run build"], iniciar: "dist/src/index.js", porta: 3001, saude: "/api/orcamentos/saude", espera: 10000, apagar: [] },
};

const nome = process.argv[2];
const s = SERVICOS[nome];
if (!s) {
  console.error("Uso: node arranque.mjs site|api");
  process.exit(2);
}
const dados = process.env.ARRANQUE_DADOS || "/dados";
const origem = process.env.ARRANQUE_ORIGEM || "https://codeload.github.com/rrmachad/obracertaapp/tar.gz/refs/heads/main";
const porta = Number(process.env.PORT) || s.porta;
const limiteSaude = Number(process.env.ARRANQUE_LIMITE_SAUDE) || 20000;
const versoes = path.join(dados, "versoes");
const ponteiro = path.join(dados, "atual");

const log = (t) => console.log(`[arranque ${nome}] ${t}`);
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const pastaDe = (v) => path.join(versoes, v);
const vivo = (p) => p && p.exitCode === null && p.signalCode === null;

let servidor = null; // processo que está a servir
let tarefa = null; // npm em curso
let aTerminar = false;

function lerAtual() {
  try {
    const v = fs.readFileSync(ponteiro, "utf8").trim();
    return v && fs.existsSync(path.join(pastaDe(v), s.pasta, s.iniciar)) ? v : null;
  } catch {
    return null;
  }
}

function gravarAtual(v) {
  fs.writeFileSync(`${ponteiro}.novo`, v);
  fs.renameSync(`${ponteiro}.novo`, ponteiro);
}

/** Apaga só pastas de versões deste volume que já não servem (montagens a meio e versões antigas). */
function limpar(guardar) {
  for (const v of fs.readdirSync(versoes)) {
    if (!guardar.includes(v)) fs.rmSync(pastaDe(v), { recursive: true, force: true });
  }
}

async function iniciar(v) {
  const p = spawn(process.execPath, [s.iniciar], { cwd: path.join(pastaDe(v), s.pasta), stdio: "inherit", env: { ...process.env, PORT: String(porta) } });
  p.on("error", (e) => log(`erro ao iniciar: ${e.message}`));
  servidor = p;
  const fim = Date.now() + limiteSaude;
  while (vivo(p) && Date.now() < fim) {
    try {
      const r = await fetch(`http://127.0.0.1:${porta}${s.saude}`, { signal: AbortSignal.timeout(2000) });
      await r.arrayBuffer();
      if (r.ok) return true;
    } catch {
      /* ainda a arrancar */
    }
    await dormir(50);
  }
  return false;
}

async function parar() {
  const p = servidor;
  if (!vivo(p)) return;
  const saiu = new Promise((r) => p.once("exit", r));
  p.kill("SIGTERM");
  const relogio = setTimeout(() => p.kill("SIGKILL"), s.espera);
  await saiu;
  clearTimeout(relogio);
}

function correr(comando, cwd) {
  return new Promise((ok, falha) => {
    // Comandos fixos desta tabela, sem dados de fora.
    tarefa = spawn(comando, { cwd, shell: true, stdio: "inherit" });
    tarefa.on("error", falha);
    tarefa.on("exit", (c) => (c === 0 ? ok() : falha(new Error(`«${comando}» saiu com ${c}`))));
  });
}

async function montar() {
  const r = await fetch(origem, { signal: AbortSignal.timeout(120000) });
  if (!r.ok) throw new Error(`a descarga respondeu ${r.status}`);
  const tar = zlib.gunzipSync(Buffer.from(await r.arrayBuffer()));
  // O GitHub grava o commit no cabeçalho do tar.
  const commit = /comment=([0-9a-f]{40})/.exec(tar.subarray(0, 2048).toString("latin1"))?.[1] ?? "desconhecido";
  const v = `${Date.now()}-${commit.slice(0, 7)}`;
  const pasta = pastaDe(v);
  fs.mkdirSync(pasta, { recursive: true });
  fs.writeFileSync(path.join(pasta, "codigo.tar"), tar);
  await correr("tar -xf codigo.tar --strip-components=1", pasta);
  fs.rmSync(path.join(pasta, "codigo.tar"));
  const cwd = path.join(pasta, s.pasta);
  for (const c of s.instalar) await correr(c, cwd);
  for (const a of s.apagar) fs.rmSync(path.join(cwd, a), { recursive: true, force: true });
  // Diz que versão está no ar: https://obracerta.pro/versao.txt
  if (nome === "site") fs.writeFileSync(path.join(cwd, "dist", "versao.txt"), `${commit}\n`);
  return v;
}

for (const sinal of ["SIGTERM", "SIGINT"]) {
  process.on(sinal, async () => {
    if (aTerminar) return;
    aTerminar = true;
    if (vivo(tarefa)) tarefa.kill("SIGTERM");
    await parar();
    process.exit(0);
  });
}

fs.mkdirSync(versoes, { recursive: true });
const anterior = lerAtual();
limpar([anterior]);
if (anterior) log((await iniciar(anterior)) ? `a servir ${anterior} enquanto monta a nova` : `${anterior} não respondeu; a montar a nova`);
else log("sem versão guardada: o serviço só responde no fim desta montagem");

let nova = null;
try {
  nova = await montar();
} catch (e) {
  if (!aTerminar) log(`ATENÇÃO: a versão nova NÃO foi publicada (${e.message})`);
}

if (nova && !aTerminar) {
  const t = Date.now();
  await parar();
  if (await iniciar(nova)) {
    gravarAtual(nova);
    // O próximo arranque usa este mesmo ficheiro na versão que acabou de entrar.
    const eu = path.join(pastaDe(nova), "deploy", "arranque.mjs");
    if (fs.existsSync(eu)) fs.copyFileSync(eu, path.join(dados, "arranque.mjs"));
    log(`publicada ${nova} (troca em ${Date.now() - t} ms)`);
    limpar([nova, anterior]);
  } else if (!aTerminar) {
    log(`ATENÇÃO: ${nova} não respondeu; a voltar à anterior`);
    await parar();
    if (anterior) await iniciar(anterior);
  }
}

if (!aTerminar) {
  // Sem nada a servir, sai com erro e o Docker volta a tentar.
  if (vivo(servidor)) await new Promise((r) => (vivo(servidor) ? servidor.once("exit", r) : r()));
  if (!aTerminar) {
    log("o servidor parou");
    process.exit(1);
  }
}
