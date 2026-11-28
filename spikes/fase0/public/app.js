import { formatarEuros } from "./dinheiro.js";

const $ = (id) => document.getElementById(id);
const ORDEM_MIME = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus", "audio/aac"];
const MAX_SEG = 30;

// ---------- armazenamento seguro ----------
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignora */ } };
const ler = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };

// ---------- diagnóstico ----------
const ua = navigator.userAgent;
const inApp = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|TikTok|musical_ly|BytedanceWebview/i.exec(ua);
const temMR = typeof window.MediaRecorder !== "undefined";
const mimesSuportados = temMR ? ORDEM_MIME.filter((m) => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } }) : [];
const MIME_ESCOLHIDO = mimesSuportados[0] || "";
const diag = {
  "User agent": ua,
  "Browser dentro de app (in-app)": inApp ? `SIM (${inApp[0]})` : "não",
  "isSecureContext": String(window.isSecureContext),
  "getUserMedia": String(Boolean(navigator.mediaDevices?.getUserMedia)),
  "MediaRecorder": String(temMR),
  "MIME suportados (ordem testada)": ORDEM_MIME.map((m) => `${m}: ${mimesSuportados.includes(m) ? "sim" : "não"}`).join(" | "),
  "navigator.share": String(typeof navigator.share === "function"),
  "navigator.canShare": String(typeof navigator.canShare === "function"),
  "canShare({files:[pdf]})": "a calcular…",
};

function mostrarDiag() {
  const t = $("diagTabela");
  t.replaceChildren();
  for (const [k, v] of Object.entries(diag)) {
    const tr = t.insertRow();
    tr.insertCell().textContent = k;
    tr.insertCell().textContent = v;
  }
}
mostrarDiag();
if (inApp) {
  $("avisoInApp").innerHTML = "";
  const d = document.createElement("div");
  d.className = "msg av";
  d.textContent = "Está num navegador dentro de uma app (Instagram/Facebook/…). Abra no Safari/Chrome: toque em ⋯ → Abrir no navegador.";
  $("avisoInApp").append(d);
}

$("copiarDiag").addEventListener("click", async () => {
  const txt = Object.entries(diag).map(([k, v]) => `${k}: ${v}`).join("\n");
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch { /* tenta alternativa */ }
  if (!ok) {
    try {
      const ta = document.createElement("textarea");
      ta.value = txt; document.body.append(ta); ta.select();
      ok = document.execCommand("copy"); ta.remove();
    } catch { /* ignora */ }
  }
  $("copiarEstado").textContent = ok ? "Copiado." : "Não foi possível copiar (selecione o texto manualmente).";
});

// ---------- configuração ----------
$("token").value = ler("tk");
$("falante").value = ler("fal") === "br" ? "br" : "pt";
$("token").addEventListener("change", () => guardar("tk", $("token").value.trim()));
$("falante").addEventListener("change", () => guardar("fal", $("falante").value));

const tokenAtual = () => $("token").value.trim();
const api = (caminho, extra = "") => `${caminho}?token=${encodeURIComponent(tokenAtual())}${extra}`;

function aviso(el, texto, tipo = "er") {
  el.replaceChildren();
  if (!texto) return;
  const d = document.createElement("div");
  d.className = `msg ${tipo}`;
  d.textContent = texto;
  el.append(d);
}

// ---------- frases ----------
let frases = [];
let idx = 0;
function mostrarFrase() {
  if (!frases.length) return;
  $("frase").textContent = frases[idx].texto;
  $("progresso").textContent = `${idx + 1}/${frases.length}`;
}
$("carregar").addEventListener("click", async () => {
  guardar("tk", tokenAtual());
  $("estadoFrases").textContent = "A carregar…";
  try {
    const r = await fetch(api("/api/frases"));
    if (r.status === 401) { $("estadoFrases").textContent = "Token inválido."; return; }
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    frases = await r.json();
    idx = 0;
    $("estadoFrases").textContent = `${frases.length} frases.`;
    mostrarFrase();
  } catch (e) {
    $("estadoFrases").textContent = `Erro de rede: ${e.message}`;
  }
});
$("anterior").addEventListener("click", () => { if (frases.length) { idx = (idx - 1 + frases.length) % frases.length; mostrarFrase(); } });
$("seguinte").addEventListener("click", () => { if (frases.length) { idx = (idx + 1) % frases.length; mostrarFrase(); } });

