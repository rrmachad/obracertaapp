// Gera o PDF de um extra (order bump) a partir do texto aprovado em Markdown, com a marca da app.
// Uso: node scripts/extras/gerar-pdf-extra.mjs <texto.md> <saida.pdf>
// Precisa do Playwright (Chromium). Por omissão usa o de scripts/teste-compra; outro: PLAYWRIGHT_DIR=<pasta com node_modules>.
// Markdown aceite: # título, ## secção, ### subsecção, parágrafos, listas (- e 1.), > citação (caixa «pronto a copiar»),
// **negrito**, [ESPAÇO] em maiúsculas entre parênteses retos (fica sublinhado, para preencher; aceita exemplos «em minúsculas»),
// tabelas (| a | b |), [SE QUISER: frase] (caixa pontilhada de opcional, com os campos de dentro sublinhados), --- (quebra de página).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const [, , entrada, saida] = process.argv;
if (!entrada || !saida) {
  console.error("Uso: node scripts/extras/gerar-pdf-extra.mjs <texto.md> <saida.pdf>");
  process.exit(1);
}
const aqui = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.PLAYWRIGHT_DIR ?? path.join(aqui, "..", "teste-compra");
const { chromium } = createRequire(path.join(base, "package.json"))("playwright");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Campo a preencher: [EM MAIÚSCULAS], podendo ter exemplos entre «» em minúsculas.
const ehCampo = (c) => c.trim().length >= 1 && !/\p{Ll}/u.test(c.replace(/«[^»]*»/g, ""));
const inline = (s) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    // Primeiro os campos de dentro ([X] dentro de [SE QUISER: …]), depois os opcionais em frase.
    .replace(/\[([^\[\]]+)\]/g, (todo, c) => (ehCampo(c) ? `<span class="campo">${c}</span>` : todo))
    .replace(/\[SE QUISER: ([^\[\]]+)\]/g, '<span class="opcional"><span class="tag">SE QUISER:</span> $1</span>');

