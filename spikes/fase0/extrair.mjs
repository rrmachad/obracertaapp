// Extração de itens a partir da transcrição, com Claude (structured outputs).
// SDK instalado (@anthropic-ai/sdk 1.14.x): messages.create aceita
// output_config: { effort, format: { type: "json_schema", schema } } — confirmado em
// node_modules/@anthropic-ai/sdk/resources/messages/messages.d.ts (OutputConfig / JSONOutputFormat).
import Anthropic from "@anthropic-ai/sdk";
import { CATALOGO, CHAVES, UNIDADES } from "./catalogo.mjs";

export const MODELO = "claude-haiku-5-5";

const anulavel = (s) => ({ anyOf: [s, { type: "null" }] });

export const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["itens", "nao_entendido"],
  properties: {
    itens: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["servico_chave", "descricao", "quantidade", "unidade", "confianca"],
        properties: {
          servico_chave: anulavel({ type: "string", enum: CHAVES }),
          descricao: { type: "string" },
          quantidade: anulavel({ type: "number" }),
          unidade: anulavel({ type: "string", enum: UNIDADES }),
          confianca: { type: "string", enum: ["alta", "media", "baixa"] },
        },
      },
    },
    nao_entendido: anulavel({ type: "string" }),
  },
};

function linhaCatalogo(c) {
  return `- ${c.chave} | ${c.nome} | unidade padrão: ${c.unidade_padrao} | sinónimos: ${c.sinonimos.join("; ")}`;
}

// Estável entre chamadas (cache de prompt).
export const SYSTEM = `És um assistente que ajuda pedreiros e empreiteiros em Portugal a fazer orçamentos.
Recebes a transcrição (texto) de uma frase falada em português europeu ou brasileiro, possivelmente com erros de reconhecimento de voz. Extrai a lista de serviços com a quantidade e a unidade.

Catálogo de serviços (usa SEMPRE a chave exata; se nenhum serviço servir, servico_chave = null e descreve o serviço em "descricao"):
${CATALOGO.map(linhaCatalogo).join("\n")}

Unidades permitidas: m2 (metro quadrado), m (metro linear), m3 (metro cúbico), un (unidade), h (hora), dia, vg (verba global).

Regras:
1. "metros" sozinho para um serviço de superfície (reboco, estuque, pintura, azulejo, pavimento, pladur, teto falso, capoto, impermeabilização, isolamento, telhado…) significa m2.
2. "metros lineares", rodapé, tubagem, canalização, bancada significam m.
3. "metros cúbicos", betão, entulho significam m3.
4. Os números podem vir por extenso ("quarenta", "vinte e cinco", "doze e meio", "três vírgula cinco") ou em dígitos. Converte para número (12,5 -> 12.5).
5. Uma frase pode ter vários serviços: devolve um item por serviço, pela ordem em que foram ditos.
6. Nunca inventes uma quantidade que não foi dita: usa quantidade = null (e unidade = null se também não der para saber).
7. Ignora palavras de enchimento ("olha", "pronto", "então", "mais ou menos", "uns").
8. Aceita vocabulário brasileiro e português europeu (drywall = pladur, banheiro = casa de banho, concreto = betão, emboço = reboco, forro = teto falso, encanamento = tubagem).
9. "confianca": "alta" se o serviço e a quantidade são claros; "media" se houve alguma dúvida; "baixa" se estás a adivinhar.
10. Se parte da frase não for compreensível, descreve-a em "nao_entendido"; caso contrário nao_entendido = null.
Responde apenas com o JSON do esquema.`;

// Interpreta a resposta da API (função pura, testável sem rede).
export function interpretarResposta(msg) {
  if (!msg || typeof msg !== "object") return { ok: false, erro: "resposta vazia" };
  if (msg.stop_reason === "refusal") return { ok: false, erro: "o modelo recusou o pedido (refusal)" };
  if (msg.stop_reason === "max_tokens") return { ok: false, erro: "resposta cortada (max_tokens)" };
  const bloco = Array.isArray(msg.content) ? msg.content.find((b) => b && b.type === "text") : null;
  if (!bloco) return { ok: false, erro: "sem bloco de texto na resposta" };
  let dados;
  try {
    dados = JSON.parse(bloco.text);
  } catch {
    return { ok: false, erro: "JSON inválido na resposta" };
  }
  if (!dados || !Array.isArray(dados.itens)) return { ok: false, erro: "JSON sem lista de itens" };
  return { ok: true, itens: dados.itens, nao_entendido: dados.nao_entendido ?? null };
}

// Via de acesso ao Claude. Prioridade: API Mart (APIMART_API_KEY, endpoint Messages nativo
// em https://api.apimart.ai — ver https://apimart.ai/model/llm/claude); senão, Anthropic direto.
export function configCliente(env = process.env) {
  if (env.APIMART_API_KEY) return { via: "apimart", apiKey: env.APIMART_API_KEY, baseURL: env.APIMART_BASE_URL || "https://api.apimart.ai" };
  if (env.ANTHROPIC_API_KEY) return { via: "anthropic", apiKey: env.ANTHROPIC_API_KEY };
  return null;
}

let clientePadrao = null;
function obterCliente() {
  const cfg = configCliente();
  if (!cfg) return null;
  clientePadrao ??= new Anthropic({ apiKey: cfg.apiKey, ...(cfg.baseURL ? { baseURL: cfg.baseURL } : {}) });
  return clientePadrao;
}

export async function extrair(texto, { client } = {}) {
  const c = client ?? obterCliente();
  if (!c) return { ok: false, erro: "sem chave APIMART_API_KEY nem ANTHROPIC_API_KEY" };
  try {
    // Sem temperature/top_p/top_k/thinking/prefill (dão 400 neste modelo).
    const msg = await c.messages.create({
      model: MODELO,
      max_tokens: 1024,
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: texto }],
    });
    return interpretarResposta(msg);
  } catch (e) {
    return { ok: false, erro: `erro da API: ${String(e?.message ?? e).slice(0, 300)}` };
  }
}
