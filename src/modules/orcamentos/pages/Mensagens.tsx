import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MENSAGENS, type MensagemBonus } from "../conteudos/mensagens";
import { t } from "../i18n/t";
import { obterOrcamento, obterPerfil, type Orcamento, type Perfil } from "../lib/dados";
import { mensagensVisiveis, preencher, valoresDoOrcamento } from "../lib/mensagens";
import { linkWhatsapp, numeroWhatsapp } from "../lib/whatsapp";

// Bónus «Mensagens que fecham obra»: 16 mensagens prontas, com Copiar e Enviar no WhatsApp.
// Com ?o=<id> preenche o que se sabe do orçamento (nome do cliente, serviço, total, IVA, validade).

function Realce({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/(\[[^\]]+\])/g).map((p, i) =>
        /^\[[^\]]+\]$/.test(p) ? (
          <mark key={i} className="rounded bg-amber-100 px-0.5 text-amber-900">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

function Negrito({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>))}
    </>
  );
}

async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

function Cartao({ m, texto, telefone }: { m: MensagemBonus; texto: string; telefone: string }) {
  const [copiado, setCopiado] = useState<"" | "ok" | "falhou">("");
  const tem = /\[[^\]]+\]/.test(texto);

  async function copiar() {
    setCopiado((await copiarTexto(texto)) ? "ok" : "falhou");
    setTimeout(() => setCopiado(""), 2500);
  }

  return (
    <li id={`m${m.n}`} className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-semibold text-muted-foreground">{t("orc.mensagens.numero", { n: m.n })}</p>
      <h3 className="text-base font-bold leading-snug">{m.titulo}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{t("orc.mensagens.quando")}</span> <Negrito texto={m.quando} />
      </p>
      {m.atencao && (
        <p className="mt-2 rounded-lg bg-accent/15 p-2 text-sm">
          <span className="font-semibold">{t("orc.mensagens.atencao")}</span> <Negrito texto={m.atencao} />
        </p>
      )}
      <p className="mt-3 whitespace-pre-line rounded-lg bg-[#e7f8ee] p-3 text-[15px] leading-relaxed text-[#0b3d22]" data-testid={`texto-${m.n}`}>
        <Realce texto={texto} />
      </p>
      {m.sugestoes.length > 0 && (
        <div className="mt-2 text-sm">
          <p className="font-semibold">{t("orc.mensagens.sugestoes")}</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
            {m.sugestoes.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      )}
      {tem && <p className="mt-2 text-xs text-muted-foreground">{t("orc.mensagens.trocar")}</p>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={copiar} className="h-12 rounded-lg border border-border font-semibold" aria-live="polite">
          {copiado === "ok" ? t("orc.mensagens.copiado") : copiado === "falhou" ? t("orc.mensagens.copiarFalhou") : t("orc.mensagens.copiar")}
        </button>
        <a
          href={linkWhatsapp(telefone, texto)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center justify-center rounded-lg bg-[#25D366] text-center font-bold text-white"
        >
          {t("orc.mensagens.whatsapp")}
        </a>
      </div>
      {m.porque && (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-semibold text-muted-foreground">{t("orc.mensagens.porque")}</summary>
          <p className="mt-1 text-muted-foreground">
            <Negrito texto={m.porque} />
          </p>
        </details>
      )}
    </li>
  );
}

const Mensagens = () => {
  const [params] = useSearchParams();
  const id = params.get("o");
  const [orc, setOrc] = useState<Orcamento | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let ativo = true;
    obterPerfil().then(
      (p) => ativo && setPerfil(p),
      () => {},
    );
    if (id)
      obterOrcamento(id).then(
        (o) => ativo && setOrc(o),
        () => ativo && setErro(true),
      );
    return () => {
      ativo = false;
    };
  }, [id]);

  const valores = useMemo<Record<string, string>>(() => {
    if (orc) return valoresDoOrcamento(orc, perfil);
    const nome = perfil?.empresa_nome.trim();
    return nome ? { "o seu nome": nome } : {};
  }, [orc, perfil]);

  const lista = mensagensVisiveis(MENSAGENS, orc);
  const grupos = lista.reduce<{ grupo: string; itens: MensagemBonus[] }[]>((acc, m) => {
    const ultimo = acc[acc.length - 1];
    if (ultimo && ultimo.grupo === m.grupo) ultimo.itens.push(m);
    else acc.push({ grupo: m.grupo, itens: [m] });
    return acc;
  }, []);
  const telefone = orc && numeroWhatsapp(orc.cliente_telefone) ? orc.cliente_telefone : "";

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("orc.mensagens.titulo")}</h1>
        <Link to={orc?.id ? `/o/${orc.id}` : "/"} className="shrink-0 rounded-lg border border-border px-3 py-2 text-sm font-medium">
          {t("orc.mensagens.voltar")}
        </Link>
      </div>
      <p className="text-sm text-muted-foreground">{t("orc.mensagens.intro")}</p>

      {orc && (
        <p className="rounded-xl border border-primary/40 bg-primary/5 p-3 text-sm">
          {t("orc.mensagens.preenchidas", { cliente: orc.cliente_nome.trim() || t("orc.lista.semNome"), numero: orc.numero ?? "" })}
        </p>
      )}
      {erro && <p className="text-sm text-destructive">{t("orc.mensagens.erro")}</p>}

      <nav aria-label={t("orc.mensagens.indice")} className="flex flex-wrap gap-2">
        {grupos.map((g) => (
          <a key={g.grupo} href={`#m${g.itens[0].n}`} className="rounded-full border border-border px-3 py-1.5 text-xs font-medium">
            {g.grupo}
          </a>
        ))}
      </nav>

      {grupos.map((g) => (
        <div key={g.grupo} className="space-y-3">
          <h2 className="pt-2 text-lg font-bold">{g.grupo}</h2>
          <ul className="space-y-3">
            {g.itens.map((m) => (
              <Cartao key={m.n} m={m} texto={preencher(m.texto, valores)} telefone={telefone} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
};

export default Mensagens;
