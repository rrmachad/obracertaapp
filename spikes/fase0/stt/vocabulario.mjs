// Vocabulário de obra para enviesar a transcrição (ElevenLabs "keyterms").
// Regras da ElevenLabs: até 50 caracteres e 5 palavras por termo, sem < > { } [ ] \ ;
// acima de 100 termos cobram no mínimo 20 s por pedido — por isso ficamos abaixo de 100.
import { CATALOGO } from "../catalogo.mjs";

const EXTRA = ["metros quadrados", "metros lineares", "metros cúbicos", "unidades", "casa de banho", "banheiro", "cozinha", "sala", "quarto", "varanda"];
const PROIBIDOS = /[<>{}\[\]\\]/;

export function termosChave(limite = 99) {
  const vistos = new Set();
  const out = [];
  const juntar = (t) => {
    const s = String(t).trim();
    const k = s.toLowerCase();
    if (!s || vistos.has(k) || s.length > 50 || s.split(/\s+/).length > 5 || PROIBIDOS.test(s)) return;
    vistos.add(k);
    out.push(s);
  };
  // 1.ª passagem: nome e primeiros sinónimos de cada serviço; 2.ª: mais sinónimos até ao limite.
  for (const c of CATALOGO) { juntar(c.nome.replace(/\s*\(.*\)/, "")); (c.sinonimos || []).slice(0, 2).forEach(juntar); }
  EXTRA.forEach(juntar);
  for (const c of CATALOGO) (c.sinonimos || []).slice(2).forEach(juntar);
  return out.slice(0, limite);
}
