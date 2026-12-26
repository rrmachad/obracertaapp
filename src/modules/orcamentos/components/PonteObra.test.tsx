import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Direitos } from "../lib/acesso";
import { novoOrcamento, PERFIL_VAZIO, type Orcamento } from "../lib/dados";
import { DireitosContexto } from "../lib/direitos";

const comecar = vi.fn();
let ofertaLigada = true;
vi.mock("../lib/ofertaDiario", () => ({ useOfertaDiario: () => ofertaLigada }));
vi.mock("../lib/diario", async (orig) => {
  const real = await orig<typeof import("../lib/diario")>();
  return { ...real, comecarObraDoOrcamento: (o: unknown) => comecar(o) };
});

import PonteObra, { useOfertaNaPonte } from "./PonteObra";
import { LimiteEssencial, nomeObraDoOrcamento } from "../lib/diario";

const orc = (extra: Partial<Orcamento> = {}): Orcamento => ({
  ...novoOrcamento(PERFIL_VAZIO),
  id: "o1",
  numero: 7,
  cliente_nome: "D. Ana",
  local_obra: "Ovar",
  estado: "aprovado",
  ...extra,
});

function montar(o: Orcamento, diario: Direitos["diario"]) {
  return render(
    <MemoryRouter>
      <DireitosContexto.Provider value={{ direitos: { orcamento: true, diario }, reler: () => {} }}>
        <Routes>
          <Route path="/" element={<PonteObra orc={o} />} />
          <Route path="/obras/:id" element={<p>ecrã da obra</p>} />
          <Route path="/obras" element={<p>lista de obras</p>} />
        </Routes>
      </DireitosContexto.Provider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  comecar.mockReset();
});

describe("nomeObraDoOrcamento", () => {
  it("junta cliente e local, ou usa o número", () => {
    expect(nomeObraDoOrcamento({ cliente_nome: " D. Ana ", local_obra: "Ovar" })).toBe("D. Ana · Ovar");
    expect(nomeObraDoOrcamento({ cliente_nome: "", local_obra: "", numero: 3 })).toBe("Orçamento n.º 3");
  });
});

describe("PonteObra", () => {
  it("só aparece em orçamentos aprovados", () => {
    montar(orc({ estado: "enviado" }), "completo");
    expect(screen.queryByTestId("ponte-obra")).toBeNull();
  });

  it("sem Diário leva à oferta", () => {
    ofertaLigada = true;
    montar(orc(), null);
    expect(screen.getByText("Conhecer o Diário de Obra").getAttribute("href")).toBe("/obras");
  });

  it("sem Diário e com a oferta desligada (chave DIARIO_OFERTA): não mostra nada", () => {
    ofertaLigada = false;
    montar(orc(), null);
    expect(screen.queryByTestId("ponte-obra")).toBeNull();
    ofertaLigada = true;
  });

  it("com o Diário, a oferta desligada não esconde «Começar a obra»", () => {
    ofertaLigada = false;
    montar(orc(), "completo");
    expect(screen.getByTestId("ponte-obra")).toBeInTheDocument();
    ofertaLigada = true;
  });

  it("já ligado abre a obra", () => {
    montar(orc({ obra_id: "ob9" }), "essencial");
    expect(screen.getByText("Abrir a obra").getAttribute("href")).toBe("/obras/ob9");
  });

  it("começa a obra e abre-a", async () => {
    comecar.mockResolvedValue({ id: "nova" });
    montar(orc(), "completo");
    fireEvent.click(screen.getByText("Começar a obra"));
    expect(await screen.findByText("ecrã da obra")).toBeInTheDocument();
    expect(comecar).toHaveBeenCalledWith({ id: "o1", cliente_nome: "D. Ana", local_obra: "Ovar", numero: 7 });
  });

  it("no limite do Essencial explica e não navega", async () => {
    comecar.mockImplementation(async () => {
      throw new LimiteEssencial();
    });
    montar(orc(), "essencial");
    fireEvent.click(screen.getByText("Começar a obra"));
    await waitFor(() => expect(screen.getByText(/marque a atual como concluída/)).toBeInTheDocument());
    expect(screen.queryByText("ecrã da obra")).toBeNull();
  });
});

describe("useOfertaNaPonte", () => {
  const Sonda = ({ o }: { o: Orcamento | null }) => <p>{useOfertaNaPonte(o) ? "oferta" : "livre"}</p>;
  const ver = (o: Orcamento | null, diario: Direitos["diario"]) => {
    const { container, unmount } = render(
      <DireitosContexto.Provider value={{ direitos: { orcamento: true, diario }, reler: () => {} }}>
        <Sonda o={o} />
      </DireitosContexto.Provider>,
    );
    const r = container.textContent;
    unmount();
    return r;
  };

  it("diz que há oferta só quando a caixa do Diário está mesmo a oferecer", () => {
    ofertaLigada = true;
    expect(ver(orc(), null)).toBe("oferta");
    expect(ver(orc({ estado: "enviado" }), null)).toBe("livre");
    expect(ver(orc({ obra_id: "x" }), null)).toBe("livre");
    expect(ver(orc(), "essencial")).toBe("livre");
    expect(ver(null, null)).toBe("livre");
    ofertaLigada = false;
    expect(ver(orc(), null)).toBe("livre");
    ofertaLigada = true;
  });
});
