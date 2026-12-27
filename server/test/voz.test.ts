import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { interpretarVoz, limparCliente, limparIncluido, limparItens, LIMITE_DIARIO, type DepsVoz, type ServicoCatalogo } from "../src/voz.js";
import { promptExtracao } from "../src/vozFornecedores.js";
import { criarManipulador } from "../src/app.js";
import { Limitador } from "../src/limitador.js";
import { EmailMemoria, RepoMemoria } from "./fakes.js";

const CATALOGO: ServicoCatalogo[] = [
  { chave: "pintura_interior", nome: "Pintura interior (paredes e tetos)", unidade_padrao: "m²", sinonimos: ["pintar paredes"] },
  { chave: "rodape", nome: "Assentamento de rodapé", unidade_padrao: "m", sinonimos: ["rodapé"] },
];
const AUDIO = Buffer.alloc(5000, 1);

function deps(extra: Partial<DepsVoz> = {}): DepsVoz & { chamadas: string[] } {
  const chamadas: string[] = [];
  return {
    chamadas,
    utilizadorComAcesso: async (t) => (t === "bom" ? "u1" : t === "outro" ? "u2" : null),
    catalogo: async () => CATALOGO,
    transcrever: async () => {
      chamadas.push("stt");
      return "pintar quarenta metros de paredes e doze metros de rodapé";
    },
    extrair: async () => {
      chamadas.push("llm");
      return { itens: [{ chave: "pintura_interior", descricao: "x", quantidade: 40, unidade: "m²" }, { chave: "rodape", descricao: "rodapé", quantidade: "12", unidade: "m" }] };
    },
    limitador: new Limitador(),
    agora: () => 1_000_000,
    log: () => {},
    ...extra,
  };
}

test("limparItens: só chaves do catálogo, unidade do catálogo, quantidade válida", () => {
  const r = limparItens(
    {
      itens: [
        { chave: "pintura_interior", descricao: "pintar", quantidade: 40, unidade: "un" },
        { chave: "inventada", descricao: "Limpeza de obra", quantidade: -3, unidade: "vg" },
        { chave: null, descricao: "", quantidade: 2, unidade: "un" },
        { chave: null, descricao: "Montar armário", quantidade: "2,5", unidade: "xx" },
        "lixo",
      ],
    },
    CATALOGO,
  );
  assert.deepEqual(r, [
    { chave: "pintura_interior", descricao: "Pintura interior (paredes e tetos)", quantidade: 40, unidade: "m²", preco_unitario: null, preco_total: null },
    { chave: null, descricao: "Limpeza de obra", quantidade: null, unidade: "vg", preco_unitario: null, preco_total: null },
    { chave: null, descricao: "Montar armário", quantidade: 2.5, unidade: "un", preco_unitario: null, preco_total: null },
  ]);
  assert.deepEqual(limparItens(null, CATALOGO), []);
  assert.deepEqual(limparItens({ itens: "x" }, CATALOGO), []);
});

test("interpretarVoz: sessão, acesso, formato e caminho feliz", async () => {
  assert.equal((await interpretarVoz(undefined, AUDIO, "audio/webm", deps())).status, 401);
  assert.equal((await interpretarVoz("Bearer mau", AUDIO, "audio/webm", deps())).status, 403);
  assert.equal((await interpretarVoz("Bearer bom", Buffer.alloc(10), "audio/webm", deps())).status, 400);
  assert.equal((await interpretarVoz("Bearer bom", AUDIO, "text/plain", deps())).status, 415);
  const r = await interpretarVoz("Bearer bom", AUDIO, "audio/mp4", deps());
  assert.equal(r.status, 200);
  assert.equal(r.corpo.texto, "pintar quarenta metros de paredes e doze metros de rodapé");
  assert.deepEqual(r.corpo.itens, [
    { chave: "pintura_interior", descricao: "Pintura interior (paredes e tetos)", quantidade: 40, unidade: "m²", preco_unitario: null, preco_total: null },
    { chave: "rodape", descricao: "Assentamento de rodapé", quantidade: 12, unidade: "m", preco_unitario: null, preco_total: null },
  ]);
  assert.equal(r.corpo.cliente_nome, null);
});

