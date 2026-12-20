import { Fragment, type ReactNode } from "react";

// Mini-markdown seguro para os textos legais: só gera elementos React (nunca HTML cru).
// Suporta ###, parágrafos, listas «-» e «1.», tabelas, **negrito**, *itálico*, `código`, [links](https://…) e ---.

const EMAIL = /([\w.+-]+@[\w-]+\.[\w.]+)/;

function emLinha(texto: string, chave: string): ReactNode[] {
  const partes: ReactNode[] = [];
  const re = /(\[[^\]]+\]\(https:\/\/[^)\s]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  const simples = (s: string) => {
    s.split(EMAIL).forEach((p, j) => {
      if (!p) return;
      if (EMAIL.test(p) && /^[\w.+-]+@[\w-]+\.[\w.]+$/.test(p)) {
        partes.push(
          <a key={`${chave}-e${i}-${j}`} href={`mailto:${p}`} className="underline underline-offset-2">
            {p}
          </a>,
        );
      } else partes.push(<Fragment key={`${chave}-t${i}-${j}`}>{p}</Fragment>);
    });
  };
  while ((m = re.exec(texto))) {
    if (m.index > ultimo) simples(texto.slice(ultimo, m.index));
    const tok = m[0];
    const k = `${chave}-${i++}`;
    const link = tok.match(/^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/);
    if (link)
      partes.push(
        <a key={k} href={link[2]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          {link[1]}
        </a>,
      );
    else if (tok.startsWith("**")) partes.push(<strong key={k}>{emLinha(tok.slice(2, -2), k)}</strong>);
    else if (tok.startsWith("`")) partes.push(<code key={k} className="rounded bg-[#efe9df] px-1 text-[0.92em]">{tok.slice(1, -1)}</code>);
    else partes.push(<em key={k}>{emLinha(tok.slice(1, -1), k)}</em>);
    ultimo = m.index + tok.length;
  }
  if (ultimo < texto.length) simples(texto.slice(ultimo));
  return partes;
}

const celulas = (linha: string) =>
  linha
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

export default function Markdown({ texto }: { texto: string }) {
  const linhas = texto.replace(/\r/g, "").split("\n");
  const blocos: ReactNode[] = [];
  let i = 0;
  let n = 0;
  while (i < linhas.length) {
    const l = linhas[i];
    const k = `b${n++}`;
    if (!l.trim()) {
      i++;
      continue;
    }
    if (/^#{2,4} /.test(l)) {
      blocos.push(
        <h2 key={k} className="mt-8 text-xl font-black tracking-tight">
          {emLinha(l.replace(/^#+ /, ""), k)}
        </h2>,
      );
      i++;
    } else if (/^-{3,}\s*$/.test(l)) {
      blocos.push(<hr key={k} className="my-6 border-[#e2dbcf]" />);
      i++;
    } else if (l.trim().startsWith("|")) {
      const tab: string[] = [];
      while (i < linhas.length && linhas[i].trim().startsWith("|")) tab.push(linhas[i++]);
      const [cab, , ...corpo] = tab;
      blocos.push(
        <div key={k} className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-[14px] leading-snug">
            <thead>
              <tr>
                {celulas(cab).map((c, j) => (
                  <th key={j} className="border-b-2 border-[#d8cfc0] px-2 py-2 align-bottom font-bold">
                    {emLinha(c, `${k}h${j}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {corpo.map((r, ri) => (
                <tr key={ri}>
                  {celulas(r).map((c, j) => (
                    <td key={j} className="border-b border-[#e2dbcf] px-2 py-2 align-top">
                      {emLinha(c, `${k}r${ri}c${j}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
    } else if (/^\s*([-*]|\d+\.) /.test(l)) {
      const numerada = /^\s*\d+\. /.test(l);
      const itens: string[] = [];
      while (i < linhas.length && /^\s*([-*]|\d+\.) /.test(linhas[i])) {
        itens.push(linhas[i].replace(/^\s*([-*]|\d+\.) /, ""));
        i++;
      }
      const Lista = numerada ? "ol" : "ul";
      blocos.push(
        <Lista key={k} className={`mt-3 space-y-1.5 pl-6 ${numerada ? "list-decimal" : "list-disc"}`}>
          {itens.map((it, j) => (
            <li key={j}>{emLinha(it, `${k}i${j}`)}</li>
          ))}
        </Lista>,
      );
    } else {
      const par: string[] = [];
      while (
        i < linhas.length &&
        linhas[i].trim() &&
        !/^#{2,4} /.test(linhas[i]) &&
        !linhas[i].trim().startsWith("|") &&
        !/^\s*([-*]|\d+\.) /.test(linhas[i]) &&
        !/^-{3,}\s*$/.test(linhas[i])
      )
        par.push(linhas[i++]);
      blocos.push(
        <p key={k} className="mt-3">
          {emLinha(par.join(" "), k)}
        </p>,
      );
    }
  }
  return <div className="text-[16px] leading-relaxed">{blocos}</div>;
}
