import { useState } from "react";
import { t } from "../i18n/t";
import type { Equipamento, Pessoa } from "../lib/diario";

// Quem esteve na obra e que equipamentos (só no Diário completo). Os dados têm o mesmo formato que o app
// do Brasil grava (profissionais {funcao, quantidade} e equipamentos {nome, quantidade}), por isso o PDF
// partilhado já os mostra. Sugestões em pt-PT; também se pode escrever outro nome.

export const FUNCOES_PT = ["Pedreiro", "Servente", "Ladrilhador", "Pintor", "Eletricista", "Canalizador", "Carpinteiro", "Estucador", "Serralheiro", "Encarregado"];
export const EQUIPAMENTOS_PT = ["Betoneira", "Andaime", "Martelo demolidor", "Rebarbadora", "Berbequim", "Escadote", "Gerador", "Compressor", "Contentor de entulho", "Mini-escavadora"];

interface Item {
  nome: string;
  quantidade: number;
}

/** Junta (soma a quantidade se o nome já existe, sem olhar a maiúsculas) ou acrescenta. */
export function juntarItem(lista: Item[], nome: string, quantidade = 1): Item[] {
  const n = nome.trim().slice(0, 60);
  if (!n) return lista;
  const i = lista.findIndex((x) => x.nome.toLowerCase() === n.toLowerCase());
  if (i < 0) return [...lista, { nome: n, quantidade }].slice(0, 30);
  return lista.map((x, j) => (j === i ? { ...x, quantidade: Math.min(99, x.quantidade + quantidade) } : x));
}

const Lista = ({
  titulo,
  rotuloOutro,
  sugestoes,
  itens,
  mudar,
  id,
}: {
  titulo: string;
  rotuloOutro: string;
  sugestoes: string[];
  itens: Item[];
  mudar: (l: Item[]) => void;
  id: string;
}) => {
  const [outro, setOutro] = useState("");
  const usados = new Set(itens.map((x) => x.nome.toLowerCase()));
  const total = itens.reduce((s, x) => s + x.quantidade, 0);
  const ajustar = (i: number, d: number) =>
    mudar(itens.flatMap((x, j) => (j !== i ? [x] : x.quantidade + d <= 0 ? [] : [{ ...x, quantidade: Math.min(99, x.quantidade + d) }])));

  return (
    <fieldset className="space-y-2" data-testid={id}>
      <legend className="text-sm font-medium">
        {titulo}
        {total > 0 && <span className="ml-1 text-muted-foreground">({total})</span>}
      </legend>
      {itens.length > 0 && (
        <ul className="space-y-1.5">
          {itens.map((x, i) => (
            <li key={x.nome} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-1.5">
              <span className="min-w-0 break-words text-sm">{x.nome}</span>
              <span className="flex shrink-0 items-center gap-1">
                <button type="button" onClick={() => ajustar(i, -1)} aria-label={t("diario.equipa.menos", { nome: x.nome })} className="h-9 w-9 rounded-full border border-border text-lg leading-none">
                  −
                </button>
                <span className="w-6 text-center text-sm font-semibold">{x.quantidade}</span>
                <button type="button" onClick={() => ajustar(i, 1)} aria-label={t("diario.equipa.mais", { nome: x.nome })} className="h-9 w-9 rounded-full border border-border text-lg leading-none">
                  +
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-1.5">
        {sugestoes
          .filter((s) => !usados.has(s.toLowerCase()))
          .map((s) => (
            <button key={s} type="button" onClick={() => mudar(juntarItem(itens, s))} className="rounded-full border border-border px-3 py-1.5 text-sm">
              + {s}
            </button>
          ))}
      </div>
      <div className="flex gap-2">
        <input
          value={outro}
          onChange={(e) => setOutro(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              mudar(juntarItem(itens, outro));
              setOutro("");
            }
          }}
          aria-label={rotuloOutro}
          placeholder={rotuloOutro}
          maxLength={60}
          className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-base"
        />
        <button
          type="button"
          onClick={() => {
            mudar(juntarItem(itens, outro));
            setOutro("");
          }}
          className="h-11 rounded-lg border border-border px-4 text-sm font-medium"
        >
          {t("diario.equipa.juntar")}
        </button>
      </div>
    </fieldset>
  );
};

const EquipaEquipamentos = ({
  equipa,
  equipamentos,
  mudarEquipa,
  mudarEquipamentos,
}: {
  equipa: Pessoa[];
  equipamentos: Equipamento[];
  mudarEquipa: (l: Pessoa[]) => void;
  mudarEquipamentos: (l: Equipamento[]) => void;
}) => (
  <div className="space-y-4">
    <Lista
      id="equipa"
      titulo={t("diario.equipa.titulo")}
      rotuloOutro={t("diario.equipa.outraFuncao")}
      sugestoes={FUNCOES_PT}
      itens={equipa.map((p) => ({ nome: p.funcao, quantidade: p.quantidade }))}
      mudar={(l) => mudarEquipa(l.map((x) => ({ funcao: x.nome, quantidade: x.quantidade })))}
    />
    <Lista
      id="equipamentos"
      titulo={t("diario.equipa.equipamentos")}
      rotuloOutro={t("diario.equipa.outroEquipamento")}
      sugestoes={EQUIPAMENTOS_PT}
      itens={equipamentos}
      mudar={mudarEquipamentos}
    />
  </div>
);

export default EquipaEquipamentos;
