import { useCallback, useEffect, useState } from "react";
import { t } from "../i18n/t";
import {
  depoisDeAgoraNao,
  depoisDeMostrar,
  deveMostrar,
  estadoLocal,
  guardarLocal,
  juntar,
  lerEstado,
  pedirInstalacao,
  plataformaAtual,
  temPromptNativo,
  type EstadoAviso,
  type Plataforma,
} from "../lib/instalar";
import { supabase } from "../lib/supabase";
import { FormSenha } from "./Senha";

type Metadados = { tem_senha?: boolean; aviso_instalar?: unknown } | undefined;

/** Metadados da conta, sem rebentar sem rede ou nos testes. */
async function metadadosConta(): Promise<Metadados> {
  try {
    const { data } = await supabase.auth.getUser();
    return (data?.user?.user_metadata as Metadados) ?? undefined;
  } catch {
    return undefined;
  }
}

/** Guarda no aparelho e, se der, no perfil (vale noutro telemóvel). Falhar no perfil não faz mal. */
function guardar(e: EstadoAviso) {
  guardarLocal(e);
  supabase.auth.updateUser({ data: { aviso_instalar: e } }).then(
    () => {},
    () => {},
  );
}

/** Ícone Partilhar do Safari (quadrado com a seta para cima). */
const IconePartilhar = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-label={t("instalar.iconePartilhar")} role="img" className="inline-block align-[-4px] text-[#007AFF]">
    <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Ícone «Adicionar ao ecrã principal» (quadrado com +). */
const IconeAdicionar = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="inline-block align-[-4px]">
    <rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

interface Props {
  plataforma: Plataforma;
  temSenha: boolean;
  aoFechar: (agoraNao: boolean) => void;
}

export const AvisoInstalar = ({ plataforma, temSenha, aoFechar }: Props) => {
  const [criarSenha, setCriarSenha] = useState(false);
  const [senhaFeita, setSenhaFeita] = useState(temSenha);
  const [copiado, setCopiado] = useState(false);
  const nativo = plataforma === "android" && temPromptNativo();

  async function instalar() {
    await pedirInstalacao().catch(() => false);
    aoFechar(false);
  }

  async function copiar() {
    const url = `${window.location.origin}/orcamentos/`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt(t("instalar.copiar"), url);
    }
    setCopiado(true);
  }

  let conteudo: JSX.Element;
  if (plataforma === "iphone" && !senhaFeita) {
    conteudo = criarSenha ? (
      <FormSenha aoGuardar={() => setSenhaFeita(true)} aoCancelar={() => setCriarSenha(false)} />
    ) : (
      <>
        <p className="rounded-lg bg-accent/20 p-3 text-sm">{t("instalar.senhaAntes")}</p>
        <button type="button" onClick={() => setCriarSenha(true)} className="h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground">
          {t("instalar.criarSenha")}
        </button>
      </>
    );
  } else if (plataforma === "iphone") {
    conteudo = (
      <ol className="space-y-3 rounded-lg border border-border p-3 text-base" data-testid="passos-iphone">
        <li>
          {t("instalar.iphonePasso1a")} <IconePartilhar /> {t("instalar.iphonePasso1b")}
        </li>
        <li>
          {t("instalar.iphonePasso2")} <IconeAdicionar />
        </li>
      </ol>
    );
  } else if (plataforma === "inapp") {
    conteudo = (
      <>
        <p className="rounded-lg bg-accent/20 p-3 text-sm">{t("instalar.inapp")}</p>
        <button type="button" onClick={() => void copiar()} className="h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground">
          {t("instalar.copiar")}
        </button>
        {copiado && (
          <p role="status" className="text-sm text-muted-foreground">
            {t("instalar.copiado")}
          </p>
        )}
      </>
    );
  } else if (plataforma === "android") {
    conteudo = nativo ? (
      <button type="button" onClick={() => void instalar()} className="h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground">
        {t("instalar.instalar")}
      </button>
    ) : (
      <p className="rounded-lg bg-accent/20 p-3 text-sm">{t("instalar.androidMenu")}</p>
    );
  } else {
    conteudo = <p className="text-sm text-muted-foreground">{t(plataforma === "instalada" ? "instalar.jaInstalada" : "instalar.outro")}</p>;
  }

  const mostrarIntro = plataforma !== "instalada" && plataforma !== "outro";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" role="dialog" aria-modal="true" aria-labelledby="instalar-titulo">
      <div className="w-full max-w-md space-y-3 rounded-t-2xl bg-card p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-xl">
        <div className="flex items-center gap-3">
          <img src="/orcamentos-icon-192.png" alt="" width={48} height={48} className="h-12 w-12 rounded-xl" />
          <h2 id="instalar-titulo" className="text-lg font-bold">
            {t("instalar.titulo")}
          </h2>
        </div>
        {mostrarIntro && <p className="text-sm text-muted-foreground">{t("instalar.corpo")}</p>}
        {conteudo}
        <button type="button" onClick={() => aoFechar(mostrarIntro)} className="h-11 w-full text-sm font-medium text-muted-foreground">
          {mostrarIntro ? t("instalar.agoraNao") : t("instalar.fechar")}
        </button>
      </div>
    </div>
  );
};

