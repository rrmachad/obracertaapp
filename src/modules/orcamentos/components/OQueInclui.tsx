import { useId, useLayoutEffect, useRef, useState } from "react";
import { t } from "../i18n/t";
import { cobre, listaDePassos, MAX_LETRAS_PASSO, MAX_PASSOS, passosMarcados, sugestoesDe, type Passo } from "../lib/passos";

interface Props {
  chave: string | null;
  escolhidos: string[] | undefined;
  indice: number;
  aoMudar: (escolhidos: string[]) => void;
}

/** Campo de uma linha que cresce, para um passo comprido se ler inteiro no telemóvel. */
const TextoPasso = ({ valor, rotulo, aoEscrever }: { valor: string; rotulo: string; aoEscrever: (v: string) => void }) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [valor]);
  return (
    <textarea
      ref={ref}
      rows={1}
      value={valor}
      maxLength={MAX_LETRAS_PASSO}
      aria-label={rotulo}
      onChange={(e) => aoEscrever(e.target.value.replace(/\n/g, " "))}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      className="min-w-0 flex-1 resize-none overflow-hidden rounded-md border border-transparent bg-transparent px-1 py-2 text-base leading-snug focus:border-input focus:bg-background"
    />
  );
};

/** «O que está incluído» num serviço: fechado por omissão. Só o que fica marcado vai para o PDF. */
const OQueInclui = ({ chave, escolhidos, indice, aoMudar }: Props) => {
  const [aberto, setAberto] = useState(false);
  const [lista, setLista] = useState<(Passo & { id: number })[]>(() => listaDePassos(escolhidos, chave).map((p, id) => ({ ...p, id })));
  const proximo = useRef(lista.length);
  const [novo, setNovo] = useState("");
  const zona = useId();
  const marcados = passosMarcados(lista);
  const sugestao = sugestoesDe(chave);
  const faltaSugestao = sugestao.some((s) => !lista.some((p) => p.marcado && cobre(p.texto, s)));
  const cheio = marcados.length >= MAX_PASSOS;

  const mudar = (l: (Passo & { id: number })[]) => {
    setLista(l);
    aoMudar(passosMarcados(l));
  };

  const acrescentar = () => {
    const texto = novo.replace(/\s+/g, " ").trim();
    if (!texto || cheio) return;
    setNovo("");
    // Se já lá estiver por marcar, marca-se em vez de repetir.
    const igual = lista.find((p) => p.texto.trim().toLowerCase() === texto.toLowerCase());
    mudar(igual ? lista.map((p) => (p === igual ? { ...p, marcado: true } : p)) : [...lista, { texto, marcado: true, id: proximo.current++ }]);
  };

  const usarTudo = () => {
    const marcada = lista.map((p) => (sugestao.some((s) => cobre(p.texto, s)) ? { ...p, marcado: true } : p));
    const removidos = sugestao.filter((s) => !lista.some((p) => cobre(p.texto, s)));
    mudar([...marcada, ...removidos.map((texto) => ({ texto, marcado: true, id: proximo.current++ }))]);
  };

  return (
    <div className="mt-2 border-t border-border pt-1" data-testid={`incluido-${indice}`}>
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-controls={zona}
        className="flex min-h-11 w-full items-center gap-2 text-left text-sm"
      >
        <span className="flex-1 font-semibold">{t("orc.incluido.titulo")}</span>
        <span className={marcados.length ? "font-medium text-primary" : "text-muted-foreground"}>
          {marcados.length === 0 ? t("orc.incluido.opcional") : marcados.length === 1 ? t("orc.incluido.um") : t("orc.incluido.varios", { n: marcados.length })}
        </span>
        <span aria-hidden="true" className="text-muted-foreground">
          {aberto ? "▴" : "▾"}
        </span>
      </button>

      {!aberto && marcados.length > 0 && <p className="pb-1 text-sm leading-snug text-muted-foreground">{marcados.join(" · ")}</p>}

      {aberto && (
        <div id={zona} className="space-y-2 pb-1">
          <p className="text-xs leading-relaxed text-muted-foreground">{t(sugestao.length ? "orc.incluido.ajuda" : "orc.incluido.ajudaLivre")}</p>
          {faltaSugestao && (
            <button type="button" onClick={usarTudo} className="h-11 w-full rounded-lg border border-primary text-sm font-semibold text-primary">
              {t("orc.incluido.usarTudo")}
            </button>
          )}
          {lista.length > 0 && (
            <ul>
              {lista.map((p, i) => (
                <li key={p.id} className="flex items-start border-b border-border last:border-0">
                  <label className="flex h-11 w-9 shrink-0 items-center">
                    <input
                      type="checkbox"
                      className="h-5 w-5 accent-[hsl(var(--primary))]"
                      checked={p.marcado}
                      disabled={!p.marcado && cheio}
                      aria-label={t("orc.incluido.marcar", { passo: p.texto })}
                      onChange={(e) => mudar(lista.map((x) => (x.id === p.id ? { ...x, marcado: e.target.checked } : x)))}
                    />
                  </label>
                  {/* Escrever num passo é escolhê-lo: fica marcado, à vista. */}
                  <TextoPasso
                    valor={p.texto}
                    rotulo={t("orc.incluido.editar", { n: i + 1 })}
                    aoEscrever={(texto) => mudar(lista.map((x) => (x.id === p.id ? { ...x, texto, marcado: x.marcado || !cheio } : x)))}
                  />
                  <button
                    type="button"
                    onClick={() => mudar(lista.filter((x) => x.id !== p.id))}
                    aria-label={t("orc.incluido.remover", { passo: p.texto })}
                    className="flex h-11 w-10 shrink-0 items-center justify-center text-lg text-muted-foreground"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          {cheio ? (
            <p className="text-xs text-muted-foreground">{t("orc.incluido.limite", { n: MAX_PASSOS })}</p>
          ) : (
            <div className="flex gap-2">
              <input
                value={novo}
                maxLength={MAX_LETRAS_PASSO}
                placeholder={t("orc.incluido.novo")}
                aria-label={t("orc.incluido.novo")}
                enterKeyHint="done"
                onChange={(e) => setNovo(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    acrescentar();
                  }
                }}
                // Quem escreve e toca logo em «Gerar PDF» não perde o passo.
                onBlur={acrescentar}
                className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-base"
              />
              <button type="button" onClick={acrescentar} className="h-11 shrink-0 rounded-lg border border-border px-3 text-sm font-semibold">
                {t("orc.incluido.acrescentar")}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OQueInclui;
