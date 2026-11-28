// Docs: https://elevenlabs.io/docs/api-reference/speech-to-text/convert
// POST https://api.elevenlabs.io/v1/speech-to-text  | header xi-api-key | multipart: model_id, file, language_code, keyterms…
// Resposta: { language_code, text, words[] }. Modelo: scribe_v2 por omissão; override com ELEVENLABS_STT_MODEL.
// keyterms enviesa para o vocabulário de obra (+20% no preço); desligar com ELEVENLABS_KEYTERMS=0.
import { mimeBase, extDeMime, lerJson } from "./util.mjs";
import { termosChave } from "./vocabulario.mjs";

export const nome = "elevenlabs";
export const ativo = () => Boolean(process.env.ELEVENLABS_API_KEY);

export function montarPedido(buffer, mime, env = process.env) {
  const fd = new FormData();
  fd.append("model_id", env.ELEVENLABS_STT_MODEL || "scribe_v2");
  fd.append("language_code", "pt"); // ISO-639-1; serve PT e BR
  fd.append("tag_audio_events", "false");
  fd.append("no_verbatim", "true"); // tira "hum", "olha", falsos começos
  fd.append("temperature", "0");
  if (env.ELEVENLABS_KEYTERMS !== "0") for (const t of termosChave()) fd.append("keyterms", t);
  fd.append("file", new Blob([buffer], { type: mimeBase(mime) }), `audio.${extDeMime(mime)}`);
  return fd;
}

export async function transcrever(buffer, mime, { signal } = {}) {
  const r = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY },
    body: montarPedido(buffer, mime),
    signal,
  });
  const j = await lerJson(r, "elevenlabs");
  return { texto: String(j.text ?? "").trim() };
}
