// Docs: https://elevenlabs.io/docs/api-reference/speech-to-text/convert
// POST https://api.elevenlabs.io/v1/speech-to-text  | header xi-api-key | multipart: model_id, file, language_code
// Resposta: { language_code, text, words[] }. Modelo: scribe_v2 (exemplos da doc); override com ELEVENLABS_STT_MODEL.
import { mimeBase, extDeMime, lerJson } from "./util.mjs";

export const nome = "elevenlabs";
export const ativo = () => Boolean(process.env.ELEVENLABS_API_KEY);

export async function transcrever(buffer, mime, { signal } = {}) {
  const fd = new FormData();
  fd.append("model_id", process.env.ELEVENLABS_STT_MODEL || "scribe_v2");
  fd.append("language_code", "por"); // português (a doc usa códigos ISO; "por" = ISO 639-3)
  fd.append("tag_audio_events", "false");
  fd.append("file", new Blob([buffer], { type: mimeBase(mime) }), `audio.${extDeMime(mime)}`);
  const r = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY },
    body: fd,
    signal,
  });
  const j = await lerJson(r, "elevenlabs");
  return { texto: String(j.text ?? "").trim() };
}