export function markdownParaHtml(md) {
  const linhas = md.replace(/\r/g, "").split("\n");
  const out = [];
  let lista = null; // "ul" | "ol"
  let citacao = [];
  let para = [];
  const fecharPara = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
  const fecharLista = () => { if (lista) { out.push(`</${lista}>`); lista = null; } };
  const fecharCitacao = () => { if (citacao.length) { out.push(`<div class="copiar">${citacao.map((l) => (l ? `<p>${inline(l)}</p>` : "")).join("")}</div>`); citacao = []; } };
  let tabela = [];
  const celulas = (l) => l.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const fecharTabela = () => {
    if (!tabela.length) return;
    const [cab, ...corpo] = tabela;
    out.push(`<table><thead><tr>${cab.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${corpo.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
    tabela = [];
  };
  const fecharTudo = () => { fecharPara(); fecharLista(); fecharCitacao(); fecharTabela(); };
  for (const bruta of linhas) {
    const l = bruta.trimEnd();
    let m;
    if (/^>\s?/.test(l)) { fecharPara(); fecharLista(); citacao.push(l.replace(/^>\s?/, "")); continue; }
    fecharCitacao();
    if (/^\|.*\|$/.test(l.trim())) { fecharPara(); fecharLista(); if (!/^\|[\s:|-]+\|$/.test(l.trim())) tabela.push(celulas(l.trim())); continue; }
    fecharTabela();
    if (!l.trim()) { fecharPara(); fecharLista(); continue; }
    if (/^---+$/.test(l)) { fecharTudo(); out.push('<div class="quebra"></div>'); continue; }
    if ((m = l.match(/^(#{1,3})\s+(.*)$/))) { fecharTudo(); const n = m[1].length; out.push(`<h${n}>${inline(m[2])}</h${n}>`); continue; }
    if ((m = l.match(/^\s*[-*]\s+(.*)$/))) { fecharPara(); if (lista !== "ul") { fecharLista(); out.push("<ul>"); lista = "ul"; } out.push(`<li>${inline(m[1])}</li>`); continue; }
    if ((m = l.match(/^\s*\d+[.)]\s+(.*)$/))) { fecharPara(); if (lista !== "ol") { fecharLista(); out.push("<ol>"); lista = "ol"; } out.push(`<li>${inline(m[1])}</li>`); continue; }
    fecharLista();
    para.push(l.trim());
  }
  fecharTudo();
  return juntarTitulos(out).join("\n");
}

// O Chromium nem sempre respeita break-after: avoid: um título (## ou ###) podia ficar sozinho no fundo da página
// com «Título:» e o texto só na seguinte. Junta o título aos parágrafos curtos que o seguem e à primeira caixa/tabela,
// numa caixa que não se parte.
function juntarTitulos(out) {
  const res = [];
  for (let i = 0; i < out.length; i++) {
    if (!/^<h[23]>/.test(out[i])) { res.push(out[i]); continue; }
    const grupo = [out[i]];
    let j = i + 1;
    while (j < out.length && grupo.length < 4) {
      const e = out[j];
      if (e.startsWith("<p>")) { grupo.push(e); j++; continue; }
      if (e.startsWith('<div class="copiar">') || e.startsWith("<table>")) { grupo.push(e); j++; }
      break;
    }
    res.push(grupo.length > 1 ? `<div class="junto">${grupo.join("\n")}</div>` : grupo[0]);
    i = j - 1;
  }
  return res;
}

const LARANJA = "#F97316";
const html = (corpo, titulo) => `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>
  @page { size: A4; margin: 22mm 18mm 20mm; }
  body { font-family: "Segoe UI", Arial, sans-serif; color: #1f1f1f; font-size: 11pt; line-height: 1.5; }
  .marca { color: ${LARANJA}; font-weight: 800; font-size: 13pt; letter-spacing: .2px; border-bottom: 3px solid ${LARANJA}; padding-bottom: 6px; margin-bottom: 18px; }
  h1 { font-size: 22pt; line-height: 1.2; margin: 0 0 12px; }
  h2 { font-size: 15pt; color: ${LARANJA}; margin: 22px 0 8px; break-after: avoid; }
  h3 { font-size: 12pt; margin: 16px 0 6px; break-after: avoid; }
  p { margin: 0 0 8px; }
  ul, ol { margin: 0 0 10px; padding-left: 22px; } li { margin-bottom: 4px; }
  .copiar { border: 1.5px dashed ${LARANJA}; background: #FFF7ED; border-radius: 8px; padding: 10px 12px; margin: 8px 0 14px; break-inside: avoid; }
  .copiar p:last-child { margin-bottom: 0; }
  .campo { border-bottom: 1.5px solid #888; padding: 0 3px; color: #555; font-size: .92em; }
  .opcional { border: 1px dotted #999; border-radius: 4px; padding: 0 4px; color: #444; }
  .opcional .tag { font-size: .8em; font-weight: 700; color: #888; }
  .quebra { break-after: page; }
  .junto { break-inside: avoid; }
  table { border-collapse: collapse; width: 100%; margin: 6px 0 14px; break-inside: avoid; }
  th, td { border: 1px solid #E5D5C5; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #FFF7ED; }
</style></head><body><div class="marca">Obra Certa · Orçamentos por Voz</div>${corpo}</body></html>`;

const md = fs.readFileSync(entrada, "utf8");
const titulo = (md.match(/^#\s+(.*)$/m)?.[1] ?? "Obra Certa").trim();
const browser = await chromium.launch();
try {
  const p = await browser.newPage();
  await p.setContent(html(markdownParaHtml(md), titulo), { waitUntil: "load" });
  // Conferência a 390 px (telemóvel): PNG=<ficheiro.png> grava a página inteira nessa largura.
  if (process.env.PNG) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.screenshot({ path: process.env.PNG, fullPage: true });
  }
  await p.pdf({
    path: saida,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: `<div style="font-size:8pt;color:#888;width:100%;padding:0 18mm;display:flex;justify-content:space-between;font-family:Arial"><span>${esc(titulo)}</span><span><span class="pageNumber"></span>/<span class="totalPages"></span></span></div>`,
    margin: { top: "18mm", bottom: "18mm", left: "18mm", right: "18mm" },
  });
  console.log(`PDF gravado: ${saida}`);
} finally {
  await browser.close();
}
