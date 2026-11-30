import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./layout/Layout";
import ModuloRoute from "./ModuloRoute";
import Entrar from "./pages/Entrar";
import Inicio from "./pages/Inicio";
import NaoEncontrado from "./pages/NaoEncontrado";
import Vendas from "./pages/Vendas";

// O módulo vive em /orcamentos; o servidor devolve orcamentos.html para qualquer sub-caminho.
const App = () => (
  <BrowserRouter basename="/orcamentos">
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            <ModuloRoute semSessao={<Vendas />}>
              <Inicio />
            </ModuloRoute>
          }
        />
        <Route path="/conhecer" element={<Vendas />} />
        <Route path="/entrar" element={<Entrar />} />
        <Route path="*" element={<NaoEncontrado />} />
      </Routes>
    </Layout>
  </BrowserRouter>
);

export default App;
