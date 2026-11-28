// Docs: https://developers.deepgram.com/docs/pre-recorded-audio  e  https://developers.deepgram.com/docs/models-languages-overview
// POST https://api.deepgram.com/v1/listen?model=nova-3&language=... | Authorization: Token <key> | corpo = áudio em bruto
// Resposta: results.channels[0].alternatives[0].transcript
// Língua: nova-3 lista "pt", "pt-BR" e "pt-PT". "multi" NÃO está listado para o nova-3 geral.
// Escolha: "pt" (genérico, cobre as duas variantes). Override com DEEPGRAM_LANGUAGE (ex.: pt-PT / pt-BR).
import { mimeBase, lerJson } from "./util.mjs";

export const nome = "deepgram";
export const ativo = () => Boolean(process.env.DEEPGRAM_API_KEY);

export async function transcrever(buffer, mime, { signal } = {}) {
  const q = new URLSearchParams({
    model: "nova-3",
    language: process.env.DEEPGRAM_LANGUAGE || "pt",
    smart_format: "true",
  });
  const r = await fetch(`https://api.deepgram.com/v1/listen?${q}`, {
    method: "POST",
    headers: { Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`, "Content-Type": mimeBase(mime) },
    body: buffer,
    signal,
  });
  const j = await lerJson(r, "deepgram");
  return { texto: String(j?.results?.channels?.[0]?.alternatives?.[0]?.transcript ?? "").trim() };
}
