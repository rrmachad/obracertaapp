import {
  Fragment,
  useCallback,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { Navigate, useLocation } from "react-router-dom";
import { CartaoSenha } from "./components/Senha";
import SoExtras from "./components/SoExtras";
import { t } from "./i18n/t";
import {
  linkCompra,
  obterEstadoAcesso,
  URL_COMPRA,
  type EstadoAcesso,
} from "./lib/acesso";
import { supabase } from "./lib/supabase";

type Estado = EstadoAcesso | "a_verificar" | "erro";

// Ecrãs que quem só tem extras pode abrir (a Calculadora decide lá dentro se está desbloqueada).
const ROTAS_DOS_EXTRAS = new Set(["/materiais"]);

// Exige sessão e direito de acesso ativo. Quem só tem extras entra, mas só nos ecrãs dos extras;
// nos outros vê o que tem e o botão para comprar o Orçamentos por Voz. Sem sessão mostra `semSessao` (a página de vendas) ou envia para /entrar.
// `moldura` envolve todos os estados exceto `semSessao` (que traz o seu próprio ecrã inteiro).
const ModuloRoute = ({
  children,
  semSessao,
  moldura: Moldura = Fragment,
}: {
  children: ReactNode;
  semSessao?: ReactNode;
  moldura?: ComponentType<{ children?: ReactNode }>;
}) => {
  const [estado, setEstado] = useState<Estado>("a_verificar");
  const { pathname } = useLocation();

  const verificar = useCallback(() => {
    setEstado("a_verificar");
    obterEstadoAcesso().then(setEstado, () => setEstado("erro"));
  }, []);

  useEffect(() => {
    verificar();
  }, [verificar]);

  if (estado === "a_verificar")
    return (
      <Moldura>
        <p className="text-muted-foreground">{t("acesso.aVerificar")}</p>
      </Moldura>
    );
  if (estado === "sem_sessao")
    return semSessao ? <>{semSessao}</> : <Navigate to="/entrar" replace />;
  if (estado === "ok")
    return (
      <Moldura>
        <CartaoSenha />
        {children}
      </Moldura>
    );
  if (estado === "extras")
    return (
      <Moldura>
        <CartaoSenha />
        {ROTAS_DOS_EXTRAS.has(pathname.replace(/\/+$/, "")) ? (
          children
        ) : (
          <SoExtras
            aoSair={() =>
              supabase.auth.signOut().then(() => setEstado("sem_sessao"))
            }
          />
        )}
      </Moldura>
    );

  if (estado === "erro") {
    return (
      <section className="space-y-4">
        <h1 className="text-xl font-bold">{t("acesso.erroTitulo")}</h1>
        <p className="text-muted-foreground">{t("acesso.erroTexto")}</p>
        <button
          type="button"
          onClick={verificar}
          className="h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground"
        >
          {t("acesso.tentarDeNovo")}
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">{t("acesso.semAcessoTitulo")}</h1>
      <p className="text-muted-foreground">{t("acesso.semAcessoTexto")}</p>
      {URL_COMPRA && (
        <a
          href={linkCompra()}
          className="flex h-12 w-full items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground"
        >
          {t("acesso.comprar")}
        </a>
      )}
      <button
        type="button"
        onClick={() =>
          supabase.auth.signOut().then(() => setEstado("sem_sessao"))
        }
        className="h-12 w-full rounded-lg border border-border font-semibold"
      >
        {t("acesso.outraConta")}
      </button>
    </section>
  );
};

export default ModuloRoute;
