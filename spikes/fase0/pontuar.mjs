// Uso: node pontuar.mjs <pasta-de-dados | resultados.json>
// Compara os itens extraídos por cada fornecedor com o "esperado" de frases.mjs.
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { FRASES } from "./frases.mjs";

const POR_ID = new Map(FRASES.map((f) => [f.id, f]));

// Um item extraído corresponde a um esperado? (chave igual, quantidade ±1%, unidade igual.)
// Se a quantidade esperada é null: exige quantidade null e ignora a unidade.
export function itemCorresponde(esp, got) {
  if (!esp || !got) return false;
  if ((esp.servico_chave ?? null) !== (got.servico_chave ?? null)) return false;
  const eq = esp.quantidade ?? null;
  const gq = got.quantidade ?? null;
  if (eq === null) return gq === null;
  if (gq === null || typeof gq !== "number") return false;
  const tol = Math.abs(eq) * 0.01;
  if (Math.abs(gq - eq) > tol) return false;
  return (esp.unidade ?? null) === (got.unidade ?? null);
}

// Emparelhamento independente da ordem (cada extraído só serve um esperado).
export function contarCorretos(esperado, itens) {
  const usados = new Set();
  let certos = 0;
  for (const e of esperado) {
    const idx = (itens || []).findIndex((g, k) => !usados.has(k) && itemCorresponde(e, g));
    if (idx >= 0) {
      usados.add(idx);
      certos++;
    }
  }
  return certos;
}

// Frase totalmente correta: todos os esperados encontrados e sem itens a mais.
export function fraseCorreta(esperado, itens) {
  const n = (itens || []).length;
  return contarCorretos(esperado, itens) === esperado.length && n === esperado.length;
}

export function mediana(v) {
  if (!v.length) return null;
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function percentil(v, p) {
  if (!v.length) return null;
  const s = [...v].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
}

export function pontuar(resultados) {
  const grupos = new Map(); // "fornecedor|falante" -> acumuladores
  for (const r of resultados) {
    const f = POR_ID.get(r.frase);
    if (!f) continue; // frases livres não pontuam
    for (const p of r.provedores || []) {
      if (p.erro === "sem chave") continue;
      const chave = `${p.nome}|${r.falante}`;
      const g = grupos.get(chave) ?? { nome: p.nome, falante: r.falante, frases: 0, frasesOk: 0, itensEsp: 0, itensOk: 0, stt: [], ext: [], total: [], falhas: 0 };
      grupos.set(chave, g);
      g.frases++;
      g.itensEsp += f.esperado.length;
      if (!p.ok) {
        g.falhas++;
        continue;
      }
      g.itensOk += contarCorretos(f.esperado, p.itens);
      if (fraseCorreta(f.esperado, p.itens)) g.frasesOk++;
      g.stt.push(p.ms_stt);
      if (p.ms_extracao) g.ext.push(p.ms_extracao);
      g.total.push(p.ms_stt + (p.ms_extracao || 0));
    }
  }
  return [...grupos.values()]
    .map((g) => ({
      fornecedor: g.nome,
      falante: g.falante,
      frases: g.frases,
      falhas_stt: g.falhas,
      pct_frases_ok: +((100 * g.frasesOk) / g.frases).toFixed(1),
      pct_itens_ok: g.itensEsp ? +((100 * g.itensOk) / g.itensEsp).toFixed(1) : 0,
      stt_mediana_ms: mediana(g.stt),
      stt_p90_ms: percentil(g.stt, 90),
      extracao_mediana_ms: mediana(g.ext),
      total_mediana_ms: mediana(g.total),
    }))
    .sort((a, b) => a.fornecedor.localeCompare(b.fornecedor) || a.falante.localeCompare(b.falante));
}

export async function carregar(alvo) {
  const info = await stat(alvo);
  if (info.isDirectory()) {
    const lista = [];
    for (const f of (await readdir(alvo)).filter((x) => x.endsWith(".json"))) {
      try {
        lista.push(JSON.parse(await readFile(path.join(alvo, f), "utf8")));
      } catch {
        /* ignora */
      }
    }
    return lista;
  }
  const j = JSON.parse(await readFile(alvo, "utf8"));
  return Array.isArray(j) ? j : [j];
}

async function main() {
  const alvo = process.argv[2];
  if (!alvo) {
    console.error("Uso: node pontuar.mjs <pasta-de-dados | resultados.json>");
    process.exit(1);
  }
  const resultados = await carregar(alvo);
  const linhas = pontuar(resultados);
  console.log(`${resultados.length} resultados lidos.`);
  if (!linhas.length) return console.log("Nada para pontuar (sem frases do guião ou sem chaves configuradas).");
  console.table(linhas);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
