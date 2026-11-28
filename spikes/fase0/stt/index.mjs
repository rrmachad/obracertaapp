import * as elevenlabs from "./elevenlabs.mjs";
import * as openai from "./openai.mjs";
import * as deepgram from "./deepgram.mjs";
import * as whisper_local from "./whisper_local.mjs";
import * as apimart_whisper from "./apimart_whisper.mjs";

export const FORNECEDORES = [apimart_whisper, elevenlabs, openai, deepgram, whisper_local];