// ---------- resultados ----------
function celula(tr, txt, cls) {
  const td = tr.insertCell();
  td.textContent = txt;
  if (cls) td.className = cls;
  return td;
}
function descreverItens(itens) {
  if (!itens?.length) return "—";
  return itens.map((i) => `${i.servico_chave ?? "(fora do catálogo)"}: ${i.quantidade ?? "?"} ${i.unidade ?? ""} [${i.confianca}] «${i.descricao}»`).join("\n");
}
function tabelaProvedores(destino, provedores) {
  destino.replaceChildren();
  const wrap = document.createElement("div");
  wrap.className = "rolar";
  const t = document.createElement("table");
  const cab = t.createTHead().insertRow();
  for (const h of ["Fornecedor", "Transcrição", "Itens", "STT ms", "Extr. ms"]) { const th = document.createElement("th"); th.textContent = h; cab.append(th); }
  for (const p of provedores) {
    const tr = t.insertRow();
    celula(tr, p.nome, p.ok ? "ok" : "er");
    celula(tr, p.ok ? p.transcricao || "(vazia)" : `✗ ${p.erro}`, p.ok ? "" : "er");
    celula(tr, p.erro_extracao ? `✗ ${p.erro_extracao}` : descreverItens(p.itens), p.erro_extracao ? "er" : "").style.whiteSpace = "pre-line";
    celula(tr, p.ok ? String(p.ms_stt) : "");
    celula(tr, p.ok ? String(p.ms_extracao) : "");
  }
  wrap.append(t);
  destino.append(wrap);
}

// ---------- gravação ----------
let rec = null, stream = null, chunks = [], tInicio = 0, tick = null, auto = null;

function fmtTempo(s) { return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; }

function pararRelogios() { clearInterval(tick); clearTimeout(auto); }

async function iniciar() {
  const msg = $("mensagem");
  aviso(msg, "");
  if (inApp) aviso(msg, "Está num navegador dentro de uma app. Abra no Safari/Chrome: toque em ⋯ → Abrir no navegador.", "av");
  if (!temMR) return aviso(msg, "Este navegador não tem MediaRecorder (não consegue gravar áudio). Use o Safari ou o Chrome atualizados, ou escreva o texto em baixo.");
  if (!navigator.mediaDevices?.getUserMedia) return aviso(msg, "Este navegador não permite aceder ao microfone (ou a página não é HTTPS). Use o Safari ou o Chrome.");
  if (!tokenAtual()) return aviso(msg, "Introduza o token de teste.");
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true }); // só aqui, após o toque
  } catch (e) {
    const nome = e?.name || "Erro";
    if (nome === "NotAllowedError" || nome === "SecurityError") return aviso(msg, `Permissão do microfone negada (${nome}). Autorize o microfone nas definições do telemóvel/navegador e tente de novo.`);
    if (nome === "NotFoundError") return aviso(msg, "Não foi encontrado nenhum microfone.");
    return aviso(msg, `Não foi possível abrir o microfone (${nome}: ${e?.message || ""}).`);
  }
  try {
    rec = MIME_ESCOLHIDO ? new MediaRecorder(stream, { mimeType: MIME_ESCOLHIDO }) : new MediaRecorder(stream);
  } catch (e) {
    stream.getTracks().forEach((t) => t.stop());
    return aviso(msg, `Não foi possível iniciar a gravação (${e?.name}: ${e?.message}).`);
  }
  chunks = [];
  rec.ondataavailable = (ev) => { if (ev.data?.size) chunks.push(ev.data); };
  rec.onstop = aoParar;
  rec.onerror = (ev) => aviso($("mensagem"), `Erro na gravação: ${ev.error?.name || "desconhecido"}`);
  rec.start();
  tInicio = Date.now();
  $("mic").classList.add("gravando");
  $("mic").textContent = "⏹";
  tick = setInterval(() => { $("timer").textContent = `${fmtTempo((Date.now() - tInicio) / 1000)} / 0:30`; }, 250);
  auto = setTimeout(() => parar(), MAX_SEG * 1000);
}