/**
 * Aviso de instalação: `tentar()` depois do PDF (respeita as regras: telemóvel, máx. 2 vezes, 3 dias),
 * `abrir()` no Perfil (mostra sempre). `aviso` é o elemento a pôr na página.
 */
export function useAvisoInstalar() {
  const [aberto, setAberto] = useState<null | { forcado: boolean; plataforma: Plataforma; temSenha: boolean }>(null);

  const tentar = useCallback(async () => {
    const plataforma = plataformaAtual();
    const meta = await metadadosConta();
    const estado = juntar(estadoLocal(), lerEstado(meta?.aviso_instalar));
    if (!deveMostrar(plataforma, estado, Date.now())) return false;
    guardar(depoisDeMostrar(estado));
    setAberto({ forcado: false, plataforma, temSenha: !!meta?.tem_senha });
    return true;
  }, []);

  const abrir = useCallback(async () => {
    const meta = await metadadosConta();
    setAberto({ forcado: true, plataforma: plataformaAtual(), temSenha: !!meta?.tem_senha });
  }, []);

  const fechar = useCallback(
    (agoraNao: boolean) => {
      if (agoraNao && aberto && !aberto.forcado) {
        guardar(depoisDeAgoraNao(juntar(estadoLocal(), { vezes: 0, adiadoAte: null }), Date.now()));
      }
      setAberto(null);
    },
    [aberto],
  );

  const aviso = aberto ? <AvisoInstalar plataforma={aberto.plataforma} temSenha={aberto.temSenha} aoFechar={fechar} /> : null;
  return { aviso, tentar, abrir };
}

/** Item fixo do Perfil: «Instalar a app no telemóvel». */
export const ItemInstalarPerfil = () => {
  const { aviso, abrir } = useAvisoInstalar();
  return (
    <>
      <button type="button" onClick={() => void abrir()} className="h-12 w-full rounded-lg border border-border font-semibold">
        {t("instalar.perfilItem")}
      </button>
      {aviso}
    </>
  );
};

/** Liga o aviso ao fecho do painel de envio do PDF. */
export function useDepoisDoPdf(tentar: () => Promise<unknown>) {
  const [pdfPronto, setPdfPronto] = useState(false);
  const [pendente, setPendente] = useState(false);
  useEffect(() => {
    if (pendente) {
      setPendente(false);
      void tentar();
    }
  }, [pendente, tentar]);
  return {
    aoPdfPronto: () => setPdfPronto(true),
    /** Chamar quando o painel do PDF fecha (depois da partilha ou ao voltar). */
    aoFecharPainel: () => {
      if (pdfPronto) setPendente(true);
      setPdfPronto(false);
    },
  };
}
