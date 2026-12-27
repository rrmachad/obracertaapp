// Fornecedores reais da voz: ElevenLabs Scribe (transcrição), Claude Haiku pela API Mart (extração)
// e Supabase (sessão, direito de acesso e catálogo). Chaves só por variável de ambiente.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ServicoCatalogo } from "./voz.js";
import { UNIDADES } from "./voz.js";

export interface ConfigVoz {
  elevenlabsApiKey: string;
  elevenlabsModelo: string;
  apimartApiKey: string;
  apimartBase: string;
  modeloExtracao: string;
}

const TEMPO_MAX_MS = 20_000;

function comTempo(ms: number): AbortSignal {
  return AbortSignal.timeout(ms);
}

// Termos de obra que ajudam o Scribe a acertar (vocabulário de Portugal e do Brasil).
const TERMOS = [
  "reboco", "estuque", "pladur", "barramento", "azulejo", "cerâmico", "betonilha", "capoto", "roço", "roços",
  "metros quadrados", "metros lineares", "sanita", "base de duche", "termoacumulador", "esquentador", "caleira",
  "picagem", "chapisco", "emboço", "massame", "soalho", "flutuante", "rodapé", "tomada", "ponto de luz",
];

export function criarTranscritorElevenLabs(cfg: ConfigVoz) {
  return async function transcrever(audio: Buffer, tipo: string): Promise<string> {
    const form = new FormData();
    form.append("model_id", cfg.elevenlabsModelo);
    form.append("language_code", "por");
    form.append("tag_audio_events", "false");
    for (const t of TERMOS) form.append("keyterms", t);
    const ext = tipo.includes("mp4") || tipo.includes("aac") || tipo.includes("m4a") ? "m4a" : tipo.includes("ogg") ? "ogg" : "webm";
    form.append("file", new Blob([new Uint8Array(audio)], { type: tipo || "audio/webm" }), `fala.${ext}`);
    let r = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
      method: "POST",
      headers: { "xi-api-key": cfg.elevenlabsApiKey },
      body: form,
      signal: comTempo(TEMPO_MAX_MS),
    });
    if (r.status === 400 || r.status === 422) {
      // Modelos sem suporte a keyterms: repete sem eles.
      const simples = new FormData();
      for (const [k, v] of form.entries()) if (k !== "keyterms") simples.append(k, v);
      r = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
        method: "POST",
        headers: { "xi-api-key": cfg.elevenlabsApiKey },
        body: simples,
        signal: comTempo(TEMPO_MAX_MS),
      });
    }
    if (!r.ok) throw new Error(`elevenlabs ${r.status}`);
    const j = (await r.json()) as { text?: string };
    return j.text ?? "";
  };
}

export function promptExtracao(catalogo: ServicoCatalogo[]): string {
  const linhas = catalogo.map((s) => `${s.chave} | ${s.nome} | ${s.unidade_padrao} | ${s.sinonimos.slice(0, 8).join("; ")}`);
  return [
    "És um assistente de orçamentos de obra em Portugal. Recebes o que um profissional disse ao telemóvel",
    "(sotaque de Portugal ou do Brasil) e devolves os serviços com quantidade, unidade e preço, e o nome do cliente, chamando a ferramenta registar_servicos.",
    "Regras:",
    "- Escolhe a chave do catálogo que melhor corresponde (usa os sinónimos). Se nenhuma servir, chave null e uma descrição curta em pt-PT.",
    "- quantidade: só o número dito (\"quarenta metros\" = 40; \"dois e meio\" = 2.5). Se não foi dita, null. Nunca inventes números.",
    "- unidade: m², m, un, hora, dia ou vg. \"metros quadrados\"/\"metros\" de área = m²; \"metros lineares\" = m; peças = un.",
    "- Preços ditos não são quantidades. Se o profissional disser o preço por unidade (\"a 12 euros o metro\", \"8 euros o metro quadrado\"), preco_unitario = 12. Se disser o preço do serviço todo (\"500 euros pela pintura\"), preco_total = 500. Se não disser preço, ambos null. Nunca inventes preços.",
    "- cliente_nome: o nome do cliente, se foi dito (\"orçamento para o senhor António Ferreira\" = \"António Ferreira\"), sem títulos como senhor, dona ou doutor. Se não foi dito, null.",
    "- incluido: os passos que o profissional disse que fazem parte de um serviço (\"com proteção do chão e lixagem\" = [\"Proteção do chão\", \"Lixagem\"]), no item desse serviço, com as palavras dele. Se não disse passos, lista vazia. Nunca acrescentes passos que não foram ditos nem os que ele disse que ficam de fora (\"sem lixar\").",
    "- Preparação, proteção, limpeza e acabamento ditos junto de um serviço (tapar buracos, lixar, proteger o chão, limpar no fim) e sem medida nem preço próprios são passos desse serviço, mesmo que apareçam nos sinónimos do catálogo. Com medida ou preço próprios (\"lixar 20 metros\", \"tapar buracos, 50 euros\"), ou ditos sozinhos, são um item à parte e não entram em incluido.",
    "- Um trabalho diferente dito sem medida (\"pintar 40 metros e pôr rodapé\") continua a ser um item à parte, com quantidade null.",
    "- Vários serviços na mesma fala = vários itens, pela ordem em que foram ditos.",
    "",
    "Catálogo (chave | nome | unidade | sinónimos):",
    ...linhas,
  ].join("\n");
}

