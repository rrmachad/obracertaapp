import { formatarEuros } from "./dinheiro.js";

/* ==========================================================================
   Teste de voz — interface móvel
   Secções: 1 utilitários · 2 diagnóstico · 3 definições · 4 frases ·
            5 apresentação do resultado · 6 gravação · 7 texto · 8 PDF
   ========================================================================== */

// ---------- 1. utilitários ----------
const $ = (id) => document.getElementById(id);
const ORDEM_MIME = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus", "audio/aac"];
const MAX_SEG = 30;
const ORDEM_FORNECEDORES = ["elevenlabs", "apimart-whisper"];
const NOMES_FORNECEDORES = {
  elevenlabs: "ElevenLabs",
  "apimart-whisper": "API Mart (Whisper)",
  openai: "OpenAI",
  deepgram: "Deepgram",
  whisper_local: "Whisper no servidor",
};
const UNIDADES = { m2: "m²", m3: "m³", m: "m", un: "un.", h: "h", vg: "vg" };

const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignora */ } };
const ler = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };

/** Cria um elemento com classe e texto (sempre textContent, nunca innerHTML). */
function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

const nomeServico = (chave) => {
  const s = String(chave ?? "").replace(/_/g, " ").trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "Fora do catálogo";
};
const nomeUnidade = (u, qtd) => {
  const k = String(u ?? "").toLowerCase();
  if (k === "dia") return Number(qtd) === 1 ? "dia" : "dias";
  return UNIDADES[k] ?? (u ? String(u) : "");
};
const textoQtd = (q) => (q === null || q === undefined || Number.isNaN(Number(q)) ? "?" : Number(q).toLocaleString("pt-PT", { maximumFractionDigits: 3 }));
const fmtTempo = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const fmtSeg = (ms) => `${(ms / 1000).toLocaleString("pt-PT", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;

// ---------- 2. diagnóstico ----------
const ua = navigator.userAgent;
const inApp = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|TikTok|musical_ly|BytedanceWebview/i.exec(ua);
const temMR = typeof window.MediaRecorder !== "undefined";
const mimesSuportados = temMR ? ORDEM_MIME.filter((m) => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } }) : [];
const MIME_ESCOLHIDO = mimesSuportados[0] || "";
const temGUM = Boolean(navigator.mediaDevices?.getUserMedia);

// estado: true = ✓, false = ✗, null = informação neutra
const diag = [
  { nome: "User agent", valor: ua, estado: null },
  { nome: "Browser dentro de app (in-app)", valor: inApp ? `SIM (${inApp[0]})` : "não", estado: !inApp },
  { nome: "isSecureContext", valor: String(window.isSecureContext), estado: window.isSecureContext },
  { nome: "getUserMedia", valor: String(temGUM), estado: temGUM },
  { nome: "MediaRecorder", valor: String(temMR), estado: temMR },
  { nome: "MIME suportados (ordem testada)", valor: ORDEM_MIME.map((m) => `${m}: ${mimesSuportados.includes(m) ? "sim" : "não"}`).join(" | "), estado: mimesSuportados.length > 0 },
  { nome: "navigator.share", valor: String(typeof navigator.share === "function"), estado: typeof navigator.share === "function" },
  { nome: "navigator.canShare", valor: String(typeof navigator.canShare === "function"), estado: typeof navigator.canShare === "function" },
  { nome: "canShare({files:[pdf]})", valor: "a calcular…", estado: null },
];

function mostrarDiag() {
  const ul = $("diagLista");
  ul.replaceChildren();
  for (const d of diag) {
    const li = el("li");
    li.append(el("span", `marca ${d.estado === null ? "neutro" : d.estado ? "sim" : "nao"}`, d.estado === null ? "•" : d.estado ? "✓" : "✗"));
    const corpo = el("div", "corpo");
    corpo.append(el("div", "nome", d.nome), el("div", "valor", d.valor));
    li.append(corpo);
    ul.append(li);
  }
}
function atualizarDiag(nome, valor, estado) {
  const d = diag.find((x) => x.nome === nome);
  if (d) { d.valor = valor; d.estado = estado; }
  mostrarDiag();
}
mostrarDiag();

$("copiarDiag").addEventListener("click", async () => {
  const txt = diag.map((d) => `${d.nome}: ${d.valor}`).join("\n");
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch { /* tenta alternativa */ }
  if (!ok) {
    try {
      const ta = document.createElement("textarea");
      ta.value = txt; document.body.append(ta); ta.select();
      ok = document.execCommand("copy"); ta.remove();
    } catch { /* ignora */ }
  }
  $("copiarEstado").textContent = ok ? "Copiado." : "Não foi possível copiar. Selecione o texto manualmente.";
});

// ---------- 3. definições (ecrã de boas-vindas) ----------
let falante = ler("fal") === "br" ? "br" : "pt";
let token = ler("tk");
const tokenAtual = () => token;
const api = (caminho, extra = "") => `${caminho}?token=${encodeURIComponent(tokenAtual())}${extra}`;

function mostrarVista(qual) {
  $("vistaBoasVindas").hidden = qual !== "boasVindas";
  $("vistaPrincipal").hidden = qual !== "principal";
  window.scrollTo(0, 0);
}

function atualizarChip() {
  $("chipFala").textContent = falante === "br" ? "🇧🇷 Brasil" : "🇵🇹 Portugal";
}

function abrirDefinicoes() {
  $("token").value = token;
  $("falantePt").checked = falante === "pt";
  $("falanteBr").checked = falante === "br";
  $("tituloBoasVindas").textContent = token ? "Definições" : "Teste de voz";
  $("comecar").textContent = token ? "Guardar e continuar" : "Começar";
  $("avisoBoasVindas").replaceChildren();
  mostrarVista("boasVindas");
}

$("abrirDefinicoes").addEventListener("click", abrirDefinicoes);
$("comecar").addEventListener("click", () => {
  const novo = $("token").value.trim();
  if (!novo) {
    $("avisoBoasVindas").replaceChildren(blocoAviso("Falta o código", "Escreva o código de acesso que lhe enviaram.", "erro"));
    $("token").focus();
    return;
  }
  const mudou = novo !== token;
  token = novo;
  falante = $("falanteBr").checked ? "br" : "pt";
  guardar("tk", token);
  guardar("fal", falante);
  atualizarChip();
  mostrarVista("principal");
  if (mudou || !frases.length) carregarFrases();
});

// ---------- 4. frases ----------
let frases = [];
let idx = 0;

async function carregarFrases() {
  limparErro();
  $("progressoTexto").textContent = "A carregar frases…";
  $("frase").textContent = "…";
  try {
    const r = await fetch(api("/api/frases"));
    if (r.status === 401) return erroCodigoErrado();
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    frases = await r.json();
    idx = Math.min(idx, Math.max(0, frases.length - 1));
    mostrarFrase();
  } catch {
    $("progressoTexto").textContent = "Sem frases";
    erroRede(carregarFrases);
  }
}

function mostrarFrase() {
  if (!frases.length) return;
  $("frase").textContent = frases[idx].texto;
  $("progressoTexto").textContent = `Frase ${idx + 1} de ${frases.length}`;
  const pct = Math.round(((idx + 1) / frases.length) * 100);
  $("barraPreench").style.width = `${pct}%`;
  $("barra").setAttribute("aria-valuenow", String(pct));
}

function irParaFrase(delta) {
  if (!frases.length || estado !== "parado") return;
  idx = (idx + delta + frases.length) % frases.length;
  limparResultado();
  limparErro();
  mostrarFrase();
}
$("anterior").addEventListener("click", () => irParaFrase(-1));
$("seguinte").addEventListener("click", () => irParaFrase(1));

// ---------- 5. resultado e erros ----------

/** Cartão de aviso/erro: {titulo, texto, passos[], acoes:[{rotulo, fn}]} */
function blocoAviso(titulo, texto, tipo = "aviso", passos = [], acoes = []) {
  const d = el("div", `aviso ${tipo === "aviso" ? "" : tipo}`.trim());
  d.setAttribute("role", tipo === "erro" ? "alert" : "status");
  d.append(el("strong", "", titulo));
  if (texto) d.append(el("p", "", texto));
  if (passos.length) {
    const ul = el("ul");
    for (const p of passos) ul.append(el("li", "", p));
    d.append(ul);
  }
  for (const a of acoes) {
    const b = el("button", "btn btn-sec", a.rotulo);
    b.type = "button";
    b.setAttribute("aria-label", a.rotulo);
    b.addEventListener("click", a.fn);
    d.append(b);
  }
  return d;
}
function mostrarErro(...args) { $("erroSlot").replaceChildren(blocoAviso(...args)); }
function limparErro() { $("erroSlot").replaceChildren(); }
function limparResultado() { $("resultado").replaceChildren(); }

const erroCodigoErrado = () => mostrarErro("Código de acesso errado", "O código não foi aceite. Confirme-o e tente de novo.", "erro", [], [{ rotulo: "Abrir definições", fn: abrirDefinicoes }]);
const erroRede = (repetir) => mostrarErro("Sem ligação ao servidor", "Não consegui falar com o servidor. Verifique a internet do telemóvel e tente de novo.", "erro", [], [{ rotulo: "Tentar de novo", fn: () => { limparErro(); repetir(); } }]);
const erroServidor = (repetir) => mostrarErro("O servidor teve um problema", "Isto não é culpa sua. Tente outra vez daqui a um momento.", "erro", [], [{ rotulo: "Tentar de novo", fn: () => { limparErro(); repetir(); } }]);

const erroEmApp = () => mostrarErro(
  "Abra no navegador",
  "O microfone não funciona bem dentro do Instagram ou do Facebook.",
  "aviso",
  ["Toque nos três pontos ⋯ (ou no ícone de partilha) no canto do ecrã.", "Escolha «Abrir no navegador» (Android) ou «Abrir no Safari» (iPhone)."],
);
const erroSemGravacao = () => mostrarErro(
  "Este navegador não grava áudio",
  "Use o Chrome (Android) ou o Safari (iPhone) atualizados. Entretanto pode usar «Prefiro escrever» mais abaixo.",
  "erro",
);
const erroPermissao = () => mostrarErro(
  "Microfone bloqueado",
  "A aplicação precisa do microfone para o ouvir. Para permitir:",
  "erro",
  ["iPhone: Definições › Safari › Microfone › Permitir; depois volte aqui e atualize a página.", "Android: toque no cadeado junto ao endereço › Permissões › Microfone › Permitir."],
  [{ rotulo: "Tentar de novo", fn: () => { limparErro(); iniciar(); } }],
);

/** Compara itens obtidos com os esperados (serviço, quantidade ±1 %, unidade). */
function confere(itens, esperado) {
  if (!esperado?.length || itens.length !== esperado.length) return false;
  const usados = new Set();
  return esperado.every((e) => {
    const i = itens.findIndex((x, n) => {
      if (usados.has(n)) return false;
      if (x.servico_chave !== e.servico_chave) return false;
      if (e.quantidade === null || e.quantidade === undefined) return true; // quantidade esperada nula: ignora a unidade
      const q = Number(x.quantidade);
      return Number.isFinite(q) && Math.abs(q - e.quantidade) <= Math.abs(e.quantidade) * 0.01 && String(x.unidade ?? "").toLowerCase() === String(e.unidade ?? "").toLowerCase();
    });
    if (i >= 0) usados.add(i);
    return i >= 0;
  });
}

function listaItens(itens, pequeno = false) {
  const ul = el("ul", `itens${pequeno ? " pequeno" : ""}`);
  for (const i of itens) {
    const li = el("li");
    li.append(el("span", "", nomeServico(i.servico_chave)));
    li.append(el("span", "qtd", `— ${textoQtd(i.quantidade)} ${nomeUnidade(i.unidade, i.quantidade)}`.trim()));
    ul.append(li);
  }
  return ul;
}

function ordenarFornecedores(provedores) {
  const pos = (n) => { const p = ORDEM_FORNECEDORES.indexOf(n); return p < 0 ? 99 : p; };
  return [...provedores].sort((a, b) => pos(a.nome) - pos(b.nome));
}

function cartaoFornecedor(p) {
  const c = el("div", "prov");
  const cab = el("div", "prov-nome");
  cab.append(el("span", "", NOMES_FORNECEDORES[p.nome] || p.nome));
  if (p.ok) cab.append(el("span", "prov-ms", `${fmtSeg((p.ms_stt || 0) + (p.ms_extracao || 0))}`));
  c.append(cab);
  if (!p.ok) {
    c.append(el("p", "prov-falha", "Este fornecedor falhou nesta gravação."));
    const d = el("details");
    d.append(el("summary", "", "Detalhe técnico"));
    d.append(el("pre", "tecnico", String(p.erro ?? "erro desconhecido")));
    c.append(d);
    return c;
  }
  c.append(el("p", "prov-ouvi", p.transcricao ? `Ouvi: «${p.transcricao}»` : "Não ouvi nada."));
  if (p.erro_extracao) {
    c.append(el("p", "prov-falha", "Não consegui perceber o serviço a partir do texto."));
    const d = el("details");
    d.append(el("summary", "", "Detalhe técnico"));
    d.append(el("pre", "tecnico", String(p.erro_extracao)));
    c.append(d);
  } else if (p.itens?.length) {
    c.append(listaItens(p.itens, true));
  } else {
    c.append(el("p", "vazio", "Sem serviços reconhecidos."));
  }
  return c;
}

/**
 * Mostra o cartão de resultado.
 * dados = { itens, ouvi, ms, erro, esperado, provedores, aoRepetir }
 */
function mostrarResultado({ itens, ouvi, ms, erro, esperado, provedores, vazioMsg, rotuloOuvi = "Ouvi" }) {
  const cartao = el("div", "cartao");
  const temItens = Array.isArray(itens) && itens.length > 0;

  if (temItens) {
    if (esperado?.length) {
      const ok = confere(itens, esperado);
      cartao.append(el("div", `faixa ${ok ? "certo" : "diferente"}`, ok ? "✓ Certo" : "Diferente do esperado"));
    } else {
      cartao.append(el("div", "faixa neutra", "Resultado"));
    }
    cartao.append(el("div", "res-titulo", "Percebi:"));
    cartao.append(listaItens(itens));
    if (esperado?.length && !confere(itens, esperado)) {
      const e = el("div", "esperado", "Esperado:");
      e.append(listaItens(esperado, true));
      cartao.append(e);
    }
  } else {
    cartao.append(el("div", "faixa diferente", "Não consegui perceber"));
    cartao.append(el("p", "vazio", erro || vazioMsg || "Não encontrei nenhum serviço nesta gravação. Tente falar mais perto do telemóvel."));
  }

  const rodape = [];
  if (ouvi) rodape.push(`${rotuloOuvi}: «${ouvi}»`);
  if (ms && temItens) rodape.push(`em ${fmtSeg(ms)}`);
  if (rodape.length) cartao.append(el("p", "silencio", rodape.join(" · ")));

  const acoes = el("div", "acoes");
  const ultima = frases.length && idx === frases.length - 1;
  const prox = el("button", "btn btn-prim", ultima ? "Voltar à primeira frase" : "Próxima frase");
  prox.type = "button";
  prox.setAttribute("aria-label", "Ir para a próxima frase");
  prox.addEventListener("click", () => { irParaFrase(1); window.scrollTo({ top: 0, behavior: "smooth" }); });
  const de = el("button", "btn btn-sec", "Gravar de novo");
  de.type = "button";
  de.setAttribute("aria-label", "Gravar a mesma frase de novo");
  de.addEventListener("click", () => { limparResultado(); iniciar(); });
  acoes.append(prox, de);
  cartao.append(acoes);

  const resultado = $("resultado");
  resultado.replaceChildren(cartao);

  // Comparar fornecedores (só no caminho de voz); esconde os "sem chave"
  const visiveis = (provedores || []).filter((p) => p.erro !== "sem chave");
  if (visiveis.length) {
    const cmp = el("details", "cartao");
    cmp.append(el("summary", "", "Comparar fornecedores"));
    for (const p of ordenarFornecedores(visiveis)) cmp.append(cartaoFornecedor(p));
    resultado.append(cmp);
  }
  resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/** Escolhe o melhor resultado dos fornecedores e mostra-o. */
function tratarRespostaVoz(j, msTotal) {
  const provedores = j.provedores || [];
  const comItens = ordenarFornecedores(provedores).find((p) => p.ok && p.itens?.length);
  const comTexto = ordenarFornecedores(provedores).find((p) => p.ok && p.transcricao);
  const ouvi = (comItens || comTexto)?.transcricao || "";
  const esperado = frases[idx]?.esperado;
  const ativos = provedores.filter((p) => p.erro !== "sem chave");
  let vazioMsg = "";
  if (!ativos.length) vazioMsg = "O servidor não tem nenhum fornecedor de voz configurado.";
  else if (!comTexto) vazioMsg = "Nenhum fornecedor conseguiu ouvir esta gravação. Tente de novo.";
  mostrarResultado({ itens: comItens?.itens, ouvi, ms: msTotal, esperado, provedores, vazioMsg });
}

// ---------- 6. gravação ----------
let rec = null, stream = null, chunks = [], tInicio = 0, tick = null, auto = null;
let estado = "parado"; // parado | gravando | a-enviar

function definirEstado(novo) {
  estado = novo;
  const mic = $("mic");
  mic.dataset.estado = novo;
  const textos = {
    parado: ["Toque para gravar", "Gravar a frase"],
    gravando: ["Toque para parar", "Parar a gravação"],
    "a-enviar": ["A perceber o que disse…", "A processar"],
  };
  $("estadoMic").textContent = textos[novo][0];
  mic.setAttribute("aria-label", textos[novo][1]);
  $("timer").hidden = novo !== "gravando";
  mic.disabled = novo === "a-enviar";
  const ocupado = novo !== "parado";
  $("anterior").disabled = ocupado;
  $("seguinte").disabled = ocupado;
}

function pararRelogios() { clearInterval(tick); clearTimeout(auto); }

async function iniciar() {
  if (estado !== "parado") return;
  limparErro();
  if (!temMR) return erroSemGravacao();
  if (!temGUM) return inApp ? erroEmApp() : mostrarErro("Sem acesso ao microfone", "Este navegador não permite usar o microfone (ou a página não é segura). Use o Safari ou o Chrome.", "erro");
  if (!tokenAtual()) return abrirDefinicoes();
  if (inApp) $("avisoInApp").replaceChildren(blocoAviso("Está dentro de uma app", "Se o microfone falhar, toque em ⋯ e escolha «Abrir no navegador» ou «Abrir no Safari».", "info"));
  limparResultado();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true }); // só aqui, após o toque
  } catch (e) {
    const nome = e?.name || "Erro";
    if (nome === "NotAllowedError" || nome === "SecurityError") return inApp ? erroEmApp() : erroPermissao();
    if (nome === "NotFoundError") return mostrarErro("Microfone não encontrado", "Não encontrei nenhum microfone neste telemóvel.", "erro");
    return inApp ? erroEmApp() : mostrarErro("Não consegui abrir o microfone", "Feche outras apps que o estejam a usar e tente de novo.", "erro", [], [{ rotulo: "Tentar de novo", fn: () => { limparErro(); iniciar(); } }]);
  }
  try {
    rec = MIME_ESCOLHIDO ? new MediaRecorder(stream, { mimeType: MIME_ESCOLHIDO }) : new MediaRecorder(stream);
  } catch {
    stream.getTracks().forEach((t) => t.stop());
    return erroSemGravacao();
  }
  chunks = [];
  rec.ondataavailable = (ev) => { if (ev.data?.size) chunks.push(ev.data); };
  rec.onstop = aoParar;
  rec.onerror = () => { pararRelogios(); stream?.getTracks().forEach((t) => t.stop()); rec = null; definirEstado("parado"); mostrarErro("A gravação falhou", "Tente gravar de novo.", "erro"); };
  rec.start();
  tInicio = Date.now();
  definirEstado("gravando");
  $("timer").textContent = "0:00";
  tick = setInterval(() => { $("timer").textContent = fmtTempo((Date.now() - tInicio) / 1000); }, 250);
  auto = setTimeout(() => parar(), MAX_SEG * 1000);
}

function parar() {
  pararRelogios();
  if (rec && rec.state !== "inactive") rec.stop();
}

async function aoParar() {
  stream?.getTracks().forEach((t) => t.stop());
  const tipo = rec?.mimeType || MIME_ESCOLHIDO || "audio/webm";
  const blob = new Blob(chunks, { type: tipo });
  rec = null;
  if (blob.size < 200) {
    definirEstado("parado");
    return mostrarErro("A gravação ficou vazia", "Toque no microfone e fale logo a seguir.", "erro");
  }
  definirEstado("a-enviar");
  const f = frases[idx];
  const extra = `&frase=${encodeURIComponent(f ? f.id : "livre")}&falante=${falante}&ua=${encodeURIComponent(ua.slice(0, 300))}`;
  const t0 = performance.now();
  const repetir = () => enviarAudio(blob, tipo, extra);
  await enviarAudio(blob, tipo, extra, t0, repetir);
}

async function enviarAudio(blob, tipo, extra, t0 = performance.now(), repetir) {
  if (estado !== "a-enviar") definirEstado("a-enviar");
  const outra = repetir || (() => enviarAudio(blob, tipo, extra));
  try {
    const r = await fetch(api("/api/interpretar", extra), { method: "POST", headers: { "Content-Type": tipo }, body: blob });
    definirEstado("parado");
    if (r.status === 401) return erroCodigoErrado();
    if (r.status === 413) return mostrarErro("Gravação demasiado longa", "Fale só a frase (no máximo 30 segundos) e grave de novo.", "erro");
    if (r.status === 429) return mostrarErro("Muitos pedidos seguidos", "Espere um minuto e tente de novo.", "erro", [], [{ rotulo: "Tentar de novo", fn: () => { limparErro(); outra(); } }]);
    if (!r.ok) return erroServidor(outra);
    const j = await r.json();
    tratarRespostaVoz(j, performance.now() - t0);
  } catch {
    definirEstado("parado");
    erroRede(outra);
  }
}

$("mic").addEventListener("click", () => {
  if (estado === "gravando") parar();
  else if (estado === "parado") iniciar();
});
definirEstado("parado");

// ---------- 7. texto ----------
$("abrirTexto").addEventListener("click", () => {
  const bloco = $("blocoTexto");
  bloco.hidden = !bloco.hidden;
  $("abrirTexto").setAttribute("aria-expanded", String(!bloco.hidden));
  if (!bloco.hidden) $("texto").focus();
});

$("enviarTexto").addEventListener("click", enviarTexto);
async function enviarTexto() {
  const texto = $("texto").value.trim();
  limparErro();
  if (!texto) return mostrarErro("Escreva uma frase", "Escreva o que diria em voz alta, por exemplo «reboco, quarenta metros».", "aviso");
  if (!tokenAtual()) return abrirDefinicoes();
  const botao = $("enviarTexto");
  botao.disabled = true;
  botao.textContent = "A interpretar…";
  const t0 = performance.now();
  try {
    const r = await fetch(api("/api/texto"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texto }) });
    if (r.status === 401) return erroCodigoErrado();
    if (r.status === 429) return mostrarErro("Muitos pedidos seguidos", "Espere um minuto e tente de novo.", "erro");
    let j = null;
    try { j = await r.json(); } catch { /* sem corpo JSON */ }
    if (!r.ok || !j) return erroServidor(enviarTexto);
    limparResultado();
    const semChave = typeof j.erro === "string" && /sem chave/i.test(j.erro);
    mostrarResultado({
      itens: j.ok ? j.itens : [],
      ouvi: texto,
      rotuloOuvi: "Escreveu",
      ms: performance.now() - t0,
      esperado: frases[idx]?.esperado,
      vazioMsg: j.ok ? "" : (semChave ? "O servidor ainda não tem a chave de interpretação configurada." : "Não consegui interpretar este texto. Tente de novo."),
    });
  } catch {
    erroRede(enviarTexto);
  } finally {
    botao.disabled = false;
    botao.textContent = "Interpretar";
  }
}

// ---------- 8. PDF ----------
let pdfFile = null;
const logPdf = (txt) => {
  const hora = new Date().toLocaleTimeString("pt-PT");
  $("pdfLog").textContent += `[${hora}] ${txt}\n`;
};

function gerarPdf() {
  const J = window.jspdf?.jsPDF;
  if (!J) throw new Error("jsPDF não carregou (sem rede para o cdnjs?)");
  const doc = new J({ unit: "mm", format: "a4" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Orçamento de teste", 20, 25);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text("Remodelação da casa de banho — Sé, Lisboa", 20, 35);

  const linhas = [
    ["Estuque", "30 m²", 12.5],
    ["Pladur", "18 m²", 28],
    ["Betão e pavimento cerâmico", "10 m²", 123.45],
  ];
  let y = 50;
  doc.setFont("helvetica", "bold");
  doc.text("Serviço", 20, y); doc.text("Qtd.", 105, y); doc.text("Preço unit.", 130, y); doc.text("Total", 170, y);
  doc.line(20, y + 2, 190, y + 2);
  doc.setFont("helvetica", "normal");
  let subtotal = 0;
  for (const [nome, qtd, pu] of linhas) {
    y += 9;
    const n = parseFloat(qtd);
    const total = n * pu;
    subtotal += total;
    doc.text(nome, 20, y); doc.text(qtd, 105, y); doc.text(formatarEuros(pu), 130, y); doc.text(formatarEuros(total), 170, y);
  }
  const iva = subtotal * 0.23;
  y += 14;
  doc.text("Subtotal", 130, y); doc.text(formatarEuros(subtotal), 170, y);
  y += 8;
  doc.text("IVA (23%)", 130, y); doc.text(formatarEuros(iva), 170, y);
  y += 8;
  doc.setFont("helvetica", "bold");
  doc.text("Total", 130, y); doc.text(formatarEuros(subtotal + iva), 170, y);
  doc.setFont("helvetica", "normal");
  y += 16;
  doc.text("Não inclui material.", 20, y);
  const valido = new Date(Date.now() + 30 * 86400000);
  y += 8;
  doc.text(`Válido até ${valido.toLocaleDateString("pt-PT")}.`, 20, y);
  const blob = doc.output("blob");
  return new File([blob], "orcamento-teste.pdf", { type: "application/pdf" });
}

function prepararPdf() {
  try {
    pdfFile = gerarPdf();
    $("pdfEstado").textContent = `✓ PDF pronto (${pdfFile.size} bytes).`;
    $("partilhar").disabled = false;
    $("descarregar").disabled = false;
    let cs = "canShare indisponível";
    let csOk = false;
    try {
      if (typeof navigator.canShare === "function") { csOk = navigator.canShare({ files: [pdfFile] }); cs = String(csOk); }
    } catch (e) { cs = `erro ${e.name}`; }
    atualizarDiag("canShare({files:[pdf]})", cs, csOk);
    logPdf(`PDF gerado; canShare({files}) = ${cs}`);
  } catch (e) {
    $("pdfEstado").textContent = `✗ Erro ao gerar o PDF: ${e.message}`;
    atualizarDiag("canShare({files:[pdf]})", "sem PDF", false);
    logPdf(`ERRO ao gerar: ${e.name}: ${e.message}`);
  }
}
// Gerado logo à carga (antes de qualquer toque): o iOS exige share() dentro do gesto do utilizador.
prepararPdf();

$("partilhar").addEventListener("click", () => {
  if (!pdfFile) return logPdf("sem PDF");
  if (typeof navigator.share !== "function") return logPdf("TypeError/indisponível: navigator.share não existe neste navegador.");
  // Sem await antes: share() tem de ser chamado de forma síncrona dentro do toque.
  navigator.share({ files: [pdfFile], title: "Orçamento de teste" }).then(
    () => logPdf("SUCESSO: partilha concluída."),
    (e) => logPdf(`${e.name}: ${e.message}${e.name === "AbortError" ? " (cancelado pelo utilizador)" : ""}`),
  );
});

$("descarregar").addEventListener("click", () => {
  if (!pdfFile) return;
  try {
    const url = URL.createObjectURL(pdfFile);
    const a = document.createElement("a");
    a.href = url; a.download = pdfFile.name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    logPdf("Descarregar: clique disparado (confirme se o ficheiro apareceu).");
  } catch (e) {
    logPdf(`Descarregar falhou: ${e.name}: ${e.message}`);
  }
});

$("whatsapp").addEventListener("click", () => {
  const texto = "Orçamento de teste — Remodelação da casa de banho, Sé, Lisboa. Total: 1 234,50 € (IVA incluído). Não inclui material.";
  const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
  logPdf("A abrir WhatsApp com texto (modo alternativo)…");
  window.location.href = url;
});

// ---------- arranque ----------
atualizarChip();
if (inApp) $("avisoInApp").replaceChildren(blocoAviso("Está dentro de uma app", "Para gravar, toque em ⋯ e escolha «Abrir no navegador» ou «Abrir no Safari».", "info"));
if (token) {
  mostrarVista("principal");
  carregarFrases();
} else {
  abrirDefinicoes();
}
