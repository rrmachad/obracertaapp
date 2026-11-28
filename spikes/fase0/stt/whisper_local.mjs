// Docs: https://ahmetoner.github.io/whisper-asr-webservice/endpoints/  (imagem onerahmet/openai-whisper-asr-webservice)
// POST {WHISPER_URL}/asr?task=transcribe&language=pt&output=json | multipart: audio_file
// Resposta (output=json): { task, language, duration, text, segments[] }
import { mimeBase, extDeMime, lerJson } from "./util.mjs";

export const nome = "whisper_local";
export const ativo = () => Boolean(process.env.WHISPER_URL);

export async function transcrever(buffer, mime, { signal } = {}) {
  const base = process.env.WHISPER_URL.replace(/\/+$/, "");
  const fd = new FormData();
  fd.append("audio_file", new Blob([buffer], { type: mimeBase(mime) }), `audio.${extDeMime(mime)}`);
  const r = await fetch(`${base}/asr?task=transcribe&language=pt&output=json`, { method: "POST", body: fd, signal });
  const j = await lerJson(r, "whisper_local");
  return { texto: String(j.text ?? "").trim() };
}
