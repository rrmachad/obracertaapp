"""Gera os conteúdos do módulo de orçamentos a partir das entregas do cofre.

Uso (da raiz do repositório):
  python scripts/gerar_conteudos_orcamentos.py <paginas-legais.md> <bonus-mensagens.md>

Saídas:
  src/modules/orcamentos/conteudos/legais.ts    (secções 1, 2 e 3; sem cabeçalho, notas, Resultado nem Ajustes)
  src/modules/orcamentos/conteudos/mensagens.ts (as 16 mensagens do bónus «Mensagens que Fecham Obra»)
"""
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "src/modules/orcamentos/conteudos"
CABECALHO = "// Gerado por scripts/gerar_conteudos_orcamentos.py. Não editar à mão.\n"


def seccoes_h2(texto: str) -> dict[str, str]:
    partes = re.split(r"^## ", texto, flags=re.M)
    return {p.split("\n", 1)[0].strip(): p.split("\n", 1)[1] if "\n" in p else "" for p in partes[1:]}


COOKIES_MARKETING = (
    "O Obra Certa usa o armazenamento estritamente necessário para manter a sua sessão iniciada e a app a funcionar.\n\n"
    "**Cookies de marketing (só com o seu consentimento):** se carregar em «Aceitar» no aviso de cookies, ativamos a CashFlow, "
    "uma ferramenta de medição de anúncios, que regista a visita, a origem do clique (por exemplo, o anúncio de onde veio) e a compra, "
    "e envia esses eventos à Meta pela API de Conversões, para medirmos os nossos anúncios. Se carregar em «Recusar», nada disto é carregado. "
    "Pode mudar a sua escolha a qualquer momento no link «Cookies», no fundo da página de vendas."
)


def legais(caminho: Path) -> dict[str, str]:
    s = seccoes_h2(caminho.read_text(encoding="utf-8"))
    mapa = {"privacidade": "1 · Política de Privacidade", "termos": "2 · Termos e Condições", "reembolso": "3 · Política de Reembolso"}
    saida = {}
    for chave, titulo in mapa.items():
        corpo = s[titulo]
        linhas = corpo.strip().split("\n")
        # 1.ª linha: «**URL:** `…` · **Última atualização:** 19 de dezembro de 2026» -> só a data.
        m = re.search(r"Última atualização:\*\*\s*(.+)$", linhas[0])
        if m:
            linhas[0] = f"*Última atualização: {m.group(1).strip()}*"
        corpo = "\n".join(linhas).strip()
        corpo = re.sub(r"\n-{3,}\s*$", "", corpo).strip()
        # A app não tem link público do orçamento (o PDF segue como ficheiro): tira a linha da tabela
        # e a menção ao link na conservação, até o .md do cofre ser alinhado (pedido do Orquestrador, 19/12).
        corpo = "\n".join(l for l in corpo.split("\n") if not (l.startswith("|") and "obracerta.pro/o/" in l))
        corpo = corpo.replace("**PDF e link do orçamento:**", "**PDF do orçamento:**")
        assert "obracerta.pro/o/" not in corpo, chave
        # Secção 8 (cookies): a CashFlow passou a ser o rastreamento oficial (19/12), com consentimento.
        if chave == "privacidade":
            antigo = re.search(r"(### 8\. Cookies[^\n]*\n)(.+?)(?=\n### )", corpo, flags=re.S)
            assert antigo, "secção 8 da privacidade"
            corpo = corpo.replace(antigo.group(2), COOKIES_MARKETING)
        assert "Notas para o dono" not in corpo and not re.search(r"^## ", corpo, flags=re.M), chave
        saida[chave] = corpo
    return saida


def mensagens(caminho: Path) -> list[dict]:
    texto = caminho.read_text(encoding="utf-8")
    grupo = ""
    lista = []
    for bloco in re.split(r"^(?=## |### )", texto, flags=re.M):
        cab = bloco.split("\n", 1)[0]
        if cab.startswith("## "):
            nome = cab[3:].strip()
            if nome in ("Notas para a revisão", "Resultado", "Ajustes"):
                break
            grupo = nome
            continue
        m = re.match(r"### (\d+) · (.+)", cab)
        if not m:
            continue
        corpo = bloco.split("\n", 1)[1]
        quando = re.search(r"\*\*Quando usar:\*\*\s*(.+)", corpo)
        atencao = re.search(r"\*\*Atenção:\*\*\s*(.+)", corpo)
        porque = re.search(r"\*Porque funciona:\*\s*(.+)", corpo)
        citacao = [l[2:] if l.startswith("> ") else l[1:] for l in corpo.split("\n") if l.startswith(">")]
        sugestoes = re.findall(r"^- (.+)$", corpo.split("**Sugestões", 1)[1], flags=re.M) if "**Sugestões" in corpo else []
        limpar = lambda t: re.sub(r"`([^`]+)`", r"\1", re.sub(r"\[HIPÓTESE[^\]]*\]", "", t)).strip() if t else ""
        lista.append({
            "n": int(m.group(1)),
            "grupo": grupo,
            "titulo": m.group(2).strip(),
            "quando": limpar(quando.group(1)) if quando else "",
            "atencao": limpar(atencao.group(1)) if atencao else "",
            "texto": "\n".join(citacao).strip(),
            "porque": limpar(porque.group(1)) if porque else "",
            "sugestoes": sugestoes,
        })
    assert [x["n"] for x in lista] == list(range(1, 17)), [x["n"] for x in lista]
    assert all(x["texto"] for x in lista)
    return lista


def main():
    legal, bonus = Path(sys.argv[1]), Path(sys.argv[2])
    DESTINO.mkdir(parents=True, exist_ok=True)
    l = legais(legal)
    (DESTINO / "legais.ts").write_text(
        CABECALHO + "export const LEGAIS = " + json.dumps(l, ensure_ascii=False, indent=2) + " as const;\n",
        encoding="utf-8", newline="\n")
    ms = mensagens(bonus)
    (DESTINO / "mensagens.ts").write_text(
        CABECALHO
        + "export interface MensagemBonus {\n  n: number;\n  grupo: string;\n  titulo: string;\n  quando: string;\n"
        + "  atencao: string;\n  texto: string;\n  porque: string;\n  sugestoes: string[];\n}\n\n"
        + "export const MENSAGENS: MensagemBonus[] = " + json.dumps(ms, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8", newline="\n")
    print(f"legais: {', '.join(f'{k} {len(v)} car.' for k, v in l.items())}; mensagens: {len(ms)}")


if __name__ == "__main__":
    main()
