// Ajudas partilhadas pelos fornecedores de transcrição.
export function mimeBase(mime) {
  return String(mime || "application/octet-stream").split(";")[0].trim().toLowerCase();
}

export function extDeMime(mime) {
  const m = mimeBase(mime);
  if (m.includes("webm")) return "webm";
  if (m.includes("mp4") || m.includes("m4a")) return "mp4";
  if (m.includes("ogg")) return "ogg";
  if (m.includes("aac")) return "aac";
  if (m.includes("mpeg") || m.includes("mp3")) return "mp3";
  if (m.includes("wav")) return "wav";
  return "bin";
}

export async function lerJson(resp, nome) {
  const corpo = await resp.text();
  if (!resp.ok) throw new Error(`${nome} HTTP ${resp.status}: ${corpo.slice(0, 200)}`);
  try {
    return JSON.parse(corpo);
  } catch {
    throw new Error(`${nome}: resposta não é JSON`);
  }
}
