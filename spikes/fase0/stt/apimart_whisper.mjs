// Docs: https://docs.apimart.ai/en/api-reference/audios/whisper-1
// POST https://api.apimart.ai/v1/audio/transcriptions | Authorization: Bearer | multipart: file, model, language, response_format
// Formatos aceites: mp3, mp4, mpeg, mpga, m4a, wav, webm. Limite 25 MB. Único modelo de transcrição na API Mart: whisper-1.
// Atenção: a OpenAI anunciou o fim do whisper-1 em 26/02/2027.
import { mimeBase, extDeMime, lerJson } from "./util.mjs";

// A API Mart recusa ficheiros .webm com um 403 enganador ("This model couldn't complete your
// request right now"), apesar de a doc listar webm (testado em 28/11/2026). O mesmo áudio
// Opus enviado como .ogg é aceite — o Chrome do Android grava em webm/opus.
export function ficheiroAceite(buffer, mime) {
  const ext = extDeMime(mime);
  if (ext === "webm") return [new Blob([buffer], { type: "audio/ogg" }), "audio.ogg"];
  return [new Blob([buffer], { type: mimeBase(mime) }), `audio.${ext}`];
}

export const nome = "apimart-whisper";
export const ativo = () => Boolean(process.env.APIMART_API_KEY);

export async function transcrever(buffer, mime, { signal } = {}) {
  const base = process.env.APIMART_BASE_URL || "https://api.apimart.ai";
  const fd = new FormData();
  fd.append("model", process.env.APIMART_STT_MODEL || "whisper-1");
  fd.append("language", "pt");
  fd.append("response_format", "json");
  // Vocabulário de obra ajuda o Whisper (máx. 224 tokens).
  fd.append("prompt", "Orçamento de obra: reboco, estuque, pladur, drywall, azulejo, betão, casa de banho, banheiro, metros quadrados, metros lineares.");
  fd.append("file", ...ficheiroAceite(buffer, mime));
  const r = await fetch(`${base}/v1/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.APIMART_API_KEY}` },
    body: fd,
    signal,
  });
  const j = await lerJson(r, "apimart-whisper");
  return { texto: String(j.text ?? "").trim() };
}