test("limparItens: preço por unidade, total convertido com quantidade, total sem quantidade", () => {
  const r = limparItens(
    {
      itens: [
        { chave: "pintura_interior", descricao: "", quantidade: 40, unidade: "m²", preco_unitario: "7,5", preco_total: null },
        { chave: "rodape", descricao: "", quantidade: 12, unidade: "m", preco_unitario: null, preco_total: 100 },
        { chave: null, descricao: "Desentupir esgoto", quantidade: null, unidade: "vg", preco_unitario: null, preco_total: 150 },
        { chave: null, descricao: "Coisa", quantidade: 1, unidade: "un", preco_unitario: -5, preco_total: "abc" },
      ],
    },
    CATALOGO,
  );
  assert.deepEqual(
    r.map((i) => [i.preco_unitario, i.preco_total]),
    [
      [7.5, null],
      [8.33, null],
      [null, 150],
      [null, null],
    ],
  );
});

test("limparCliente: tira títulos e rejeita lixo", () => {
  assert.equal(limparCliente({ cliente_nome: "o senhor António  Ferreira" }), "António Ferreira");
  assert.equal(limparCliente({ cliente_nome: "Dona Maria da Conceição" }), "Maria da Conceição");
  assert.equal(limparCliente({ cliente_nome: "D. Rosa" }), "Rosa");
  assert.equal(limparCliente({ cliente_nome: "123" }), null);
  assert.equal(limparCliente({ cliente_nome: null }), null);
  assert.equal(limparCliente(null), null);
});

test("interpretarVoz: limite de 100 por utilizador por dia, sem afetar outro utilizador", async () => {
  const d = deps();
  for (let i = 0; i < LIMITE_DIARIO; i++) assert.equal((await interpretarVoz("Bearer bom", AUDIO, "audio/webm", d)).status, 200);
  const r = await interpretarVoz("Bearer bom", AUDIO, "audio/webm", d);
  assert.equal(r.status, 429);
  assert.equal(r.corpo.erro, "limite_diario");
  assert.equal((await interpretarVoz("Bearer outro", AUDIO, "audio/webm", d)).status, 200);
  // Passadas 24 h volta a poder.
  const depois = { ...d, agora: () => 1_000_000 + 24 * 60 * 60 * 1000 + 1 };
  assert.equal((await interpretarVoz("Bearer bom", AUDIO, "audio/webm", depois)).status, 200);
});

test("interpretarVoz: falhas dos fornecedores", async () => {
  const sttFalha = await interpretarVoz("Bearer bom", AUDIO, "audio/webm", deps({ transcrever: async () => { throw new Error("elevenlabs 500"); } }));
  assert.equal(sttFalha.status, 502);
  const d = deps({ transcrever: async () => "  " });
  const vazio = await interpretarVoz("Bearer bom", AUDIO, "audio/webm", d);
  assert.deepEqual(vazio.corpo, { ok: true, texto: "", itens: [], cliente_nome: null });
  assert.deepEqual(d.chamadas, [], "não chama o modelo sem texto");
  const llmFalha = await interpretarVoz("Bearer bom", AUDIO, "audio/webm", deps({ extrair: async () => { throw new Error("apimart 429"); } }));
  assert.equal(llmFalha.status, 200);
  assert.equal(llmFalha.corpo.aviso, "extracao");
  assert.ok(String(llmFalha.corpo.texto).length > 0, "devolve o texto para o profissional escolher à mão");
});

test("prompt inclui o catálogo com chaves e unidades", () => {
  const p = promptExtracao(CATALOGO);
  assert.match(p, /pintura_interior \| Pintura interior \(paredes e tetos\) \| m²/);
  assert.match(p, /Nunca inventes números/);
});

test("rota HTTP: desativada sem chaves, ativa com voz e limite de tamanho", async () => {
  const repo = new RepoMemoria();
  const base = {
    acesso: { repo, email: new EmailMemoria(), limitador: new Limitador(), agora: () => 0, log: () => {} },
    nucleo: { repo, email: new EmailMemoria(), agora: () => new Date(0), log: () => {} },
    hottok: "h",
    hotmartApi: { obterEstadoTransacao: async () => null } as never,
    agora: () => 0,
    log: () => {},
  };
  for (const [voz, esperado] of [[undefined, 404], [deps(), 200]] as const) {
    const s = http.createServer(criarManipulador({ ...base, voz }));
    await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
    const url = `http://127.0.0.1:${(s.address() as AddressInfo).port}/api/orcamentos/voz/interpretar`;
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "audio/webm;codecs=opus", Authorization: "Bearer bom" }, body: AUDIO });
    assert.equal(r.status, esperado);
    if (voz) {
      const j = (await r.json()) as { itens: unknown[] };
      assert.equal(j.itens.length, 2);
      const grande = await fetch(url, { method: "POST", headers: { "Content-Type": "audio/webm", Authorization: "Bearer bom" }, body: Buffer.alloc(5 * 1024 * 1024) });
      assert.equal(grande.status, 413);
    }
    await new Promise<void>((r) => s.close(() => r()));
  }
});

