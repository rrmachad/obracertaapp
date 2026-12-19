import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { t } from "../i18n/t";
import { REGIMES_IVA } from "../lib/calculo";
import { enviarLogotipo, guardarPerfil, obterPerfil, type Perfil as TipoPerfil } from "../lib/dados";

const campo = "h-12 w-full rounded-lg border border-input bg-background px-3 text-base";

const Perfil = () => {
  const [perfil, setPerfil] = useState<TipoPerfil | null>(null);
  const [estado, setEstado] = useState<"" | "a_guardar" | "guardado" | "erro" | "erro_logo" | "a_enviar_logo">("");

  useEffect(() => {
    obterPerfil().then(setPerfil, () => setEstado("erro"));
  }, []);

  if (!perfil) return <p className="text-muted-foreground">{estado === "erro" ? t("orc.perfil.erro") : t("orc.editor.aCarregar")}</p>;

  const mudar = (parcial: Partial<TipoPerfil>) => {
    setPerfil({ ...perfil, ...parcial });
    setEstado("");
  };

  async function aoGuardar(ev: FormEvent) {
    ev.preventDefault();
    setEstado("a_guardar");
    try {
      await guardarPerfil(perfil!);
      setEstado("guardado");
    } catch {
      setEstado("erro");
    }
  }

  async function aoEscolherLogo(ficheiro: File | undefined) {
    if (!ficheiro) return;
    setEstado("a_enviar_logo");
    try {
      const url = await enviarLogotipo(ficheiro);
      const novo = { ...perfil!, empresa_logo_url: url };
      setPerfil(novo);
      await guardarPerfil(novo);
      setEstado("guardado");
    } catch {
      setEstado("erro_logo");
    }
  }

  const texto = (chave: keyof TipoPerfil, rotulo: string, extra: Record<string, string> = {}) => (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{rotulo}</span>
      <input className={campo} value={String(perfil[chave] ?? "")} onChange={(e) => mudar({ [chave]: e.target.value } as Partial<TipoPerfil>)} {...extra} />
    </label>
  );

  return (
    <form onSubmit={aoGuardar} className="space-y-4 pb-8">
      <Link to="/" className="text-sm font-medium text-primary">
        ← {t("orc.voltarLista")}
      </Link>
      <h1 className="text-2xl font-bold">{t("orc.perfil.titulo")}</h1>
      <p className="text-sm text-muted-foreground">{t("orc.perfil.intro")}</p>

      {texto("empresa_nome", t("orc.perfil.nome"), { autoComplete: "organization" })}
      {texto("nif", t("orc.perfil.nif"), { inputMode: "numeric", maxLength: "9" })}
      {texto("whatsapp", t("orc.perfil.telefone"), { type: "tel", inputMode: "tel" })}
      {texto("email_contacto", t("orc.perfil.email"), { type: "email" })}
      {texto("localidade", t("orc.perfil.localidade"))}
      {texto("morada", t("orc.perfil.morada"))}

      <div>
        <span className="mb-1 block text-sm font-medium">{t("orc.perfil.logo")}</span>
        <div className="flex items-center gap-3">
          {perfil.empresa_logo_url && <img src={perfil.empresa_logo_url} alt="" className="h-14 w-14 rounded-lg border border-border object-contain" />}
          <label className="cursor-pointer rounded-lg border border-border px-4 py-3 text-sm font-medium">
            {estado === "a_enviar_logo" ? t("orc.perfil.aEnviar") : perfil.empresa_logo_url ? t("orc.perfil.trocarLogo") : t("orc.perfil.escolherLogo")}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => aoEscolherLogo(e.target.files?.[0])} />
          </label>
        </div>
      </div>

      <div>
        <p className="mb-1 text-sm font-medium">{t("orc.perfil.ivaPadrao")}</p>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("orc.perfil.ivaPadrao")}>
          {REGIMES_IVA.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={perfil.iva_regime_padrao === r}
              onClick={() => mudar({ iva_regime_padrao: r })}
              className={`h-11 rounded-lg border text-sm font-semibold ${perfil.iva_regime_padrao === r ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}
            >
              {t(`orc.iva.${r}`)}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">{t("orc.perfil.validadePadrao")}</span>
        <select className={campo} value={perfil.validade_padrao_dias} onChange={(e) => mudar({ validade_padrao_dias: Number(e.target.value) })}>
          {[15, 30, 60, 90].map((d) => (
            <option key={d} value={d}>
              {t("orc.editor.dias", { n: d })}
            </option>
          ))}
        </select>
      </label>

      {estado === "guardado" && <p className="rounded-lg bg-green-100 p-2 text-sm text-green-800">{t("orc.perfil.guardado")}</p>}
      {(estado === "erro" || estado === "erro_logo") && (
        <p className="rounded-lg bg-destructive/10 p-2 text-sm text-destructive">{t(estado === "erro" ? "orc.perfil.erro" : "orc.perfil.erroLogo")}</p>
      )}

      <button type="submit" disabled={estado === "a_guardar"} className="h-12 w-full rounded-lg bg-primary font-bold text-primary-foreground disabled:opacity-60">
        {estado === "a_guardar" ? t("orc.editor.aGuardar") : t("orc.perfil.guardar")}
      </button>
    </form>
  );
};

export default Perfil;
