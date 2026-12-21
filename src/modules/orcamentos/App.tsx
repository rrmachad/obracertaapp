import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./layout/Layout";
import ModuloRoute from "./ModuloRoute";
import Editor from "./pages/Editor";
import AcessoLink from "./pages/AcessoLink";
import Entrar from "./pages/Entrar";
import Legal from "./pages/Legal";
import Lista from "./pages/Lista";
import Materiais from "./pages/Materiais";
import Mensagens from "./pages/Mensagens";
import NaoEncontrado from "./pages/NaoEncontrado";
import Obrigado from "./pages/Obrigado";
import Perfil from "./pages/Perfil";
import Vendas from "./pages/Vendas";

// Sem sessão: a raiz mostra a página de vendas; os outros ecrãs do produto pedem para entrar.
const SemSessao = () => (useLocation().pathname === "/" ? <Vendas /> : <Navigate to="/entrar" replace />);

// O módulo vive em /orcamentos; o servidor devolve orcamentos.html para qualquer sub-caminho.
// A página de vendas ocupa o ecrã todo (tem o seu próprio topo e rodapé), por isso fica fora do Layout.
// Os ecrãs do produto partilham uma só verificação de acesso (a rota-mãe não é desmontada ao navegar).
const App = () => (
  <BrowserRouter basename="/orcamentos">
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
        <Route path="materiais" element={<Materiais />} />
      </Route>
      <Route path="/novo" element={<Navigate to="/o/novo" replace />} />
      <Route path="/conhecer" element={<Vendas />} />
      <Route path="/privacidade" element={<Legal pagina="privacidade" />} />
      <Route path="/termos" element={<Legal pagina="termos" />} />
      <Route path="/reembolso" element={<Legal pagina="reembolso" />} />
      {/* Página de obrigado externa da Hotmart (produto 9109377). Os parâmetros que a Hotmart junta são ignorados. */}
      <Route
        path="/obrigado"
        element={
          <Layout>
            <Obrigado />
          </Layout>
        }
      />
      <Route
        path="/acesso"
        element={
          <Layout>
            <AcessoLink />
          </Layout>
        }
      />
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
