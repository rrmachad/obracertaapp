import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { t } from "../i18n/t";
import { SENHA_MINIMA } from "../lib/acesso";
import { supabase } from "../lib/supabase";

const campo = "h-12 w-full rounded-lg border border-border bg-background px-3 text-base";

/** Lembra no aparelho que a pessoa respondeu ao cartão (além do user_metadata, que vale em todos). */
const chaveResposta = (userId: string) => `orcamentos_senha_respondida_${userId}`;

type Metadados = { tem_senha?: boolean; senha_pergunta?: string } | undefined;

/** Utilizador da sessão, sem rebentar se o cliente não o souber dar (ex.: testes, sem rede). */
async function utilizadorAtual(): Promise<{ id: string; user_metadata?: unknown } | null> {
  try {
    const { data } = await supabase.auth.getUser();
    return data?.user ?? null;
  } catch {
    return null;
  }
}

function erroDaSenha(e: { message?: string; code?: string }): string {
  const txt = `${e.code ?? ""} ${e.message ?? ""}`.toLowerCase();
  if (txt.includes("reauth")) return t("senha.reautenticar");
  if (txt.includes("weak") || txt.includes("pwned")) return t("senha.fraca");
  return t("senha.erro");
}

/** Formulário de senha nova (com repetição). Guarda com updateUser e marca tem_senha no perfil. */
export const FormSenha = ({ aoGuardar, aoCancelar }: { aoGuardar: () => void; aoCancelar?: () => void }) => {
  const [senha, setSenha] = useState("");
  const [repetida, setRepetida] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function guardar(ev: FormEvent) {
    ev.preventDefault();
    if (senha.length < SENHA_MINIMA) return setErro(t("senha.curta", { n: SENHA_MINIMA }));
    if (senha !== repetida) return setErro(t("senha.diferentes"));
    setErro("");
    setOcupado(true);
    const { error } = await supabase.auth.updateUser({ password: senha, data: { tem_senha: true } });
    setOcupado(false);
    if (error) return setErro(erroDaSenha(error));
    aoGuardar();
  }

  return (
    <form onSubmit={guardar} className="space-y-3" noValidate>
      <label className="block space-y-1">
        <span className="text-sm font-medium">{t("senha.nova")}</span>
        <input type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} className={campo} />
      </label>
      <p className="-mt-2 text-xs text-muted-foreground">{t("senha.ajuda", { n: SENHA_MINIMA })}</p>
      <label className="block space-y-1">
        <span className="text-sm font-medium">{t("senha.repetir")}</span>
        <input type="password" autoComplete="new-password" value={repetida} onChange={(e) => setRepetida(e.target.value)} className={campo} />
      </label>
      {erro && (
        <p role="alert" className="text-sm text-destructive">
          {erro}
        </p>
      )}
      <button type="submit" disabled={ocupado} className="h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground disabled:opacity-60">
        {ocupado ? t("senha.aGuardar") : t("senha.guardar")}
      </button>
      {aoCancelar && (
        <button type="button" onClick={aoCancelar} className="w-full text-sm text-muted-foreground underline">
          {t("senha.cancelar")}
        </button>
      )}
    </form>
  );
};

/**
 * Cartão discreto depois de entrar: «Quer criar uma senha…?». Some para sempre depois de criar a senha
 * ou de tocar em «Agora não» (fica no aparelho e no perfil da conta).
 */
export const CartaoSenha = () => {
  const [userId, setUserId] = useState<string | null>(null);
  const [fase, setFase] = useState<"escondido" | "pergunta" | "form" | "feito">("escondido");

  useEffect(() => {
    let ativo = true;
    void utilizadorAtual().then((u) => {
      if (!ativo || !u) return;
      const meta = u.user_metadata as Metadados;
      let respondida = false;
      try {
        respondida = localStorage.getItem(chaveResposta(u.id)) === "1";
      } catch {
        /* sem armazenamento */
      }
      if (meta?.tem_senha || meta?.senha_pergunta === "nao" || respondida) return;
      setUserId(u.id);
      setFase("pergunta");
    });
    return () => {
      ativo = false;
    };
  }, []);

  function lembrar() {
    try {
      if (userId) localStorage.setItem(chaveResposta(userId), "1");
    } catch {
      /* sem armazenamento */
    }
  }

  function agoraNao() {
    lembrar();
    setFase("escondido");
    void supabase.auth.updateUser({ data: { senha_pergunta: "nao" } });
  }

  if (fase === "escondido") return null;
  return (
    <aside className="mb-4 space-y-3 rounded-xl border border-border bg-card p-4" data-testid="cartao-senha">
      {fase === "feito" ? (
        <p className="text-sm text-green-800">{t("senha.criada")}</p>
      ) : (
        <>
          <p className="text-sm font-medium">{t("senha.cartaoTitulo")}</p>
          {fase === "pergunta" ? (
            <div className="flex gap-2">
              <button type="button" onClick={() => setFase("form")} className="h-10 flex-1 rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
                {t("senha.criar")}
              </button>
              <button type="button" onClick={agoraNao} className="h-10 flex-1 rounded-lg border border-border text-sm font-semibold">
                {t("senha.agoraNao")}
              </button>
            </div>
          ) : (
            <FormSenha
              aoGuardar={() => {
                lembrar();
                setFase("feito");
              }}
              aoCancelar={agoraNao}
            />
          )}
        </>
      )}
    </aside>
  );
};

/** Perfil → Conta: alterar (ou criar) a senha e sair. */
export const ContaSessao = () => {
  const navegar = useNavigate();
  const [temSenha, setTemSenha] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [guardada, setGuardada] = useState(false);

  useEffect(() => {
    void utilizadorAtual().then((u) => setTemSenha(Boolean((u?.user_metadata as Metadados)?.tem_senha)));
  }, []);

  async function sair() {
    await supabase.auth.signOut();
    navegar("/entrar", { replace: true });
  }

  return (
    <section className="space-y-3 rounded-xl border border-border p-4" aria-labelledby="titulo-conta">
      <h2 id="titulo-conta" className="text-lg font-bold">
        {t("senha.contaTitulo")}
      </h2>
      {guardada && <p className="rounded-lg bg-green-100 p-2 text-sm text-green-800">{t("senha.criada")}</p>}
      {aberto ? (
        <FormSenha
          aoGuardar={() => {
            setAberto(false);
            setGuardada(true);
            setTemSenha(true);
          }}
          aoCancelar={() => setAberto(false)}
        />
      ) : (
        <button type="button" onClick={() => setAberto(true)} className="h-12 w-full rounded-lg border border-border font-semibold">
          {temSenha ? t("senha.alterar") : t("senha.definir")}
        </button>
      )}
      <button type="button" onClick={() => void sair()} className="h-12 w-full rounded-lg border border-border font-semibold text-destructive">
        {t("senha.sair")}
      </button>
    </section>
  );
};