export const FERRAMENTA = {
  name: "registar_servicos",
  description: "Regista os serviços que o profissional disse.",
  input_schema: {
    type: "object",
    properties: {
      itens: {
        type: "array",
        items: {
          type: "object",
          properties: {
            chave: { type: ["string", "null"], description: "chave do catálogo ou null" },
            descricao: { type: "string", description: "nome curto do serviço em pt-PT" },
            quantidade: { type: ["number", "null"] },
            unidade: { type: "string", enum: [...UNIDADES] },
            preco_unitario: { type: ["number", "null"], description: "euros por unidade, se foi dito" },
            preco_total: { type: ["number", "null"], description: "euros pelo serviço todo, se foi dito sem ser por unidade" },
            incluido: { type: "array", items: { type: "string" }, description: "passos ditos para este serviço, com as palavras do profissional; vazio se não disse nenhum" },
          },
          required: ["chave", "descricao", "quantidade", "unidade", "preco_unitario", "preco_total", "incluido"],
        },
      },
      cliente_nome: { type: ["string", "null"], description: "nome do cliente, se foi dito" },
    },
    required: ["itens", "cliente_nome"],
  },
} as const;

export function criarExtratorApiMart(cfg: ConfigVoz) {
  return async function extrair(texto: string, catalogo: ServicoCatalogo[]): Promise<unknown> {
    const r = await fetch(`${cfg.apimartBase}/v1/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apimartApiKey}`,
        "x-api-key": cfg.apimartApiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: cfg.modeloExtracao,
        max_tokens: 2048,
        temperature: 0,
        system: promptExtracao(catalogo),
        tools: [FERRAMENTA],
        tool_choice: { type: "tool", name: FERRAMENTA.name },
        messages: [{ role: "user", content: `Fala transcrita: «${texto.slice(0, 2000)}»` }],
      }),
      signal: comTempo(TEMPO_MAX_MS),
    });
    if (!r.ok) throw new Error(`apimart ${r.status}`);
    const j = (await r.json()) as { content?: { type: string; input?: unknown; text?: string }[] };
    const uso = j.content?.find((c) => c.type === "tool_use");
    if (uso?.input) return uso.input;
    // Reserva: alguns proxies devolvem o JSON em texto.
    const txt = j.content?.find((c) => c.type === "text")?.text ?? "";
    const m = txt.match(/\{[\s\S]*\}/);
    return m ? JSON.parse(m[0]) : { itens: [] };
  };
}

export function criarAcessoSupabase(url: string, chaveSecreta: string, cliente?: SupabaseClient) {
  const sb = cliente ?? createClient(url, chaveSecreta, { auth: { persistSession: false, autoRefreshToken: false } });
  let cache: { em: number; dados: ServicoCatalogo[] } | null = null;
  return {
    async utilizadorComAcesso(token: string): Promise<string | null> {
      const { data, error } = await sb.auth.getUser(token);
      if (error || !data.user) return null;
      const { data: tem, error: e2 } = await sb.rpc("has_entitlement", { uid: data.user.id, key: "orcamento_voz" });
      if (e2) throw new Error(`has_entitlement: ${e2.message}`);
      return tem ? data.user.id : null;
    },
    async catalogo(): Promise<ServicoCatalogo[]> {
      if (cache && Date.now() - cache.em < 10 * 60 * 1000) return cache.dados;
      const { data, error } = await sb.from("servicos_ref").select("chave, nome, unidade_padrao, sinonimos").eq("ativo", true).order("ordem");
      if (error) throw new Error(`catálogo: ${error.message}`);
      cache = { em: Date.now(), dados: (data ?? []) as ServicoCatalogo[] };
      return cache.dados;
    },
  };
}
