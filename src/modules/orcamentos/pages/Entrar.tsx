import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { t } from "../i18n/t";
import { emailLembrado, lembrarEmail, pedirCodigoPorEmail } from "../lib/acesso";
import { supabase } from "../lib/supabase";

const ESPERA_REENVIO_S = 30;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * O email de código traz `?email=…&codigo=1`: abre logo o passo do código, sem pedir um novo
 * (cada pedido novo anula o anterior). O link não leva token: abrir a página não gasta o código.
 */
function lerUrl(params: URLSearchParams): { email: string; direto: boolean } {
  const doLink = (params.get("email") ?? "").trim().toLowerCase();
  const email = EMAIL_RE.test(doLink) ? doLink : emailLembrado();
  return { email, direto: params.get("codigo") === "1" && EMAIL_RE.test(email) };
}

const Entrar = () => {
  const navegar = useNavigate();
  const [params] = useSearchParams();
  const [inicio] = useState(() => lerUrl(params));
  const [passo, setPasso] = useState<"email" | "codigo">(inicio.direto ? "codigo" : "email");
  // true quando o código foi pedido agora neste ecrã; false quando a pessoa já o tinha no email.
  const [pedidoAgora, setPedidoAgora] = useState(false);
  const [email, setEmail] = useState(inicio.email);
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

  async function enviarCodigo(): Promise<boolean> {
    const limpo = email.trim().toLowerCase();
    if (!EMAIL_RE.test(limpo)) {
      setErro(t("entrar.emailInvalido"));
      return false;
    }
    setErro("");
    setOcupado(true);
    const r = await pedirCodigoPorEmail(limpo);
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

  async function aoEnviarEmail(ev: FormEvent) {
    ev.preventDefault();
    if (await enviarCodigo()) {
      setPedidoAgora(true);
      setPasso("codigo");
    }
  }

  /** «Já tenho um código»: vai ao passo do código sem pedir outro (o novo anularia o que já tem). */
  function jaTenhoCodigo() {
    const limpo = email.trim().toLowerCase();
    if (!EMAIL_RE.test(limpo)) {
      setErro(t("entrar.emailInvalido"));
      return;
    }
    setErro("");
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

  const botao = "h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground disabled:opacity-60";
  const campo = "h-12 w-full rounded-lg border border-border bg-background px-3 text-base";

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">{t("entrar.titulo")}</h1>

      {passo === "email" ? (
        <form onSubmit={aoEnviarEmail} className="space-y-4" noValidate>
          <p className="text-muted-foreground">{t("entrar.introEmail")}</p>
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
          {erro && (
            <p role="alert" className="text-sm text-destructive">
              {erro}
            </p>
          )}
          <button type="submit" disabled={ocupado} className={botao}>
            {ocupado ? t("entrar.aEnviar") : t("entrar.receberCodigo")}
          </button>
          <button
            type="button"
            disabled={ocupado}
            onClick={jaTenhoCodigo}
            className="h-12 w-full rounded-lg border border-border font-semibold disabled:opacity-60"
          >
            {t("entrar.jaTenhoCodigo")}
          </button>
          <p className="text-sm text-muted-foreground">{t("entrar.multibanco")}</p>
        </form>
      ) : (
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
          {erro && (
            <p role="alert" className="text-sm text-destructive">
              {erro}
            </p>
          )}
          <button type="submit" disabled={ocupado} className={botao}>
            {ocupado ? t("entrar.aConfirmar") : t("entrar.confirmar")}
          </button>
          <button
            type="button"
            disabled={ocupado || espera > 0}
            onClick={() => void enviarCodigo().then((ok) => ok && setPedidoAgora(true))}
            className="h-12 w-full rounded-lg border border-border font-semibold disabled:opacity-60"
          >
            {espera > 0 ? t("entrar.reenviarEspera", { segundos: espera }) : t("entrar.reenviar")}
          </button>
          <button
            type="button"
            onClick={() => {
              setPasso("email");
              setCodigo("");
              setErro("");
            }}
            className="w-full text-sm text-muted-foreground underline"
          >
            {t("entrar.trocarEmail")}
          </button>
          <p className="text-sm text-muted-foreground">{t("entrar.multibanco")}</p>
        </form>
      )}
    </section>
  );
};

export default Entrar;
