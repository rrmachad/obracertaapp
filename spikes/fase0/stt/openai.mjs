// Docs: https://developers.openai.com/api/reference/resources/audio/subresources/transcriptions/methods/create
// POST https://api.openai.com/v1/audio/transcriptions | Authorization: Bearer | multipart: file, model, language, response_format
// gpt-4o-mini-transcribe só suporta response_format=json. Resposta: { text, usage }.
import { mimeBase, extDeMime, lerJson } from "./util.mjs";

export const nome = "openai";
export const ativo = () => Boolean(process.env.OPENAI_API_KEY);

export async function transcrever(buffer, mime, { signal } = {}) {
  const fd = new FormData();
  fd.append("model", process.env.OPENAI_STT_MODEL || "gpt-4o-mini-transcribe");
  fd.append("language", "pt");
  fd.append("response_format", "json");
  fd.append("file", new Blob([buffer], { type: mimeBase(mime) }), `audio.${extDeMime(mime)}`);
  const r = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: fd,
    signal,
  });
  const j = await lerJson(r, "openai");
  return { texto: String(j.text ?? "").trim() };
}
