import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import LimiteErro from "./components/LimiteErro";
import { t } from "./i18n/t";
import { comNovaTentativa } from "./lib/carregar";
import Layout from "./layout/Layout";
import ModuloRoute from "./ModuloRoute";
import Editor from "./pages/Editor";
import AcessoLink from "./pages/AcessoLink";
import Entrar from "./pages/Entrar";
import Funil from "./pages/Funil";
import Legal from "./pages/Legal";
import Lista from "./pages/Lista";
import Materiais from "./pages/Materiais";
import Mensagens from "./pages/Mensagens";
import NaoEncontrado from "./pages/NaoEncontrado";
import Obrigado from "./pages/Obrigado";
import Perfil from "./pages/Perfil";
import Vendas from "./pages/Vendas";

// O Diário (obras, fotos e PDF com jsPDF) só se descarrega quando se abre: o pacote base fica leve.
const ObrasLista = lazy(comNovaTentativa(() => import("./diario/ObrasLista")));
const DiarioModulo = lazy(comNovaTentativa(() => import("./diario/DiarioModulo")));

const Preguicoso = ({ children }: { children: ReactNode }) => (
  <LimiteErro>
    <Suspense fallback={<p className="text-muted-foreground">{t("carregar.aCarregar")}</p>}>{children}</Suspense>
  </LimiteErro>
);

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
        <Route path="obras" element={<Preguicoso><ObrasLista /></Preguicoso>} />
        <Route path="obras/:id" element={<Preguicoso><DiarioModulo /></Preguicoso>} />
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
      {/* Funil depois da compra do front: obrigado da Hotmart do 9109377 → /upsell → (recusa) /downsell → /obrigado. */}
      <Route
        path="/upsell"
        element={
          <Layout semRotulo>
            <Funil passo="upsell" />
          </Layout>
        }
      />
      <Route
        path="/downsell"
        element={
          <Layout semRotulo>
            <Funil passo="downsell" />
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
