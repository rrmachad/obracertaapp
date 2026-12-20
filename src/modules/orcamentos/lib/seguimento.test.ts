import { beforeEach, describe, expect, it } from "vitest";
import { diasDesde, guardarDiasSeguimento, lerDiasSeguimento, mensagemSeguimento, precisaSeguimento, SEGUIMENTO_DIAS_PADRAO } from "./seguimento";

const hoje = new Date(2026, 11, 20, 18);

describe("seguimento dos orçamentos sem resposta", () => {
  beforeEach(() => localStorage.clear());

  it("3 dias por defeito, editável e guardado", () => {
    expect(lerDiasSeguimento()).toBe(SEGUIMENTO_DIAS_PADRAO);
    expect(SEGUIMENTO_DIAS_PADRAO).toBe(3);
    guardarDiasSeguimento(7);
    expect(lerDiasSeguimento()).toBe(7);
    localStorage.setItem("oc.seguimentoDias", "lixo");
    expect(lerDiasSeguimento()).toBe(3);
  });

  it("conta dias de calendário", () => {
    expect(diasDesde("2026-12-17T23:30:00", hoje)).toBe(3);
    expect(diasDesde("2026-12-20T08:00:00", hoje)).toBe(0);
  });

  it("só os enviados há N dias ou mais", () => {
    expect(precisaSeguimento({ estado: "enviado", enviado_em: "2026-12-17T10:00:00" }, 3, hoje)).toBe(true);
    expect(precisaSeguimento({ estado: "enviado", enviado_em: "2026-12-18T10:00:00" }, 3, hoje)).toBe(false);
    expect(precisaSeguimento({ estado: "aprovado", enviado_em: "2026-12-01T10:00:00" }, 3, hoje)).toBe(false);
    expect(precisaSeguimento({ estado: "enviado", enviado_em: null }, 3, hoje)).toBe(false);
  });

  it("mensagem com nome, número, valor e validade (se ainda válido)", () => {
    const m = mensagemSeguimento({ cliente_nome: "Ana Silva", numero: 4, total: 664.2, valido_ate: "2027-01-18", profissional: "Paulo Matos" }, hoje);
    expect(m).toBe(
      "Olá Ana,\nenvio só um lembrete do orçamento n.º 4, no valor de 664,20 €.\nContinua válido até 18/01/2027.\nJá teve oportunidade de ver? Se tiver alguma dúvida ou quiser ajustar alguma coisa, diga.\nPaulo Matos",
    );
    expect(mensagemSeguimento({ cliente_nome: "", total: 100, valido_ate: "2026-12-01", profissional: "" }, hoje)).not.toContain("válido");
  });
});
