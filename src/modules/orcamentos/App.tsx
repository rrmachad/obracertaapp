import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./layout/Layout";
import Inicio from "./pages/Inicio";
import NaoEncontrado from "./pages/NaoEncontrado";

// O módulo vive em /orcamentos; o servidor devolve orcamentos.html para qualquer sub-caminho.
const App = () => (
  <BrowserRouter basename="/orcamentos">
    <Layout>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="*" element={<NaoEncontrado />} />
      </Routes>
    </Layout>
  </BrowserRouter>
);

export default App;
