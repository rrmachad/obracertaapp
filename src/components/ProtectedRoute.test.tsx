import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const useAuthMock = vi.fn();
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => useAuthMock() }));

import { ProtectedRoute } from "./ProtectedRoute";

const renderizar = () =>
  render(
    <MemoryRouter>
      <ProtectedRoute>
        <p>app completa</p>
      </ProtectedRoute>
    </MemoryRouter>,
  );

describe("ProtectedRoute", () => {
  const replace = vi.fn();
  beforeEach(() => {
    replace.mockClear();
    vi.stubGlobal("location", { ...window.location, replace });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("envia para /orcamentos/ quem tem escopo orcamentos e não mostra a app", () => {
    useAuthMock.mockReturnValue({ user: { id: "1", app_metadata: { escopo: "orcamentos" } }, loading: false });
    renderizar();
    expect(replace).toHaveBeenCalledWith("/orcamentos/");
    expect(screen.queryByText("app completa")).not.toBeInTheDocument();
  });

  it("deixa passar contas sem escopo", () => {
    useAuthMock.mockReturnValue({ user: { id: "2", app_metadata: {} }, loading: false });
    renderizar();
    expect(replace).not.toHaveBeenCalled();
    expect(screen.getByText("app completa")).toBeInTheDocument();
  });
});
