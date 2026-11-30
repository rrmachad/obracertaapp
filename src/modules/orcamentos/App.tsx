import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./layout/Layout";
import ModuloRoute from "./ModuloRoute";
import Entrar from "./pages/Entrar";
import Inicio from "./pages/Inicio";
import NaoEncontrado from "./pages/NaoEncontrado";
import Vendas from "./pages/Vendas";

// O módulo vive em /orcamentos; o servidor devolve orcamentos.html para qualquer sub-caminho.
// A página de vendas ocupa o ecrã todo (tem o seu próprio topo e rodapé), por isso fica fora do Layout.
const App = () => (
  <BrowserRouter basename="/orcamentos">
    <Routes>
      <Route
        path="/"
        element={
          <ModuloRoute moldura={Layout} semSessao={<Vendas />}>
            <Inicio />
          </ModuloRoute>
        }
      />
      <Route path="/conhecer" element={<Vendas />} />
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
