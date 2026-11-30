# Método da varredura de preços (Portugal, 30/11/2026)

Objetivo: preços de referência de **mão de obra, sem IVA, sem material** para a app Obra Certa · Orçamentos por Voz.
O PDF do orçamento diz «não inclui material»; por isso cada preço final tem de ser só mão de obra.

## Recolha
- Cada valor encontrado vira **uma linha** no CSV de pontos de dados (`pontos-<oficio>.csv`), mesmo que repetido.
- Colunas: `servico_chave, valor, unidade, inclui_material (sim/nao/desconhecido), inclui_iva (sim/nao/desconhecido), regiao (Lisboa/Porto/Centro/Norte/Alentejo/Algarve/Ilhas/Nacional), tipo_fonte, fonte_url, data_fonte, citacao_curta, notas`.
- `tipo_fonte`: `cype` (Gerador de Preços, mão de obra derivada), `marketplace_guia` (Habitissimo, Fixando, Zaask, StarOfService, Prummo, Nino, worker.pt…), `empresa_tabela` (tabela publicada por empresa de obras), `contrato_publico` (base.gov.pt, cadernos de encargos, mapas de quantidades com preços unitários), `anuncio` (OLX, CustoJusto, Facebook público), `forum` (Forum da Casa, Reddit…), `imprensa` (idealista/news, DECO, jornais), `associacao` (AICCOPN, APCMC, Ordem).
- Mínimo: **3 fontes independentes por serviço**, procurar 5+. Duas páginas do mesmo site contam como uma fonte.
- Procurar diferenças regionais (Lisboa/Porto vs interior/Algarve).

## Normalização
- Com IVA → dividir por 1,23 (ou 1,06 se a fonte indicar taxa reduzida em reabilitação de habitação).
- Com material → usar só a parcela de mão de obra quando a fonte a separa (CYPE separa sempre); senão, registar e marcar «não usado no cálculo».
- Nunca inventar. Valores derivados ficam marcados «derivado de …».

## Proposta por serviço (no `.md` do ofício)
- `mínimo` ≈ percentil 20, `justo` ≈ mediana, `premium` ≈ percentil 80 dos pontos válidos (só mão de obra, sem IVA).
- Confiança: **alta** = 4+ fontes independentes de 2+ tipos, dispersão do «justo» dentro de ±30%; **média** = 3 fontes; **baixa** = menos de 3 ou muito dispersas.
- Indicar fator regional se as fontes o mostrarem.
- Sinónimos: como um profissional português diria o serviço ao telemóvel (e variantes do Brasil, porque há muitos brasileiros a trabalhar em obras em Portugal).
