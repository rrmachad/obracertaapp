"""Gera a migração do catálogo de orçamentos: esquema + carga da tabela de preços v2.

Uso (na raiz do repositório):
    python scripts/gerar_seed_precos.py

Lê  scripts/orcamentos_migracao_esquema.sql e docs/precos/tabela-referencia-v2.csv
Escreve supabase/migrations/20261219000000_orcamentos_catalogo_e_orcamentos.sql
"""

import csv
import pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CSV = RAIZ / "docs/precos/tabela-referencia-v2.csv"
ESQUEMA = RAIZ / "scripts/orcamentos_migracao_esquema.sql"
SAIDA = RAIZ / "supabase/migrations/20261219000000_orcamentos_catalogo_e_orcamentos.sql"

UNIDADES = {"m²", "m", "un", "hora", "dia", "vg"}
CONFIANCAS = {"alta", "media", "baixa", "sem fonte"}


def q(texto: str | None) -> str:
    if texto is None or texto == "":
        return "null"
    return "'" + texto.replace("'", "''") + "'"


def num(texto: str) -> str:
    texto = (texto or "").strip()
    if not texto:
        return "null"
    float(texto)  # valida
    return texto


def arr(itens: list[str]) -> str:
    if not itens:
        return "'{}'::text[]"
    return "array[" + ", ".join(q(i) for i in itens) + "]::text[]"


def sinonimos(texto: str) -> list[str]:
    saida: list[str] = []
    for parte in texto.split(";"):
        s = parte.strip()
        if s.upper().startswith("BR:"):
            s = s[3:].strip()
        if s and s.lower() not in (x.lower() for x in saida):
            saida.append(s)
    return saida


def main() -> None:
    linhas = list(csv.DictReader(CSV.open(encoding="utf-8")))
    servicos: list[str] = []
    precos: list[str] = []
    for ordem, r in enumerate(linhas, start=1):
        assert r["unidade"] in UNIDADES, (r["chave"], r["unidade"])
        assert r["confianca"] in CONFIANCAS, (r["chave"], r["confianca"])
        mostrar = r["mostrar_precos"].strip() == "sim"
        if mostrar:
            assert r["preco_min"] and r["preco_justo"] and r["preco_premium"], r["chave"]
        servicos.append(
            "  ({chave}, {nome}, {sin}, {cat}, {un}, {lanc}, {ordem}, {nota}, {desl})".format(
                chave=q(r["chave"]),
                nome=q(r["nome"]),
                sin=arr(sinonimos(r["sinonimos"])),
                cat=q(r["categoria"]),
                un=q(r["unidade"]),
                lanc="true" if r["lancamento"].strip() == "sim" else "false",
                ordem=ordem,
                nota=q(r["nota_curta"]),
                desl=num(r["preco_minimo_deslocacao"]),
            )
        )
        precos.append(
            "  ({chave}, {pmin}, {pjus}, {pprem}, {conf}, {mostrar}, {nf}, {fontes}, {data})".format(
                chave=q(r["chave"]),
                pmin=num(r["preco_min"]),
                pjus=num(r["preco_justo"]),
                pprem=num(r["preco_premium"]),
                conf=q(r["confianca"]),
                mostrar="true" if mostrar else "false",
                nf=num(r["n_fontes_independentes"]),
                fontes=q(r["fontes_principais"]),
                data=q(r["data_referencia"]),
            )
        )

    n_lanc = sum(1 for r in linhas if r["lancamento"].strip() == "sim")
    seed = f"""-- {len(linhas)} serviços, {n_lanc} de lançamento.
insert into public.servicos_ref
  (chave, nome, sinonimos, categoria, unidade_padrao, lancamento, ordem, nota, preco_minimo_deslocacao)
values
{",\n".join(servicos)}
on conflict (chave) do update set
  nome = excluded.nome,
  sinonimos = excluded.sinonimos,
  categoria = excluded.categoria,
  unidade_padrao = excluded.unidade_padrao,
  lancamento = excluded.lancamento,
  ordem = excluded.ordem,
  nota = excluded.nota,
  preco_minimo_deslocacao = excluded.preco_minimo_deslocacao;

insert into public.precos_ref
  (servico_id, preco_min, preco_justo, preco_premium, confianca, mostrar_precos, n_fontes, fontes, data_referencia)
select s.id, v.pmin, v.pjus, v.pprem, v.conf, v.mostrar, v.nf, v.fontes, v.data::date
from (values
{",\n".join(precos)}
) as v(chave, pmin, pjus, pprem, conf, mostrar, nf, fontes, data)
join public.servicos_ref s on s.chave = v.chave
on conflict (servico_id, regiao) do update set
  preco_min = excluded.preco_min,
  preco_justo = excluded.preco_justo,
  preco_premium = excluded.preco_premium,
  confianca = excluded.confianca,
  mostrar_precos = excluded.mostrar_precos,
  n_fontes = excluded.n_fontes,
  fontes = excluded.fontes,
  data_referencia = excluded.data_referencia;
"""
    SAIDA.write_text(ESQUEMA.read_text(encoding="utf-8") + seed, encoding="utf-8", newline="\n")
    print(f"{SAIDA.relative_to(RAIZ)}: {len(linhas)} serviços ({n_lanc} de lançamento)")


if __name__ == "__main__":
    main()