test("interpretarVoz: devolve o nome do cliente dito", async () => {
  const r = await interpretarVoz(
    "Bearer bom",
    AUDIO,
    "audio/webm",
    deps({ extrair: async () => ({ cliente_nome: "senhor Rui Costa", itens: [{ chave: "rodape", descricao: "", quantidade: 10, unidade: "m", preco_unitario: 9, preco_total: null }] }) }),
  );
  assert.equal(r.corpo.cliente_nome, "Rui Costa");
  assert.deepEqual((r.corpo.itens as { preco_unitario: number }[]).map((i) => i.preco_unitario), [9]);
});

test("prompt pede preço e nome do cliente sem inventar", () => {
  const p = promptExtracao(CATALOGO);
  assert.match(p, /preco_unitario/);
  assert.match(p, /cliente_nome/);
  assert.match(p, /Nunca inventes preços/);
});

test("limparIncluido: só passos ditos, com outra forma da palavra, e nunca os negados", () => {
  const fala = "Pintar quarenta metros de parede com proteção do chão e lixagem, duas demãos. Tapar buracos, limpar o pó no fim.";
  assert.deepEqual(limparIncluido(["proteção do chão", "Lixar", "2 demãos", "Tapar os buracos", "Limpar o pó"], fala), ["Proteção do chão", "Lixar", "2 demãos", "Tapar os buracos", "Limpar o pó"]);
  // Inventados pelo modelo: ficam de fora.
  assert.deepEqual(limparIncluido(["Afastar os móveis", "3 demãos", "Remover o entulho", "", 7, "de o a"], fala), []);
  assert.deepEqual(limparIncluido(["Lixar", "Limpar", "Proteger o chão"], "pintar 40 metros sem lixar nem limpar, com proteção do chão"), ["Proteger o chão"]);
  assert.deepEqual(limparIncluido(["Lixar", "Tirar os móveis"], "não inclui tirar os móveis e lixar"), []);
  assert.deepEqual(limparIncluido(["Lixar"], "sem primário com lixagem"), ["Lixar"]);
  assert.deepEqual(limparIncluido("Lixar", fala), []);
  assert.deepEqual(limparIncluido(["Lixar"], ""), []);
});

test("interpretarVoz: passos no serviço certo; o que tem medida continua serviço próprio", async () => {
  const catalogo: ServicoCatalogo[] = [...CATALOGO, { chave: "barramento_parede", nome: "Preparação e barramento de paredes", unidade_padrao: "m²", sinonimos: ["lixar"] }];
  const r = await interpretarVoz("Bearer bom", AUDIO, "audio/mp4", deps({
    catalogo: async () => catalogo,
    transcrever: async () => "pintar quarenta metros com proteção do chão, e barrar vinte metros",
    extrair: async () => ({ itens: [
      { chave: "pintura_interior", descricao: "x", quantidade: 40, unidade: "m²", incluido: ["Proteção do chão", "Limpar no fim"] },
      { chave: "barramento_parede", descricao: "x", quantidade: 20, unidade: "m²", incluido: [] },
    ] }),
  }));
  const itens = r.corpo.itens as { chave: string; quantidade: number; incluido?: string[] }[];
  assert.deepEqual(itens.map((i) => [i.chave, i.quantidade, i.incluido]), [["pintura_interior", 40, ["Proteção do chão"]], ["barramento_parede", 20, undefined]]);
});

test("prompt: passos só ditos, e serviço próprio com medida ou preço", () => {
  const p = promptExtracao(CATALOGO);
  assert.match(p, /Nunca acrescentes passos que não foram ditos/);
  assert.match(p, /Com medida ou preço próprios/);
});
