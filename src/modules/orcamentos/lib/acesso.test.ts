import { beforeEach, describe, expect, it, vi } from "vitest";

let sessao: object | null = { user: { id: "u" } };
let linhas: { product_key: string }[] = [];
const filtros: unknown[] = [];
vi.mock("./supabase", () => {
  const consulta = {
    select: () => consulta,
    in: (_c: string, v: unknown) => (filtros.push(v), consulta),
    eq: () => Promise.resolve({ data: linhas, error: null }),
  };
  return { supabase: { auth: { getSession: async () => ({ data: { session: sessao } }) }, from: () => consulta } };
});
import { obterEstadoAcesso } from "./acesso";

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
