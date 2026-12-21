import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { t } from "../i18n/t";
import { emailLembrado, lembrarEmail, pedirCodigoPorEmail, pedirLinkPorEmail } from "../lib/acesso";
import { supabase } from "../lib/supabase";

const ESPERA_REENVIO_S = 30;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Passo = "email" | "codigo" | "link";

/**
 * O email de código traz `?email=…&codigo=1`: abre logo o passo do código, sem pedir um novo
 * (cada pedido novo anula o anterior). O link não leva token: abrir a página não gasta o código.
 */
function lerUrl(params: URLSearchParams): { email: string; direto: boolean } {
  const doLink = (params.get("email") ?? "").trim().toLowerCase();
  const email = EMAIL_RE.test(doLink) ? doLink : emailLembrado();
  return { email, direto: params.get("codigo") === "1" && EMAIL_RE.test(email) };
}

/**
 * Três formas de entrar, por esta ordem: e-mail e senha, link de acesso por email, código de 6 dígitos.
 * O link é a forma principal para quem ainda não tem senha (serve 30 dias e não se gasta ao abrir).
 */
const Entrar = () => {
  const navegar = useNavigate();
  const [params] = useSearchParams();
  const [inicio] = useState(() => lerUrl(params));
  const [passo, setPasso] = useState<Passo>(inicio.direto ? "codigo" : "email");
  // true quando o código foi pedido agora neste ecrã; false quando a pessoa já o tinha no email.
  const [pedidoAgora, setPedidoAgora] = useState(false);
  // O link foi pedido por «Esqueci a senha» (muda o texto do passo «link»).
  const [senhaEsquecida, setSenhaEsquecida] = useState(false);
  const [email, setEmail] = useState(inicio.email);
  const [senha, setSenha] = useState("");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [espera, setEspera] = useState(0);
  const campoCodigo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (espera <= 0) return;
    const id = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [espera]);

  useEffect(() => {
    if (passo === "codigo") campoCodigo.current?.focus();
  }, [passo]);

  /** Valida e normaliza o email; mostra o erro e devolve null se não servir. */
  function emailLimpo(): string | null {
    const limpo = email.trim().toLowerCase();
    if (!EMAIL_RE.test(limpo)) {
      setErro(t("entrar.emailInvalido"));
      return null;
    }
    setErro("");
    return limpo;
  }

  async function pedir(qual: "codigo" | "link"): Promise<boolean> {
    const limpo = emailLimpo();
    if (!limpo) return false;
    setOcupado(true);
    const r = await (qual === "codigo" ? pedirCodigoPorEmail(limpo) : pedirLinkPorEmail(limpo));
    setOcupado(false);
    if (r === "limite") {
      setErro(t("entrar.demasiados"));
      return false;
    }
    if (r === "erro") {
      setErro(t("entrar.falhaRede"));
      return false;
    }
    lembrarEmail(limpo);
    setEmail(limpo);
    setEspera(ESPERA_REENVIO_S);
    return true;
  }

  async function aoEntrarComSenha(ev: FormEvent) {
    ev.preventDefault();
    const limpo = emailLimpo();
    if (!limpo) return;
    if (!senha) {
      setErro(t("entrar.senhaEmFalta"));
      return;
    }
    setOcupado(true);
    const { error } = await supabase.auth.signInWithPassword({ email: limpo, password: senha });
    setOcupado(false);
    if (error) {
      setErro(/fetch|network/i.test(error.message) ? t("entrar.falhaRede") : t("entrar.senhaErrada"));
      return;
    }
    lembrarEmail(limpo);
    navegar("/", { replace: true });
  }

  async function aoPedirLink(esquecida: boolean) {
    if (await pedir("link")) {
      setSenhaEsquecida(esquecida);
      setSenha("");
      setPasso("link");
    }
  }

  async function aoPedirCodigo() {
    if (await pedir("codigo")) {
      setPedidoAgora(true);
      setPasso("codigo");
    }
  }

  /** «Já tenho um código»: vai ao passo do código sem pedir outro (o novo anularia o que já tem). */
  function jaTenhoCodigo() {
    const limpo = emailLimpo();
    if (!limpo) return;
    lembrarEmail(limpo);
    setEmail(limpo);
    setPedidoAgora(false);
    setPasso("codigo");
  }

  async function aoConfirmar(ev: FormEvent) {
    ev.preventDefault();
    if (!/^\d{6}$/.test(codigo)) {
      setErro(t("entrar.codigoIncompleto"));
      return;
    }
    setErro("");
    setOcupado(true);
    const { error } = await supabase.auth.verifyOtp({ email, token: codigo, type: "email" });
    setOcupado(false);
    if (error) {
      setErro(t("entrar.codigoInvalido"));
      return;
    }
    navegar("/", { replace: true });
  }

  function voltarAoEmail() {
    setPasso("email");
    setCodigo("");
    setErro("");
  }

  const botao = "h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground disabled:opacity-60";
  const botaoSecundario = "h-12 w-full rounded-lg border border-border font-semibold disabled:opacity-60";
  const campo = "h-12 w-full rounded-lg border border-border bg-background px-3 text-base";
  const alerta = erro && (
    <p role="alert" className="text-sm text-destructive">
      {erro}
    </p>
  );
  const multibanco = <p className="text-sm text-muted-foreground">{t("entrar.multibanco")}</p>;

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">{t("entrar.titulo")}</h1>

      {passo === "email" && (
        <div className="space-y-4">
          <form onSubmit={aoEntrarComSenha} className="space-y-4" noValidate>
            <p className="text-muted-foreground">{t("entrar.introOpcoes")}</p>
            <label className="block space-y-1">
              <span className="text-sm font-medium">{t("entrar.emailRotulo")}</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                placeholder={t("entrar.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={campo}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium">{t("entrar.senhaRotulo")}</span>
              <input
                type="password"
                autoComplete="current-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className={campo}
              />
            </label>
            {alerta}
            <button type="submit" disabled={ocupado} className={botao}>
              {ocupado ? t("entrar.aEntrar") : t("entrar.entrarComSenha")}
            </button>
            <button
              type="button"
              disabled={ocupado}
              onClick={() => void aoPedirLink(true)}
              className="w-full text-sm font-medium text-primary underline"
            >
              {t("entrar.esqueciSenha")}
            </button>
          </form>

          <p className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            {t("entrar.ou")}
            <span className="h-px flex-1 bg-border" />
          </p>

          <button type="button" disabled={ocupado} onClick={() => void aoPedirLink(false)} className={botaoSecundario}>
            {t("entrar.receberLink")}
          </button>
          <button type="button" disabled={ocupado} onClick={() => void aoPedirCodigo()} className={botaoSecundario}>
            {t("entrar.receberCodigo")}
          </button>
          <button type="button" disabled={ocupado} onClick={jaTenhoCodigo} className="w-full text-sm text-muted-foreground underline">
            {t("entrar.jaTenhoCodigo")}
          </button>
          {multibanco}
        </div>
      )}

      {passo === "link" && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">{t("entrar.linkTitulo")}</h2>
          <p className="text-muted-foreground">
            {senhaEsquecida ? t("entrar.linkSenhaEsquecida", { email }) : t("entrar.linkEnviado", { email })}
          </p>
          {alerta}
          <button
            type="button"
            disabled={ocupado || espera > 0}
            onClick={() => void pedir("link")}
            className={botaoSecundario}
          >
            {espera > 0 ? t("entrar.reenviarLinkEspera", { segundos: espera }) : t("entrar.reenviarLink")}
          </button>
          <button type="button" onClick={voltarAoEmail} className="w-full text-sm text-muted-foreground underline">
            {t("entrar.voltar")}
          </button>
          {multibanco}
        </div>
      )}

      {passo === "codigo" && (
        <form onSubmit={aoConfirmar} className="space-y-4" noValidate>
          <p className="text-muted-foreground">
            {pedidoAgora ? t("entrar.codigoEnviado", { email }) : t("entrar.codigoRecebido", { email })}
          </p>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{t("entrar.codigoRotulo")}</span>
            <input
              ref={campoCodigo}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className={`${campo} text-center text-2xl tracking-[0.4em]`}
            />
          </label>
          {alerta}
          <button type="submit" disabled={ocupado} className={botao}>
            {ocupado ? t("entrar.aConfirmar") : t("entrar.confirmar")}
          </button>
          <button
            type="button"
            disabled={ocupado || espera > 0}
            onClick={() => void pedir("codigo").then((ok) => ok && setPedidoAgora(true))}
            className={botaoSecundario}
          >
            {espera > 0 ? t("entrar.reenviarEspera", { segundos: espera }) : t("entrar.reenviar")}
          </button>
          <button type="button" onClick={voltarAoEmail} className="w-full text-sm text-muted-foreground underline">
            {t("entrar.trocarEmail")}
          </button>
          {multibanco}
        </form>
      )}
    </section>
  );
};

export default Entrar;
