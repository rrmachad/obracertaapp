import { beforeEach, describe, expect, it, vi } from "vitest";

let sessao: object | null = { user: { id: "u" } };
let linhas: { product_key: string }[] = [];
const filtros: unknown[] = [];
vi.mock("./supabase", () => {
  const consulta = {
    select: () => consulta,
    in: (_c: string, v: unknown) => (filtros.push(v), consulta),
    eq: () => consulta,
    then: (ok: (r: unknown) => unknown) => Promise.resolve({ data: linhas, error: null }).then(ok),
  };
  return { supabase: { auth: { getSession: async () => ({ data: { session: sessao } }) }, from: () => consulta } };
});
import { obterDireitos, obterEstadoAcesso } from "./acesso";

beforeEach(() => {
  sessao = { user: { id: "u" } };
  filtros.length = 0;
});

describe("obterEstadoAcesso", () => {
  it("procura os três direitos de entrada", async () => {
    linhas = [];
    await obterEstadoAcesso();
    expect(filtros[0]).toEqual(["orcamento_voz", "materiais", "clientes"]);
  });
  it.each([
    [["orcamento_voz"], "ok"],
    [["orcamento_voz", "materiais", "clientes"], "ok"],
    [["materiais"], "extras"],
    [["clientes"], "extras"],
    [["materiais", "clientes"], "extras"],
    [[], "sem_acesso"],
  ])("direitos %j → %s", async (chaves, esperado) => {
    linhas = chaves.map((product_key) => ({ product_key }));
    expect(await obterEstadoAcesso()).toBe(esperado);
  });
  it("sem sessão", async () => {
    sessao = null;
    expect(await obterEstadoAcesso()).toBe("sem_sessao");
  });
});

describe("obterDireitos", () => {
  const comEscopo = (escopo: string) => ({ user: { id: "u", app_metadata: { escopo } } });
  it("só o Diário de Obra (app reembolsada): entra só nas obras e extras, nunca nos orçamentos", async () => {
    sessao = comEscopo("orcamentos");
    linhas = [{ product_key: "diario_obra" }];
    const r = await obterDireitos();
    expect(r.estado).toBe("extras");
    expect(r.estado === "extras" && r.direitos.orcamento).toBe(false);
    expect(r.estado === "extras" && r.direitos.diario).toBe("completo");
  });
  it("só o Diário Essencial: também entra nas obras", async () => {
    sessao = comEscopo("orcamentos");
    linhas = [{ product_key: "diario_obra_lite" }];
    const r = await obterDireitos();
    expect(r.estado).toBe("extras");
    expect(r.estado === "extras" && r.direitos.diario).toBe("essencial");
  });
  it("com o Orçamentos por Voz: ok", async () => {
    sessao = comEscopo("orcamentos");
    linhas = [{ product_key: "orcamento_voz" }, { product_key: "diario_obra" }];
    expect((await obterDireitos()).estado).toBe("ok");
  });
  it("sem nada: sem acesso", async () => {
    sessao = comEscopo("orcamentos");
    linhas = [];
    expect((await obterDireitos()).estado).toBe("sem_acesso");
  });
});
