import { useEffect, useRef, useState } from "react";
import { t } from "../i18n/t";
import type { Item, Servico } from "../lib/dados";
import { formatarEuro } from "../lib/moeda";
import { passosDitos } from "../lib/passos";
import { FalhaVoz, interpretarAudio, itemDoFalado, precoDito, tipoDeGravacao, vozDisponivel, type RespostaVoz } from "../lib/voz";

const MAX_SEGUNDOS = 60;

type Estado =
  | { fase: "parado" }
  | { fase: "a_ouvir"; segundos: number }
  | { fase: "a_perceber" }
  | { fase: "rever"; resposta: RespostaVoz; escolhidos: boolean[]; usarCliente: boolean }
  | { fase: "erro"; mensagem: string };

interface Props {
  catalogo: Servico[];
  /** Nome do cliente já escrito: se houver, o nome dito não o substitui sem o profissional escolher. */
  clienteAtual?: string;
  aoAcrescentar: (itens: Item[], cliente_nome?: string) => void;
}

const FalarServicos = ({ catalogo, clienteAtual = "", aoAcrescentar }: Props) => {
  const [ativa, setAtiva] = useState(false);
  const [estado, setEstado] = useState<Estado>({ fase: "parado" });
  const gravador = useRef<MediaRecorder | null>(null);
  const relogio = useRef<number | null>(null);

  useEffect(() => {
    let vivo = true;
    void vozDisponivel().then((v) => vivo && setAtiva(v));
    return () => {
      vivo = false;
      pararTudo();
    };
  }, []);

  function pararTudo() {
    if (relogio.current) window.clearInterval(relogio.current);
    relogio.current = null;
    const g = gravador.current;
    if (g && g.state !== "inactive") g.stop();
  }

  async function comecar() {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setEstado({ fase: "erro", mensagem: t("orc.voz.erro.sem_microfone") });
      return;
    }
    const tipo = tipoDeGravacao();
    const g = tipo ? new MediaRecorder(stream, { mimeType: tipo, audioBitsPerSecond: 32000 }) : new MediaRecorder(stream);
    const partes: Blob[] = [];
    g.ondataavailable = (e) => e.data.size && partes.push(e.data);
    g.onstop = () => {
      stream.getTracks().forEach((tr) => tr.stop());
      const audio = new Blob(partes, { type: (g.mimeType || tipo || "audio/webm").split(";")[0] });
      void enviar(audio);
    };
    gravador.current = g;
    g.start();
    setEstado({ fase: "a_ouvir", segundos: 0 });
    const inicio = Date.now();
    relogio.current = window.setInterval(() => {
      const s = Math.floor((Date.now() - inicio) / 1000);
      if (s >= MAX_SEGUNDOS) parar();
      else setEstado({ fase: "a_ouvir", segundos: s });
    }, 250);
  }

  function parar() {
    if (relogio.current) window.clearInterval(relogio.current);
    relogio.current = null;
    setEstado({ fase: "a_perceber" });
    const g = gravador.current;
    if (g && g.state !== "inactive") g.stop();
  }

  async function enviar(audio: Blob) {
    if (audio.size < 1000) {
      setEstado({ fase: "erro", mensagem: t("orc.voz.erro.curto") });
      return;
    }
    setEstado({ fase: "a_perceber" });
    try {
      const resposta = await interpretarAudio(audio);
      if (!resposta.itens.length) {
        setEstado({ fase: "erro", mensagem: resposta.texto ? t("orc.voz.erro.nada", { texto: resposta.texto }) : t("orc.voz.erro.silencio") });
        return;
      }
      setEstado({ fase: "rever", resposta, escolhidos: resposta.itens.map(() => true), usarCliente: !!resposta.cliente_nome && !clienteAtual.trim() });
    } catch (e) {
      const codigo = e instanceof FalhaVoz ? e.codigo : "falhou";
      setEstado({ fase: "erro", mensagem: t(`orc.voz.erro.${codigo}`) });
    }
  }

  function confirmar() {
    if (estado.fase !== "rever") return;
    const novos = estado.resposta.itens.filter((_, i) => estado.escolhidos[i]).map((f) => itemDoFalado(f, catalogo, estado.resposta.texto));
    const cliente = estado.usarCliente && estado.resposta.cliente_nome ? estado.resposta.cliente_nome : undefined;
    if (novos.length || cliente) aoAcrescentar(novos, cliente);
    setEstado({ fase: "parado" });
  }

  if (!ativa) return null;

  if (estado.fase === "a_ouvir" || estado.fase === "a_perceber") {
    const aOuvir = estado.fase === "a_ouvir";
    return (
      <div className="rounded-xl border-2 border-primary bg-primary/5 p-4 text-center" aria-live="polite">
        <button
          type="button"
          onClick={aOuvir ? parar : undefined}
          disabled={!aOuvir}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg disabled:opacity-70"
          aria-label={aOuvir ? t("orc.voz.parar") : t("orc.voz.aPerceber")}
        >
          {aOuvir ? <span className="h-7 w-7 rounded-sm bg-primary-foreground" /> : <span className="h-8 w-8 animate-spin rounded-full border-4 border-primary-foreground border-t-transparent" />}
        </button>
        <p className="mt-3 font-semibold">{aOuvir ? t("orc.voz.aOuvir", { s: estado.segundos }) : t("orc.voz.aPerceber")}</p>
        {aOuvir && <p className="mt-1 text-sm text-muted-foreground">{t("orc.voz.exemplo")}</p>}
      </div>
    );
  }

  if (estado.fase === "rever") {
    const n = estado.escolhidos.filter(Boolean).length;
    return (
      <div className="space-y-3 rounded-xl border-2 border-primary bg-background p-4" data-testid="rever-voz">
        <p className="text-sm text-muted-foreground">
          {t("orc.voz.ouvi")} <span className="italic text-foreground">«{estado.resposta.texto}»</span>
        </p>
        {estado.resposta.cliente_nome && (
          <label className="flex min-h-12 items-center gap-3 rounded-lg border border-border p-3" data-testid="voz-cliente">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[hsl(var(--primary))]"
              checked={estado.usarCliente}
              onChange={(e) => setEstado({ ...estado, usarCliente: e.target.checked })}
            />
            <span className="flex-1">
              <span className="block text-sm text-muted-foreground">{t(clienteAtual.trim() ? "orc.voz.trocarCliente" : "orc.voz.cliente")}</span>
              <span className="block font-medium">{estado.resposta.cliente_nome}</span>
            </span>
          </label>
        )}
        <ul className="space-y-2">
          {estado.resposta.itens.map((f, i) => (
            <li key={i}>
              <label className="flex min-h-12 items-center gap-3 rounded-lg border border-border p-3">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-[hsl(var(--primary))]"
                  checked={estado.escolhidos[i]}
                  onChange={(e) => setEstado({ ...estado, escolhidos: estado.escolhidos.map((v, j) => (j === i ? e.target.checked : v)) })}
                />
                <span className="flex-1">
                  <span className="block font-medium">{f.descricao}</span>
                  <span className="block text-sm text-muted-foreground">
                    {f.quantidade !== null ? `${f.quantidade.toLocaleString("pt-PT")} ${f.unidade}` : precoDito(f, formatarEuro) && f.preco_total ? t("orc.voz.verba") : t("orc.voz.semQuantidade")}
                    {precoDito(f, formatarEuro) && ` · ${t("orc.voz.aPreco", { preco: precoDito(f, formatarEuro)! })}`}
                    {!f.chave && !precoDito(f, formatarEuro) && ` · ${t("orc.voz.foraTabela")}`}
                  </span>
                  {passosDitos(f.incluido, f.chave).length > 0 && (
                    <span className="mt-1 block text-sm" data-testid={`voz-incluido-${i}`}>
                      {t("orc.voz.inclui", { passos: passosDitos(f.incluido, f.chave).join(" · ") })}
                    </span>
                  )}
                </span>
              </label>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setEstado({ fase: "parado" })} className="h-12 rounded-lg border border-border font-semibold">
            {t("orc.voz.cancelar")}
          </button>
          <button type="button" onClick={confirmar} disabled={n === 0 && !estado.usarCliente} className="h-12 rounded-lg bg-primary font-semibold text-primary-foreground disabled:opacity-50">
            {n === 0 && estado.usarCliente ? t("orc.voz.soCliente") : t("orc.voz.acrescentar", { n })}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => void comecar()}
        className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-primary text-lg font-bold text-primary-foreground shadow-md active:scale-[0.99]"
        data-testid="botao-falar"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8" />
        </svg>
        {t("orc.voz.falar")}
      </button>
      {estado.fase === "erro" && (
        <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive" role="alert">
          {estado.mensagem}
        </p>
      )}
      <p className="text-center text-xs text-muted-foreground">{t("orc.voz.ouEscreva")}</p>
    </div>
  );
};

export default FalarServicos;
