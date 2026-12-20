import { useEffect } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./layout/Layout";
import ModuloRoute from "./ModuloRoute";
import Editor from "./pages/Editor";
import Entrar from "./pages/Entrar";
import Legal from "./pages/Legal";
import Lista from "./pages/Lista";
import Mensagens from "./pages/Mensagens";
import NaoEncontrado from "./pages/NaoEncontrado";
import Perfil from "./pages/Perfil";
import Vendas from "./pages/Vendas";
import { injetarRastreio, lerConsentimento } from "./lib/rastreio";

// CashFlow em todas as páginas do módulo, mas só com consentimento já dado (o aviso aparece na página de vendas).
const RastreioConsentido = () => {
  useEffect(() => {
    if (lerConsentimento() === "aceite") injetarRastreio();
  }, []);
  return null;
};

// Sem sessão: a raiz mostra a página de vendas; os outros ecrãs do produto pedem para entrar.
const SemSessao = () => (useLocation().pathname === "/" ? <Vendas /> : <Navigate to="/entrar" replace />);

// O módulo vive em /orcamentos; o servidor devolve orcamentos.html para qualquer sub-caminho.
// A página de vendas ocupa o ecrã todo (tem o seu próprio topo e rodapé), por isso fica fora do Layout.
// Os ecrãs do produto partilham uma só verificação de acesso (a rota-mãe não é desmontada ao navegar).
const App = () => (
  <BrowserRouter basename="/orcamentos">
    <RastreioConsentido />
    <Routes>
      <Route
        element={
          <ModuloRoute moldura={Layout} semSessao={<SemSessao />}>
            <Outlet />
          </ModuloRoute>
        }
      >
        <Route index element={<Lista />} />
        <Route path="o/:id" element={<Editor />} />
        <Route path="perfil" element={<Perfil />} />
        <Route path="mensagens" element={<Mensagens />} />
      </Route>
      <Route path="/novo" element={<Navigate to="/o/novo" replace />} />
      <Route path="/conhecer" element={<Vendas />} />
      <Route path="/privacidade" element={<Legal pagina="privacidade" />} />
      <Route path="/termos" element={<Legal pagina="termos" />} />
      <Route path="/reembolso" element={<Legal pagina="reembolso" />} />
      <Route
        path="/entrar"
        element={
          <Layout>
            <Entrar />
          </Layout>
        }
      />
      <Route
        path="*"
        element={
          <Layout>
            <NaoEncontrado />
          </Layout>
        }
      />
    </Routes>
  </BrowserRouter>
);

export default App;
