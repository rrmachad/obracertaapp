import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { t } from "../i18n/t";
import { emailLembrado, entrarComLink, lembrarEmail, pedirLinkPorEmail, type ResultadoLink } from "../lib/acesso";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MENSAGEM: Record<Exclude<ResultadoLink, "ok">, string> = {
  link_invalido: "linkAcesso.invalido",
  link_expirado: "linkAcesso.expirado",
  sem_acesso: "linkAcesso.semAcesso",
  limite: "linkAcesso.limite",
  erro: "linkAcesso.falha",
};

/**
 * /acesso?t=… — o botão «Entrar na app» dos emails. Abrir a página não gasta nada (os verificadores
 * de links dos filtros de email abrem-na sem querer); a entrada só acontece no toque em «Entrar».
 */
const AcessoLink = () => {
  const navegar = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("t") ?? "";
  const [estado, setEstado] = useState<"" | "a_entrar" | Exclude<ResultadoLink, "ok">>(token ? "" : "link_invalido");
  const [email, setEmail] = useState(emailLembrado);
  const [reenvio, setReenvio] = useState<"" | "a_enviar" | "enviado" | "email_invalido" | "limite" | "erro">("");

  async function entrar() {
    setEstado("a_entrar");
    const r = await entrarComLink(token);
    if (r === "ok") {
      navegar("/", { replace: true });
      return;
    }
    setEstado(r);
  }

  async function reenviar(ev: FormEvent) {
    ev.preventDefault();
    const limpo = email.trim().toLowerCase();
    if (!EMAIL_RE.test(limpo)) return setReenvio("email_invalido");
    setReenvio("a_enviar");
    const r = await pedirLinkPorEmail(limpo);
    if (r === "ok") {
      lembrarEmail(limpo);
      setEmail(limpo);
    }
    setReenvio(r === "ok" ? "enviado" : r);
  }

  const botao = "h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground disabled:opacity-60";
  const falhou = estado !== "" && estado !== "a_entrar";
  // Falha de rede ou limite: o link pode estar bom, por isso volta a mostrar «Entrar».
  const podeTentarDeNovo = estado === "erro" || estado === "limite";

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">
        {falhou && !podeTentarDeNovo ? t("linkAcesso.tituloNovo") : t("linkAcesso.titulo")}
      </h1>

      {!falhou || podeTentarDeNovo ? (
        <>
          <p className="text-muted-foreground">{t("linkAcesso.texto")}</p>
          {podeTentarDeNovo && (
            <p role="alert" className="text-sm text-destructive">
              {t(MENSAGEM[estado as "erro" | "limite"])}
            </p>
          )}
          <button type="button" onClick={() => void entrar()} disabled={estado === "a_entrar"} className={botao}>
            {estado === "a_entrar" ? t("linkAcesso.aEntrar") : t("linkAcesso.entrar")}
          </button>
        </>
      ) : (
        <form onSubmit={reenviar} className="space-y-4" noValidate>
          <p role="alert" className="rounded-lg bg-muted p-3 text-sm">
            {!token ? t("linkAcesso.semToken") : t(MENSAGEM[estado as Exclude<ResultadoLink, "ok">])}
          </p>
          {estado !== "sem_acesso" && (
            <>
              <label className="block space-y-1">
                <span className="text-sm font-medium">{t("linkAcesso.emailRotulo")}</span>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  placeholder={t("entrar.emailPlaceholder")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 w-full rounded-lg border border-border bg-background px-3 text-base"
                />
              </label>
              {reenvio === "enviado" && <p className="rounded-lg bg-green-100 p-2 text-sm text-green-800">{t("linkAcesso.reenviado", { email })}</p>}
              {reenvio === "email_invalido" && <p className="text-sm text-destructive">{t("entrar.emailInvalido")}</p>}
              {reenvio === "limite" && <p className="text-sm text-destructive">{t("entrar.demasiados")}</p>}
              {reenvio === "erro" && <p className="text-sm text-destructive">{t("entrar.falhaRede")}</p>}
              <button type="submit" disabled={reenvio === "a_enviar" || reenvio === "enviado"} className={botao}>
                {reenvio === "a_enviar" ? t("entrar.aEnviar") : t("linkAcesso.reenviar")}
              </button>
            </>
          )}
        </form>
      )}

      <Link to="/entrar" className="block text-center text-sm text-muted-foreground underline">
        {t("linkAcesso.outrasFormas")}
      </Link>
    </section>
  );
};

export default AcessoLink;