function parar() {
  pararRelogios();
  if (rec && rec.state !== "inactive") rec.stop();
}

async function aoParar() {
  stream?.getTracks().forEach((t) => t.stop());
  $("mic").classList.remove("gravando");
  $("mic").textContent = "🎤";
  const tipo = rec.mimeType || MIME_ESCOLHIDO || "audio/webm";
  const blob = new Blob(chunks, { type: tipo });
  rec = null;
  const msg = $("mensagem");
  if (blob.size < 200) return aviso(msg, "A gravação ficou vazia. Tente de novo.");
  aviso(msg, `A enviar ${Math.round(blob.size / 1024)} KB (${tipo})…`, "av");
  $("resultados").replaceChildren();
  const f = frases[idx];
  const extra = `&frase=${encodeURIComponent(f ? f.id : "livre")}&falante=${$("falante").value}&ua=${encodeURIComponent(ua.slice(0, 300))}`;
  try {
    const r = await fetch(api("/api/interpretar", extra), { method: "POST", headers: { "Content-Type": tipo }, body: blob });
    if (r.status === 401) return aviso(msg, "Token inválido.");
    if (r.status === 413) return aviso(msg, "Gravação demasiado grande (máx. 2 MB / 30 s).");
    if (r.status === 429) return aviso(msg, "Demasiados pedidos. Espere um minuto.");
    if (!r.ok) return aviso(msg, `Erro do servidor (HTTP ${r.status}).`);
    const j = await r.json();
    aviso(msg, `Recebido: ${j.bytes} bytes, ${j.mime}`, "av");
    tabelaProvedores($("resultados"), j.provedores);
  } catch (e) {
    aviso(msg, `Erro de rede: ${e.message}. Verifique a ligação e tente de novo.`);
  }
}

$("mic").addEventListener("click", () => { if (rec && rec.state === "recording") parar(); else if (!rec) iniciar(); });

// ---------- texto ----------
$("enviarTexto").addEventListener("click", async () => {
  const el = $("resultadoTexto");
  const texto = $("texto").value.trim();
  if (!texto) return aviso(el, "Escreva uma frase.");
  if (!tokenAtual()) return aviso(el, "Introduza o token de teste.");
  aviso(el, "A interpretar…", "av");
  try {
    const r = await fetch(api("/api/texto"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texto }) });
    if (r.status === 401) return aviso(el, "Token inválido.");
    const j = await r.json();
    if (!r.ok) return aviso(el, j.erro || `HTTP ${r.status}`);
    el.replaceChildren();
    const pre = document.createElement("pre");
    pre.textContent = j.ok ? `${descreverItens(j.itens)}\n\n(${j.ms_extracao} ms)${j.nao_entendido ? `\nNão entendido: ${j.nao_entendido}` : ""}` : `✗ ${j.erro} (${j.ms_extracao} ms)`;
    el.append(pre);
  } catch (e) {
    aviso(el, `Erro de rede: ${e.message}`);
  }
});

// ---------- PDF ----------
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
    $("pdfEstado").textContent = `PDF pronto (${pdfFile.size} bytes).`;
    $("pdfEstado").className = "ok";
    $("partilhar").disabled = false;
    $("descarregar").disabled = false;
    let cs = "canShare indisponível";
    try { if (typeof navigator.canShare === "function") cs = String(navigator.canShare({ files: [pdfFile] })); } catch (e) { cs = `erro ${e.name}`; }
    diag["canShare({files:[pdf]})"] = cs;
    mostrarDiag();
    logPdf(`PDF gerado; canShare({files}) = ${cs}`);
  } catch (e) {
    $("pdfEstado").textContent = `Erro ao gerar o PDF: ${e.message}`;
    $("pdfEstado").className = "er";
    diag["canShare({files:[pdf]})"] = "sem PDF";
    mostrarDiag();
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
