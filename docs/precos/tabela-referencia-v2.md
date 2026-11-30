# Tabela de referência v2 — Obra Certa · Orçamentos por Voz (Portugal)

**Data de referência:** 30/11/2026 · **Ficheiro de dados:** `tabela-referencia-v2.csv` (93 serviços, 33 de lançamento)
**Âmbito:** igual à v1: só **mão de obra**, em **€ sem IVA**, **sem material** (nem andaimes nem contentor; o contentor continua como linha «não é mão de obra»).
**Base:** v1 (`tabela-referencia-v1.csv`, 891 pontos da 1.ª ronda) + pontos da 2.ª ronda (`pesquisa/r2-pontos-instalacoes.csv`, `r2-pontos-acabamentos.csv`, `r2-pontos-pedreiro.csv`; só os marcados como usados ou válidos) + correções e divisões propostas em `r2-instalacoes.md`, `r2-acabamentos.md` e `r2-pedreiro-regioes.md`. Recalculado de raiz com as regras da v1. Nenhum valor inventado: todos os números saem de pontos registados nos CSV.

---

## 1. Resumo

- **Confiança, toda a tabela:** 7 alta · 42 média · 29 baixa · 15 sem fonte.
- **Lançamento (33):** 7 alta · 19 média · 6 baixa · 1 sem fonte.
- **Lançamento que mostra os 3 preços** (alta ou média, `mostrar_precos = sim`): 26 serviços.
- **Lançamento sem preços sugeridos** (`mostrar_precos = nao`, o profissional escreve o seu): `barramento_parede` (baixa), `abertura_rocos` (baixa), `remocao_azulejo` (baixa), `impermeabilizacao_terraco` (baixa), `ponto_agua` (baixa), `sanita_suspensa` (sem fonte), `quadro_eletrico` (baixa).

| demonstração na página de vendas | mínimo | justo | premium | confiança |
|---|---:|---:|---:|---|
| `reboco_interior` (m²) | 9,5 | 13,5 | 15 | média |
| `pintura_interior_paredes` (m²) | 5 | 7 | 8,5 | alta |

---

## 2. Regras (as da v1, sem alterações)

1. Pontos válidos: só mão de obra, sem IVA, de 2023 em diante (páginas sem data entram e ficam assinaladas). Cada extremo de um intervalo publicado conta como um ponto.
2. Material «desconhecido»: entra quando o material é pequeno ou fornecido à parte; fica fora quando o material pesa e a fonte não o separa.
3. IVA: divido por 1,23 só quando a fonte diz que o preço tem IVA e nos preços de retalho ao consumidor (Leroy Merlin, Worten Resolve). Na 2.ª ronda isto aplica-se também à AGA Home (diz «IVA incluído») e à Pearls of Portugal («including VAT»). A Worten passa a 15,44 (tomada), 48,77 (sanita) e 69,91 (sanita com remoção), mesmo onde o relatório da 2.ª ronda usou o valor bruto.
4. CYPE: uma fonte; só fichas com a base horária atual (oficial ≈ 27–28 €/h). Fichas a 16–20 €/h ficam fora. Os custos horários da CYPE nunca entram como preço à hora.
5. Mínimo = P20, justo = mediana, premium = P80. Arredondamento: 0,50 € abaixo de 20 €, 1 € de 20 a 100 €, 5 € acima de 100 €. Com 2 pontos, mínimo e premium são os próprios pontos; se P20 ou P80 coincidem com a mediana depois de arredondar, uso o menor ou o maior ponto.
6. Fontes independentes contam por grupo, não por página. **Todos os anúncios OLX contam como um só grupo** (regra do `METODO.md`: «duas páginas do mesmo site contam como uma fonte»), mesmo de anunciantes diferentes. O relatório de acabamentos contou cada anúncio como fonte; aqui não. Os pontos continuam todos no cálculo.
7. Confiança: **alta** = 4+ fontes de 2+ tipos e P20 ≥ 0,7 × mediana e P80 ≤ 1,3 × mediana; **média** = 3+ fontes; **baixa** = 2 fontes, valores derivados ou pontos de âmbito aproximado; **sem fonte** = menos de 2 fontes (preços vazios).
8. Confiança forçada a «baixa» por âmbito aproximado ou pontos derivados (item 7): `barramento_parede` (pontos de «preparação», não de barramento completo (v1)); `rodape` (as fontes não dizem o tipo de rodapé e os 3 preços de MDF/laminado (Leroy Merlin, OLX, CYPE) ficam em 2–3,50 €/m: estes 5–15 €/m serão outro âmbito (maciço, cerâmico, com acabamento)); `impermeabilizacao_terraco` (sem o QAW060 só a CYPE NLG070 é limpa: Obras em Casa é derivado (total menos tela de fórum) e a página Habitissimo contradiz-se (4–12 vs 25)); `telhado_revisao_geral` (valores incluem tinta impermeabilizante (v1)); `quadro_eletrico` (mistura troca simples (60–280) e pré-instalação/quadro novo; 2 dos 5 pontos são horas × tarifa (derivados); P20 = 0,34 × mediana).

---

## 3. Política de credibilidade (nova na v2)

**Regra:** a app só mostra os três preços sugeridos (mínimo, justo, premium) quando a confiança é **alta** ou **média**. Coluna nova `mostrar_precos`:

| confiança | `mostrar_precos` | o que a app faz |
|---|---|---|
| alta | `sim` | mostra mínimo, justo e premium |
| média | `sim` | mostra mínimo, justo e premium |
| baixa | `nao` | não mostra preços; mostra a `nota_curta` (pede ao profissional que escreva o seu preço). Os valores calculados ficam no CSV, só para referência interna |
| sem fonte | `nao` | não há valores; mostra a `nota_curta` |

- A política aplica-se a **todas** as linhas da tabela (não só ao lançamento), pela mesma regra.
- Nas linhas `nao`, a `nota_curta` foi reescrita para dizer ao profissional que escreva o seu preço e não traz números, para a app não mostrar por outra via um preço fraco.
- Quando o profissional escreve o seu preço, a app deve guardá-lo (anónimo, por distrito): é assim que estas linhas saem de «baixa».

**Coluna nova `preco_minimo_deslocacao`** (€ sem IVA): valor mínimo a cobrar por um trabalho avulso, quando há dado explícito de serviço mínimo. Se `quantidade × preço` ficar abaixo, a app sugere este valor (ou avisa).

| chave | mínimo | evidência |
|---|---:|---|
| `troca_mecanismo_tomada` | 25 | Worten Resolve: mínimo de serviço 30 € (preço de retalho, ÷1,23 = 24,39); Eletricista Norte: deslocação 30 € com IVA (24,39); deslocação v1 P20 = 25 |
| `tomada_ponto_novo` | 25 | Worten Resolve: mínimo de serviço 30 € (preço de retalho, ÷1,23 = 24,39); Eletricista Norte: deslocação 30 € com IVA (24,39); deslocação v1 P20 = 25 |
| `ponto_luz` | 25 | Worten Resolve: mínimo de serviço 30 € (preço de retalho, ÷1,23 = 24,39); Eletricista Norte: deslocação 30 € com IVA (24,39); deslocação v1 P20 = 25 |

Valor escolhido: **25 € sem IVA** (os «30 €» publicados são preços ao consumidor, com IVA: 30 ÷ 1,23 = 24,39). Não pus mínimo noutras linhas: nos outros serviços ou não há dado de serviço mínimo ou o preço por unidade já fica acima. Candidato para a próxima versão: `pavimento_flutuante` (Leroy Merlin cobra 106 € com IVA até 8 m², 86,18 sem IVA; Remo Santos exige 10 m², 80 €), com só 2 fontes.

---

## 4. Conjunto de lançamento (33 serviços)

Partiu dos 30 da v1. As divisões da 2.ª ronda acrescentam 3 lugares (tomada ×2, sanita ×3, pladur parede passa a «simples»; rodapé passa a «MDF»). `troca_banheira_por_duche` e `gesso_cartonado_parede_isolamento_hidrofugo` ficam na tabela mas **fora** do lançamento (baixa / sem fonte; a app reconhece-os pelos sinónimos e pede o preço ao profissional).

| ofício | serviços | mostra preços |
|---|---|---|
| Pintura (4) | `pintura_interior_paredes`, `pintura_teto`, `pintura_fachada`, `barramento_parede` | sim, sim, sim, **não** |
| Estuques e pladur (3) | `estuque_projetado`, `gesso_cartonado_parede_simples`, `gesso_cartonado_teto` | sim, sim, sim |
| Alvenaria, rebocos e demolições (7) | `reboco_interior`, `reboco_exterior`, `levantar_parede_tijolo_11`, `abertura_rocos`, `picagem_reboco`, `demolicao_parede_tijolo`, `remocao_azulejo` | sim, sim, sim, **não**, sim, sim, **não** |
| Revestimentos e pavimentos (4) | `ceramico_pavimento`, `azulejo_parede`, `pavimento_flutuante`, `rodape_mdf` | sim, sim, sim, sim |
| Impermeabilização e isolamento (2) | `impermeabilizacao_terraco`, `etics_capoto` | **não**, sim |
| Canalização (6) | `ponto_agua`, `troca_sanita_simples`, `substituicao_sanita_com_remocao`, `sanita_suspensa`, `instalacao_lavatorio`, `base_duche` | **não**, sim, sim, **não**, sim, sim |
| Eletricidade (4) | `ponto_luz`, `troca_mecanismo_tomada`, `tomada_ponto_novo`, `quadro_eletrico` | sim, sim, sim, **não** |
| Caixilharia (1) | `substituicao_janela` | sim |
| À hora / ao dia (2) | `mao_obra_pedreiro_hora`, `mao_obra_dia` | sim, sim |

**Chaves que mudaram (para quem programa a app):**

| chave v1 | chave(s) v2 |
|---|---|
| `tomada` | `troca_mecanismo_tomada` (só trocar o aparelho) · `tomada_ponto_novo` (ponto novo com cabo) |
| `substituicao_loica_sanitaria` | `troca_sanita_simples` · `substituicao_sanita_com_remocao` · `sanita_suspensa` |
| `gesso_cartonado_parede` | `gesso_cartonado_parede_simples` · `gesso_cartonado_parede_isolamento_hidrofugo` |
| `rodape` (lançamento) | `rodape_mdf` (lançamento); `rodape` fica como linha genérica fora do lançamento |
| `base_duche` | `base_duche` (troca de base) · `troca_banheira_por_duche` (nova) |

Os sinónimos foram repartidos: «trocar a tomada» → troca de mecanismo; «tomada nova», «mais uma tomada» → ponto novo; «tirar a sanita velha» → com remoção; «sanita suspensa», «autoclismo embutido» → suspensa; «pladur hidrófugo», «placa verde», «pladur com lã» → isolamento/hidrófugo. Quando a frase é ambígua («pôr uma tomada»), a app deve perguntar «é trocar a que existe ou fazer uma nova?».

---

## 5. O que mudou face à v1

| chave | v1 (mín / justo / prem · conf.) | v2 (mín / justo / prem · conf.) | porquê |
|---|---|---|---|
| `pintura_fachada` | 6 / 7 / 11 · média | 6 / 7,5 / 11 · média | entra a CYPE RFP010 com a base atual (9,76 €/m²); sai a variante a 16,85 €/h. Passa a 4 fontes, mas a dispersão mantém «média» |
| `estuque_projetado` | 8,5 / 10 / 14,5 · média | 8 / 10 / 14,5 · média | CYPE corrigida de 9,73 para 8,27 (oficial 5,18 + ajudante 3,09, releitura da ficha); a máquina não entra |
| `gesso_cartonado_parede_simples` | 10 / 14 / 19 · média (`gesso_cartonado_parede`) | 9,5 / 11 / 15 · média | sem as fichas CYPE com lã/hidrófugo (16,84 e 19,08), que puxavam o justo; entra 1 anunciante OLX com «mão de obra» explícita (mesmo grupo OLX) |
| `gesso_cartonado_parede_isolamento_hidrofugo` | 10 / 14 / 19 · média (`gesso_cartonado_parede`) | — · sem fonte | nova; só CYPE FBY100 e FBY022 (1 fonte) |
| `pavimento_flutuante` | 7 / 9 / 10,5 · média | 7,5 / 8 / 10 · alta | +9 pontos: Leroy Merlin (7,72), Remo Santos (8), Senhor Faz Tudo (11,50) e 6 anúncios OLX (5–10). 7 fontes de 4 tipos |
| `rodape_mdf` | 4,5 / 10 / 15 · média (`rodape`) | 2,5 / 3 / 3,5 · média | só os pontos com tipo dito: Leroy Merlin 1,62, OLX 3, CYPE madeira 2,76 e laminado 3,30 |
| `rodape` | 4,5 / 10 / 15 · média | 7,5 / 10 / 15 · baixa | fica a linha genérica (fontes sem tipo de rodapé); forçada a baixa por conflito com o MDF; sai do lançamento |
| `impermeabilizacao_terraco` | 6,5 / 9 / 12 · média | 6 / 8 / 14,5 · baixa | sai a CYPE QAW060 (10,32, base 19,19 €/h). Forçada a baixa: Obras em Casa é derivado e a página Habitissimo contradiz-se |
| `reparacao_fuga` | — · sem fonte | 38 / 41 / 86 · baixa | entram AGA Home (40,65 fuga; 28,46 autoclismo) e Marketservice Coimbra (40–170) |
| `troca_sanita_simples` | 41 / 65 / 115 · média (`substituicao_loica_sanitaria`) | 38 / 45 / 49 · alta | Habitissimo 28,46, CYPE SAI010 38,12, Leroy Merlin 40,64, AGA 48,78, Worten 48,77, OLX 50. Pisos «a partir de»: o justo pode estar baixo |
| `substituicao_sanita_com_remocao` | 41 / 65 / 115 · média (`substituicao_loica_sanitaria`) | 80 / 85 / 140 · média | Worten 69,91, Fixando 95, Coimbra 80–150, idealista 80–150, Leroy Merlin 40,64 + 43,90 (derivado) |
| `sanita_suspensa` | 41 / 65 / 115 · média (`substituicao_loica_sanitaria`) | — · sem fonte | nova; só a ficha CYPE da loiça (42,08), sem estrutura: sem preço de mercado |
| `instalacao_lavatorio` | 35 / 50 / 72 · média | 42 / 60 / 93 · média | entra idealista 60–120 (via resumo). A divisão com/sem torneira não se vê nas fontes: fica uma chave |
| `base_duche` | 68 / 81 / 99 · média | 74 / 81 / 125 · média | entra Leroy Merlin 137,40 (base, silicone, válvula, sifão). O premium sobe |
| `troca_banheira_por_duche` | — (nova) | 315 / 340 / 555 · baixa | nova: Leroy Merlin 340,65 e idealista 300–700 (via resumo) |
| `troca_mecanismo_tomada` | 35 / 45 / 60 · média (`tomada`) | 6 / 10 / 11 · média | CYPE 4,21–6,73, Habitissimo 10 «desde», Atual 10, Worten 15,44. Com mínimo de 25 € por visita |
| `tomada_ponto_novo` | 35 / 45 / 60 · média (`tomada`) | 35 / 40 / 59 · média | os pontos da v1 + Atual 40. Justo desce de 45 para 40 |
| `quadro_eletrico` | 68 / 200 / 255 · média | 68 / 200 / 255 · baixa | valores iguais; forçada a baixa (troca e quadro novo misturados; 2 pontos são horas × tarifa). Atual 150–800 fica fora (material não indicado) |
| `substituicao_janela` | 66 / 100 / 130 · média | 65 / 85 / 100 · alta | entra Leroy Merlin 65,03 (vão preparado, sem remoção). 4 fontes de 4 tipos |
| `porta_interior` | — · sem fonte | 53 / 125 / 200 · baixa | entra Leroy Merlin 52,84 (lote de 5). Duas fontes muito afastadas (53 e 200) |
| `mao_obra_pedreiro_hora` | 12,5 / 15 / 29 · média | 12 / 15 / 24 · média | 2Work 13,13 / 11,74 confirmado no PDF; entram AICCOPN pedreiro 1.ª a 25% (15,76, confirmado), OLX 10 e Pearls of Portugal 12,20–20,33 |
| `mao_obra_dia` | 100 / 150 / 220 · média | 105 / 140 / 210 · média | entra AICCOPN 15,76 × 8 h = 126,08 (mesma regra do 2Work e do servente na v1) |

Sem alteração de valores (nenhum ponto novo válido): `pintura_interior_paredes`, `pintura_teto`, `barramento_parede`, `gesso_cartonado_teto`, `reboco_interior`, `reboco_exterior`, `levantar_parede_tijolo_11`, `abertura_rocos`, `picagem_reboco`, `demolicao_parede_tijolo`, `remocao_azulejo`, `ceramico_pavimento`, `azulejo_parede`, `etics_capoto` (CYPE ZFF002 reconfirmado com a base atual), `ponto_agua`, `ponto_luz`. O CYPE do rodapé cerâmico (2,56 / 2,95, base antiga) não estava na v1 e continua fora.

**As 5 maiores mudanças:**
1. **Rodapé de MDF/laminado: justo 10 → 3 €/m.** Os três preços com o tipo de rodapé dito (Leroy Merlin, OLX, CYPE) ficam todos em 1,60–3,30 €/m. Os 5–15 €/m da v1 não dizem o tipo e passam para uma linha genérica fora do lançamento, sem preços na app.
2. **Tomada dividida em duas:** trocar o mecanismo 6 / 10 / 11 € (com mínimo de 25 € por visita) e ponto novo 35 / 40 / 59 €. A v1 (35 / 45 / 60) cobrava uma troca como se fosse um ponto novo.
3. **Sanita dividida:** troca simples 38 / 45 / 49 € (**alta**, 6 fontes) e com remoção da antiga 80 / 85 / 140 € (média). A v1 (41 / 65 / 115) misturava os dois trabalhos. A sanita suspensa não tem preço de mercado.
4. **Política de credibilidade:** 7 serviços de lançamento deixam de mostrar preços. `quadro_eletrico` e `impermeabilizacao_terraco` descem de média para baixa (âmbitos misturados, pontos derivados, CYPE de base antiga retirado).
5. **Mais serviços em «alta»: 4 → 7 no lançamento.** Entram `pavimento_flutuante` (justo 9 → 8), `substituicao_janela` (justo 100 → 85) e `troca_sanita_simples`. Pladur de parede simples desce de 14 para 11 €/m² ao tirar as fichas CYPE com lã/hidrófugo.

---

## 6. Tabela completa (€ sem IVA, só mão de obra)

L = lançamento. Mostra = `mostrar_precos`. Fontes = fontes independentes. Nas linhas com «Mostra = não» os valores ficam só para referência interna.

| chave | serviço | un | mínimo | justo | premium | confiança | fontes | L | mostra |
|---|---|---|---:|---:|---:|---|---:|---|---|
| **Pintura** | | | | | | | | | |
| `pintura_interior_paredes` | Pintura interior de paredes (2 demãos) | m² | 5 | 7 | 8,5 | alta | 10 | **sim** | sim |
| `pintura_teto` | Pintura de tetos | m² | 7 | 8 | 14,5 | média | 5 | **sim** | sim |
| `pintura_fachada` | Pintura exterior de fachada / muros | m² | 6 | 7,5 | 11 | média | 4 | **sim** | sim |
| `barramento_parede` | Preparação e barramento de paredes | m² | 3 | 5,5 | 8 | baixa | 3 | **sim** | **não** |
| `pintura_porta` | Pintura de porta interior (2 faces) | un | 40 | 60 | 115 | média | 4 | não | sim |
| `pintura_janela` | Pintura de janela / caixilho | un | 40 | 48 | 72 | baixa | 2 | não | **não** |
| `envernizamento_madeira` | Envernizamento de madeira (portas, janelas) | m² | 9,5 | 10 | 12 | baixa | 2 | não | **não** |
| `pintura_grades_ferro` | Pintura de grades / portões de ferro | m² |  |  |  | sem fonte | 1 | não | **não** |
| `tratamento_humidades` | Tratamento de bolor / humidade antes de pintar | m² |  |  |  | sem fonte | 1 | não | **não** |
| `reparacao_fissuras` | Reparação de fissuras | m |  |  |  | sem fonte | 1 | não | **não** |
| **Estuques e gesso cartonado** | | | | | | | | | |
| `estuque_projetado` | Estuque / gesso projetado | m² | 8 | 10 | 14,5 | média | 3 | **sim** | sim |
| `estuque_tradicional` | Estuque tradicional (cal, escaiola, decorativo) | m² | 15 | 20 | 27 | baixa | 2 | não | **não** |
| `gesso_cartonado_parede_simples` | Parede / divisória de pladur simples (só montagem) | m² | 9,5 | 11 | 15 | média | 6 | **sim** | sim |
| `gesso_cartonado_parede_isolamento_hidrofugo` | Parede de pladur com lã mineral ou placa hidrófuga (só montagem) | m² |  |  |  | sem fonte | 1 | não | **não** |
| `gesso_cartonado_teto` | Teto falso de pladur (só montagem) | m² | 10 | 12 | 14 | alta | 5 | **sim** | sim |
| `sanca_gesso` | Sanca / moldura de gesso | m | 8,5 | 15 | 24 | baixa | 2 | não | **não** |
| **Alvenaria e rebocos** | | | | | | | | | |
| `reboco_interior` | Reboco interior | m² | 9,5 | 13,5 | 15 | média | 4 | **sim** | sim |
| `reboco_exterior` | Reboco exterior / fachada | m² | 12 | 13,5 | 15 | média | 3 | **sim** | sim |
| `chapisco` | Chapisco | m² |  |  |  | sem fonte | 0 | não | **não** |
| `levantar_parede_tijolo_11` | Levantar parede de tijolo de 11 cm | m² | 14 | 17,5 | 22 | média | 3 | **sim** | sim |
| `levantar_parede_tijolo_15` | Levantar parede de tijolo de 15 cm | m² | 17 | 21 | 27 | baixa | 0 | não | **não** |
| `parede_bloco` | Levantar parede de bloco de cimento | m² | 20 | 25 | 32 | baixa | 0 | não | **não** |
| `abertura_rocos` | Abertura de roços | m | 7,5 | 10 | 13 | baixa | 2 | **sim** | **não** |
| `abertura_vao_parede` | Abertura de vão em parede não estrutural | un |  |  |  | sem fonte | 1 | não | **não** |
| `betonilha_regularizacao` | Betonilha / regularização de pavimento | m² |  |  |  | sem fonte | 1 | não | **não** |
| `massame_betao` | Massame de betão | m² |  |  |  | sem fonte | 0 | não | **não** |
| `muro_vedacao` | Muro de vedação em blocos (só levantar) | m² | 14,5 | 15 | 15 | baixa | 2 | não | **não** |
| **Demolições** | | | | | | | | | |
| `picagem_reboco` | Picar reboco | m² | 9,5 | 12 | 16,5 | média | 3 | **sim** | sim |
| `demolicao_parede_tijolo` | Demolição de parede de tijolo (não estrutural) | m² | 15,5 | 20 | 33 | média | 5 | **sim** | sim |
| `remocao_azulejo` | Remoção de azulejo / mosaico | m² | 12 | 13 | 13 | baixa | 2 | **sim** | **não** |
| `remocao_pavimento_ceramico` | Remoção de pavimento cerâmico | m² | 10 | 14,5 | 15,5 | baixa | 2 | não | **não** |
| `remocao_betonilha` | Remoção de betonilha | m² |  |  |  | sem fonte | 1 | não | **não** |
| **Revestimentos e pavimentos** | | | | | | | | | |
| `ceramico_pavimento` | Assentamento de cerâmico em pavimento | m² | 10 | 14 | 15,5 | alta | 5 | **sim** | sim |
| `ceramico_grande_formato` | Assentamento de cerâmico de grande formato (60×120 ou maior) | m² | 12,5 | 16 | 20 | baixa | 2 | não | **não** |
| `azulejo_parede` | Assentamento de azulejo em parede | m² | 10,5 | 13 | 14 | alta | 5 | **sim** | sim |
| `mosaico_hidraulico` | Assentamento de mosaico hidráulico | m² |  |  |  | sem fonte | 0 | não | **não** |
| `rejuntamento` | Rejuntamento / refazer juntas | m² |  |  |  | sem fonte | 0 | não | **não** |
| `pavimento_flutuante` | Colocação de pavimento flutuante / laminado | m² | 7,5 | 8 | 10 | alta | 7 | **sim** | sim |
| `vinilico_colocacao` | Colocação de pavimento vinílico (click) | m² | 7,5 | 10 | 15,5 | baixa | 2 | não | **não** |
| `rodape_mdf` | Colocação de rodapé de MDF / laminado | m | 2,5 | 3 | 3,5 | média | 3 | **sim** | sim |
| `rodape` | Colocação de rodapé (tipo não indicado pelas fontes) | m | 7,5 | 10 | 15 | baixa | 5 | não | **não** |
| `soalho_afagar_envernizar` | Afagamento e envernizamento de soalho | m² | 16 | 17,5 | 28 | média | 7 | não | sim |
| `microcimento` | Aplicação de microcimento | m² |  |  |  | sem fonte | 1 | não | **não** |
| **Impermeabilização e coberturas** | | | | | | | | | |
| `impermeabilizacao_terraco` | Impermeabilização de terraço / varanda | m² | 6 | 8 | 14,5 | baixa | 3 | **sim** | **não** |
| `impermeabilizacao_casa_banho` | Impermeabilização de casa de banho (antes do revestimento) | m² |  |  |  | sem fonte | 1 | não | **não** |
| `telhado_substituicao_telhas` | Telhado: substituição de telha | m² | 27 | 30 | 44 | média | 3 | não | sim |
| `reparacao_telhado` | Telhado: reparação pontual (até ~20 telhas) | vg | 120 | 150 | 380 | média | 4 | não | sim |
| `telhado_revisao_geral` | Telhado: revisão geral com impermeabilização | m² | 18 | 22 | 27 | baixa | 3 | não | **não** |
| `telhado_limpeza` | Telhado: limpeza | m² | 4 | 7,5 | 10 | média | 5 | não | sim |
| `caleira_instalacao` | Caleiras: instalação / substituição | m |  |  |  | sem fonte | 1 | não | **não** |
| `caleira_limpeza` | Caleiras: limpeza | m | 5,5 | 6,5 | 7 | baixa | 2 | não | **não** |
| **Isolamento** | | | | | | | | | |
| `etics_capoto` | ETICS / capoto (só aplicação) | m² | 21 | 28 | 35 | média | 3 | **sim** | sim |
| `isolamento_cobertura` | Isolamento de cobertura / sótão | m² | 7,5 | 15 | 21 | baixa | 2 | não | **não** |
| **Canalização** | | | | | | | | | |
| `ponto_agua` | Ponto de água ou esgoto | un | 96 | 98 | 100 | baixa | 2 | **sim** | **não** |
| `reparacao_fuga` | Reparação de fuga / autoclismo | vg | 38 | 41 | 86 | baixa | 2 | não | **não** |
| `desentupimento` | Desentupimento simples (lavatório, pia, ralo, sifão) | un | 50 | 90 | 125 | média | 8 | não | sim |
| `desentupimento_sanita` | Desentupimento de sanita | un | 56 | 80 | 150 | média | 4 | não | sim |
| `desentupimento_coluna` | Desentupimento de coluna de prédio | un | 150 | 250 | 370 | baixa | 2 | não | **não** |
| `troca_sanita_simples` | Troca de sanita (mesmo sítio, sem remover a antiga) | un | 38 | 45 | 49 | alta | 6 | **sim** | sim |
| `substituicao_sanita_com_remocao` | Substituição de sanita com remoção da antiga | un | 80 | 85 | 140 | média | 5 | **sim** | sim |
| `sanita_suspensa` | Instalação de sanita suspensa | un |  |  |  | sem fonte | 1 | **sim** | **não** |
| `instalacao_lavatorio` | Instalação de lavatório | un | 42 | 60 | 93 | média | 6 | **sim** | sim |
| `instalacao_bide` | Instalação de bidé | un | 27 | 31 | 42 | média | 3 | não | sim |
| `base_duche` | Instalação de base de duche | un | 74 | 81 | 125 | média | 4 | **sim** | sim |
| `troca_banheira_por_duche` | Trocar banheira por base de duche | un | 315 | 340 | 555 | baixa | 2 | não | **não** |
| `instalacao_banheira` | Instalação de banheira | un | 38 | 44 | 50 | baixa | 2 | não | **não** |
| `movel_casa_banho` | Montagem de móvel de casa de banho | un | 36 | 49 | 62 | média | 3 | não | sim |
| `torneira_misturadora` | Instalação de torneira / misturadora | un | 26 | 40 | 68 | média | 7 | não | sim |
| `esquentador_instalacao` | Instalação de esquentador | un | 80 | 150 | 175 | média | 8 | não | sim |
| `termoacumulador_instalacao` | Instalação de termoacumulador (até ~120 L) | un | 63 | 100 | 125 | média | 6 | não | sim |
| `cilindro_instalacao` | Instalação de cilindro (acima de 120 L) | un | 140 | 175 | 240 | média | 3 | não | sim |
| **Eletricidade** | | | | | | | | | |
| `ponto_luz` | Ponto de luz | un | 24 | 35 | 43 | média | 4 | **sim** | sim |
| `troca_mecanismo_tomada` | Troca de tomada ou interruptor (só o mecanismo) | un | 6 | 10 | 11 | média | 4 | **sim** | sim |
| `tomada_ponto_novo` | Tomada ou interruptor novo (ponto novo com cabo) | un | 35 | 40 | 59 | média | 7 | **sim** | sim |
| `quadro_eletrico` | Substituição de quadro elétrico | un | 68 | 200 | 255 | baixa | 3 | **sim** | **não** |
| `candeeiro` | Instalação de candeeiro / luminária | un | 22 | 40 | 44 | média | 4 | não | sim |
| `certificacao_eletrica` | Certificação / inspeção elétrica (T1/T2) | un | 98 | 150 | 225 | média | 4 | não | sim |
| **Caixilharia e montagens** | | | | | | | | | |
| `substituicao_janela` | Montagem / substituição de janela | un | 65 | 85 | 100 | alta | 4 | **sim** | sim |
| `porta_interior` | Montagem de porta interior (batente) | un | 53 | 125 | 200 | baixa | 2 | não | **não** |
| `cozinha_montagem` | Montagem de cozinha (por metro linear) | m | 51 | 65 | 69 | média | 3 | não | sim |
| `bancada_colocacao` | Colocação de bancada de cozinha (~3,5 m) | un | 215 | 245 | 275 | baixa | 2 | não | **não** |
| **Mão de obra à hora e ao dia** | | | | | | | | | |
| `pintor_hora` | Pintor à hora | hora | 11 | 15 | 15 | baixa | 2 | não | **não** |
| `pintor_dia` | Pintor ao dia (jorna) | dia | 84 | 90 | 115 | baixa | 2 | não | **não** |
| `mao_obra_pedreiro_hora` | Pedreiro / trolha à hora | hora | 12 | 15 | 24 | média | 9 | **sim** | sim |
| `mao_obra_dia` | Pedreiro / trolha ao dia (jorna) | dia | 105 | 140 | 210 | média | 6 | **sim** | sim |
| `servente_hora` | Servente / ajudante à hora | hora | 13,5 | 17,5 | 20 | média | 3 | não | sim |
| `serventia_dia` | Servente / ajudante ao dia | dia | 100 | 120 | 145 | média | 3 | não | sim |
| `ladrilhador_hora` | Ladrilhador à hora | hora | 9,5 | 13,5 | 15,5 | baixa | 2 | não | **não** |
| `canalizador_hora` | Canalizador / picheleiro à hora | hora | 19 | 23 | 51 | média | 6 | não | sim |
| `eletricista_hora` | Eletricista à hora | hora | 22 | 30 | 46 | média | 8 | não | sim |
| **Geral** | | | | | | | | | |
| `limpeza_final_obra` | Limpeza final de obra | m² | 3 | 4,5 | 6,5 | média | 7 | não | sim |
| `deslocacao` | Deslocação / visita | un | 25 | 40 | 50 | média | 9 | não | sim |
| **Outros custos (não é mão de obra)** | | | | | | | | | |
| `remocao_entulho` | Contentor de entulho (NÃO é mão de obra) | vg | 170 | 190 | 220 | média | 3 | não | sim |

---

## 7. Fatores regionais (final)

**Decisão (igual à v1):** base nacional = **1,00**. Os fatores são **opcionais, editáveis e desligados por defeito**. O profissional liga o da sua zona ou escreve o seu. Muda face à v1: **Algarve 1,10 → 1,05** e **ilhas com fator próprio 1,00**.

| zona | fator | confiança | evidência (resumo) |
|---|---:|---|---|
| Base nacional | **1,00** | — | Os preços da tabela já incluem pontos de Lisboa e Porto; a base não é «interior» |
| Lisboa (Grande Lisboa) | **1,15** | média | Quantobra «10 a 15% acima»; Rivocalc «10 a 20%» e usa +15%; Habitissimo +8% sobre a média nacional da própria página (pladur, 10/06/2026); Obras em Casa Lisboa/Porto mediana 1,077 em 16 serviços; Prummo, casaslsf e Grupo BDP na v1. Faixa credível 1,08–1,15 |
| Porto (Grande Porto) | **1,05** | baixa | Obras em Casa põe o Porto cerca de 7% abaixo de Lisboa (1,15 ÷ 1,077 ≈ 1,07); Habitissimo e Rivocalc tratam Porto e Lisboa por igual (o que daria 1,08–1,15). Sem prova para separar mais; 1,05 fica do lado prudente |
| Algarve | **1,05** | baixa | Fontes em conflito: Quantobra «10 a 15% acima» contra Renovalgarve (empresa do Algarve) «10 a 20% abaixo» de Lisboa e Porto; Habitissimo põe Faro um degrau acima do interior no pladur (1,03). 1,05 é o meio das duas leituras. Não há preço de obra algarvio por serviço |
| Interior (Norte, Centro, Alentejo) | **0,90** | média | Quantobra «10 a 15% abaixo»; Pearls of Portugal «10 a 20% abaixo» (interior do Porto); Habitissimo Braga e Coimbra = 0,90 × Lisboa/Porto no azulejo e ≈ 0,91 na demolição; casaslsf −5 a −10% na v1 |
| Ilhas (Madeira e Açores) | **1,00** | baixa | Único dado direto: Habitissimo, pladur no Funchal e em Ponta Delgada 20–40 €/m², igual à média nacional. Nenhuma fonte de pedreiro, pintura ou reboco nas ilhas. Manter o aviso «preço de referência continental» |
| Norte litoral e Centro litoral (fora do Porto) | 1,00 | sem dado | Sem diferença consistente |

Limites: a magnitude vem de guias de preços e de uma empresa com tabela em duas cidades, não de preços de obra recolhidos cidade a cidade. As páginas «por cidade» da Fixando e da Bluepeak repetem o mesmo valor em todas as cidades (sem sinal regional). Revisão prevista com os orçamentos reais da app ao fim de 3 meses (mediana por distrito, mínimo 30 orçamentos por zona).

---

## 8. IVA e regras fiscais que a app tem de suportar (igual à v1)

A tabela é sem IVA. O PDF mostra a taxa escolhida pelo profissional. A app precisa de **quatro modos**:

| modo | quando | o que a app faz | o que falta validar com contabilista |
|---|---|---|---|
| **23%** (padrão) | taxa normal no Continente | soma 23% ao total | taxas dos Açores e da Madeira são diferentes e não foram pesquisadas |
| **6% — verba 2.27 da Lista I do CIVA** | empreitada de beneficiação, remodelação, renovação, restauro, reparação ou conservação de imóvel **afeto à habitação** | pede morada do imóvel, nome e NIF do dono da obra; escreve «Taxa reduzida ao abrigo da verba 2.27 da Lista I anexa ao CIVA»; separa mão de obra e materiais | (a) se o **cliente compra os materiais** e o orçamento é só mão de obra, os 6% aplicam-se? A DECO aponta-o como erro, a regra dos 20% sugere que sim; (b) texto exato do pedido de confirmação de «habitação» |
| **Isento — art. 53.º do CIVA** | profissional com volume de negócios anual até **15 000 €** no ano anterior (DL 35/2025); perde a isenção quando, no próprio ano, passa **18 750 €** (limite + 25%), a partir da fatura que ultrapassa | não soma IVA; escreve a menção de isenção; avisa quando o total faturado no ano se aproxima dos 18 750 € | texto exato da menção na fatura; interação com autoliquidação quando o cliente é empresa |
| **Autoliquidação — art. 2.º, n.º 1, j) do CIVA** | cliente é **empresa ou empreiteiro** sujeito passivo com direito a dedução (subempreitada de construção, remodelação, reparação, conservação, demolição) | não soma IVA; escreve «IVA – autoliquidação»; pergunta «O cliente é empresa/empreiteiro?» | DL 97/2026 (efeitos a 01/07/2026) alargou à verba 2.42 e criou o código M35; o Ofício-Circulado 25117 (24/06/2026) exige alvará ou certificado IMPIC ao prestador. Confirmar como fica o profissional **sem** título IMPIC |

**Condições da verba 2.27 que a app deve verificar ou avisar:**
1. Tem de ser **empreitada** (preço global ajustado). **Trabalho à hora ou ao dia não é empreitada**: a app desliga os 6% nas linhas `*_hora` e `*_dia` e avisa.
2. Imóvel **afeto à habitação** quando a obra começa (proprietário, inquilino ou condomínio nas partes comuns). Imóvel vazio comprado para remodelar e vender não enquadra (informação vinculativa da AT).
3. **Materiais:** levam 6% só se não passarem 20% do valor global; acima disso pagam 23% e a fatura tem de separar mão de obra e materiais. Preço global sem separação = tudo a 23%.
4. **Exclusões:** limpeza (por isso `limpeza_final_obra` fica sempre a 23%), espaços verdes, piscinas, saunas e similares.
5. A verba 2.23 (reabilitação em ARU) prevalece se aplicável; a 2.42 é para promotores. A app não as trata na v1.

**Para o contabilista (lista curta):** 6% quando o cliente compra o material; texto das menções de isenção e de autoliquidação; profissional isento que faz subempreitada; obrigação de alvará/certificado IMPIC para faturar com autoliquidação; taxas das Regiões Autónomas; se a linha do contentor (serviço de terceiros refaturado) pode levar 6%.

---

## 9. Lacunas que ficam

| prioridade | chave(s) | o que falta | como fechar |
|---|---|---|---|
| 1 | `ponto_agua` | só Zaask (página sem data, ~2022) e CYPE derivado de uma casa de banho; nenhum canalizador publica preço por ponto | pedido direto a 3 canalizadores (Lisboa, Porto, interior) com descrição fixa; ou mapa de preços da proposta vencedora de um contrato de reabilitação de fogos |
| 1 | `quadro_eletrico` | duas realidades (troca simples 60–280; quadro novo 200–800) sem fonte que as separe | separar em `quadro_troca` e `quadro_novo` com preços por n.º de circuitos; até lá, horas (2–4) × `eletricista_hora` |
| 1 | `sanita_suspensa` | nenhum preço de mercado só de mão de obra (estrutura + loiça + autoclismo embutido) | pedido direto; lojas com serviço de instalação |
| 1 | `abertura_rocos` | 2 fontes; contratos públicos só têm o roço incluído em artigos compostos | pedido direto a 3 eletricistas («abrir e tapar 20 m de roço em tijolo»); separar «abrir» de «abrir e tapar» |
| 1 | `barramento_parede` | nenhum preço de barramento completo (2 demãos + lixagem); só indicadores (CYPE RYP040 3,46 por camada; OLX 2–5 por demão, «a partir de») | pedido direto a 3 pintores/estucadores |
| 1 | `remocao_azulejo` | 2 fontes; CYPE DRA010 usa operário a 21,45 €/h (abaixo da base) | pedido direto; contratos com preços preenchidos |
| 1 | `impermeabilizacao_terraco` | só CYPE NLG070 limpo depois de tirar o QAW060 | aplicadores de membrana líquida e tela com preço de aplicação; pedido direto |
| 2 | `substituicao_sanita_com_remocao` | Coimbra 80–150 pode ser instalação sem remoção (a mesma página dá 120–200 «com remoção»); idealista e Worten só lidos em resumo | abrir as páginas num navegador normal; pedido direto |
| 2 | `troca_mecanismo_tomada` | valores baixos e «desde» (Habitissimo, Atual); Worten via resumo (anti-bot) | 3 preçários de eletricistas com «troca de tomada» |
| 2 | `gesso_cartonado_parede_isolamento_hidrofugo` | só CYPE (16,84–19,08) | 3 preços de pladur hidrófugo / com lã |
| 2 | `rodape` genérico e rodapé cerâmico | os 5–15 €/m não dizem o tipo; cerâmico sem nenhum ponto válido | pedido direto; abrir os anúncios Clasf de Lisboa (rodapé 3 €/m, não confirmados) |
| 2 | `pavimento_flutuante` | Leroy Merlin e rodapé da Leroy Merlin só lidos em resumo (página 403) | confirmar num navegador normal |
| 3 | `porta_interior`, `reparacao_fuga`, `troca_banheira_por_duche` | 2 fontes cada, muito afastadas (porta 53 vs 200 €) | pedido direto; CYPE LPM010 com base atual para a porta |
| 3 | datas | Zaask, Obras em Casa, AGA Home e várias páginas sem data | WebArchive (data da primeira captura com estes valores) |
| 3 | IVA do Habitissimo | só a página de loiça diz «IVA incluído»; se todas tiverem, os pontos do site descem 19% | confirmar numa página por ofício |
| 3 | contratos públicos | zero pontos de mão de obra em toda a tabela: os mapas de quantidades publicados vêm em branco | pedir à entidade o «mapa de preços da proposta vencedora» (Gebalis, Domus Social, câmaras pequenas) |

A validação por um profissional (`validacao-profissional.md`) é o passo seguinte mais barato: 20 minutos dão uma 3.ª opinião para os 33 serviços de lançamento.

---

## 10. Auditoria: pontos usados, ajustes e exclusões por serviço

Valores em € sem IVA, já normalizados (÷1,23 onde a regra 3 o pede). «Fora» lista os pontos lidos mas não usados.

- `pintura_interior_paredes`: pontos [5, 3, 8, 5, 15, 4, 16, 7, 4, 8, 5, 8, 6, 9, 7, 8, 8, 8,75, 8,5, 5, 5,75, 9, 6, 5,77, 6,97]; fora: POM 9–12 (inclui reparações); Fórum 2019 (antigo); Santander, Bluepeak, Portal, Fixhome (material não indicado ou só resumo).
- `pintura_teto`: pontos [7, 10, 8, 18, 8, 14, 7, 15, 5,75]; fora: Pinturas Portugal 8–18 (replica a Prummo, não independente); totais com tinta.
- `pintura_fachada`: pontos [7, 7,25, 5,5, 8, 14, 12, 5, 9,76]; fora: CYPE RFP010 «de paramentos exteriores» 3,40 (base antiga; substituído pela variante a 27,28 €/h, 9,76); Prummo/Portal 12–35, Bluepeak e Juntos por Portugal (incluem andaime ou tinta).
- `barramento_parede`: pontos [3, 8, 3, 3, 8]; ajuste: justo: mediana (3) puxada por limites inferiores repetidos; justo = ponto médio das faixas 3–8 de duas fontes; confiança forçada a baixa: pontos de «preparação», não de barramento completo (v1); fora: Zaask 9–16, Quina 12–25 e Vintage (material incluído ou não indicado); Habitissimo 7 €/h (outra unidade).
- `pintura_porta`: pontos [60, 60, 120, 60, 150, 40, 90]; ajuste: P20 = mediana: mínimo = menor ponto; fora: Fórum (sem data); totais com material (Vintage, Obras em Casa, Habitissimo 210).
- `pintura_janela`: pontos [47,5, 35, 60, 75, 40, 40, 90]; fora: RenovAlgarve (com material).
- `envernizamento_madeira`: pontos [9,56, 9,86, 10, 15]; fora: Fórum (soalho, sem data); preços por porta com material.
- `pintura_grades_ferro`: pontos [19,16]; fora: Fórum 2012; Obras em Casa 9 e Habitissimo (provável com material).
- `tratamento_humidades`: pontos [8,3, 7]; fora: Fixhome 10–28 (inclui produto); Habitissimo 25 (página contraditória); CYPE RLT005 (reabilitação profunda, base antiga).
- `reparacao_fissuras`: pontos [5,36]; fora: Habitissimo por fissura (outra unidade).
- `estuque_projetado`: pontos [8, 12, 10, 15, 8,27, 8, 20]; fora: Vintage 14 (com material).
- `estuque_tradicional`: pontos [20, 25, 15, 15, 33,53]; fora: Zaask escaiola e Habitissimo 9–16 (com material); Bluepeak (mistura reboco).
- `gesso_cartonado_parede_simples`: pontos [8, 14, 8, 20, 10, 20, 12, 14, 10, 10]; fora: OLX «desde» (Évora, Benfica); mesmo anunciante OLX em 3 anúncios = 1 ponto; contratos de Aveiro (com material).
- `gesso_cartonado_parede_isolamento_hidrofugo`: pontos [16,84, 19,08]
- `gesso_cartonado_teto`: pontos [8, 14, 12,09, 12, 10, 12]; ajuste: P80 = mediana: premium = maior ponto; fora: LinkedIn 10,50 (antigo); totais com material (20–35).
- `sanca_gesso`: pontos [4,39, 15, 30]; fora: Habitissimo 15–60 e tabelas com material.
- `reboco_interior`: pontos [13, 14, 24,33, 8, 15, 9,4]; fora: Habitissimo 22 e Portal 15–35 (material não separado, eram a base do rascunho); preçários antigos (MPK, Remoeste, ~2014).
- `reboco_exterior`: pontos [13, 14, 27,55, 9,4, 12, 15]; fora: Habitissimo 18 (material não separado).
- `chapisco`: pontos []
- `levantar_parede_tijolo_11`: pontos [14, 15, 11, 22,5, 20, 45]; fora: Habitissimo e Portal 20–52,5 (material não separado); CYPE 8,31 (tijolo de 7, base antiga); preçários antigos.
- `levantar_parede_tijolo_15`: pontos []; derivado: tijolo de 11 × 1,2 (razão 15/11 cm nos preços Quantobra com material: 1,20–1,22)
- `parede_bloco`: pontos []; derivado: tijolo de 15 × 1,19 (razão bloco/tijolo de 15 nos preços Quantobra com material)
- `abertura_rocos`: pontos [5,44, 10,13, 15,3]; fora: Habitissimo ~40 (unidade não indicada, betão).
- `abertura_vao_parede`: pontos [200]
- `betonilha_regularizacao`: pontos [9,5]; fora: Obras em Casa 22,50, Habitissimo 15, Vintage 35 (material incluído ou não separado); CYPE 9,50 é de cobertura (proxy).
- `massame_betao`: pontos []
- `muro_vedacao`: pontos [15, 14, 15]; fora: CYPE 17,22 (base antiga); Habitissimo e idealista 30–80 (com material e fundação).
- `picagem_reboco`: pontos [9,75, 23, 12, 15, 8,87]; fora: CYPE 7,91 (base horária antiga); MPK e Remoeste (sem data).
- `demolicao_parede_tijolo`: pontos [17,5, 41, 23, 15, 35, 20, 9,11]; fora: Habitissimo 25–80 e Portal 25–60 (entulho ou material não separado).
- `remocao_azulejo`: pontos [13, 13, 11]; fora: Vintage 21 (inclui transporte, tabela antiga); MPK (sem data).
- `remocao_pavimento_ceramico`: pontos [16,04, 13,66, 5, 15]; fora: CYPE exterior 8,31; Vintage 18 (com transporte).
- `remocao_betonilha`: pontos [15, 20]
- `ceramico_pavimento`: pontos [10, 8, 8, 12,37, 17,1, 17, 13, 15, 15, 16, 15, 10, 12, 15]; fora: Fixando 30 (material não separado); preco-m2 20–40 (antigo, não abriu); Fórum 2011.
- `ceramico_grande_formato`: pontos [20, 12,5]; ajuste: 2 pontos: mínimo e premium = os próprios pontos; fora: Fórum 100 (outlier); CYPE 200×200 (proxy).
- `azulejo_parede`: pontos [10, 13, 10,12, 14,03, 12,5, 15, 13]; fora: Fórum 2011; CM Lamego (com material, não confirmado).
- `mosaico_hidraulico`: pontos []
- `rejuntamento`: pontos []
- `pavimento_flutuante`: pontos [8, 10, 4,89, 11, 7,72, 8, 11,5, 5, 7, 8, 10, 10, 10]; fora: Remo Santos escalões 7 e 6 (mesma fonte, áreas grandes); OLX Cacém e Coimbra («desde»).
- `vinilico_colocacao`: pontos [6, 10, 18, 8, 15]; fora: obrapro 35 (inclui preparação); Lisboa 25 (fator regional); totais com material.
- `rodape_mdf`: pontos [1,62, 3, 2,76, 3,3]; ajuste: P80 = mediana: premium = maior ponto; fora: CYPE rodapé cerâmico 2,56/2,95 (base antiga); OLX Mafamude 1 «desde» (duplicado).
- `rodape`: pontos [5, 10, 15, 10, 10, 6,75, 10]; ajuste: P80 = mediana: premium = maior ponto; confiança forçada a baixa: as fontes não dizem o tipo de rodapé e os 3 preços de MDF/laminado (Leroy Merlin, OLX, CYPE) ficam em 2–3,50 €/m: estes 5–15 €/m serão outro âmbito (maciço, cerâmico, com acabamento); fora: CYPE madeira/laminado (passam a rodape_mdf); Habitissimo 20 (página incoerente); totais com material.
- `soalho_afagar_envernizar`: pontos [28, 28, 36, 15, 15, 17,5, 17,5, 17,18]; fora: Parquet Lisboa 20 (só afagar); fóruns antigos.
- `microcimento`: pontos [43,92, 46,33, 53,83]
- `impermeabilizacao_terraco`: pontos [6,48, 25, 4, 12, 7,75]; ajuste: confiança forçada a baixa: sem o QAW060 só a CYPE NLG070 é limpa: Obras em Casa é derivado (total menos tela de fórum) e a página Habitissimo contradiz-se (4–12 vs 25); fora: CYPE QAW060 10,32 (base horária antiga, 2.ª ronda); Totais com material (Prummo, Zaask, Habitissimo 52,50, fórum).
- `impermeabilizacao_casa_banho`: pontos [7,5, 27,5]
- `telhado_substituicao_telhas`: pontos [30, 60, 15, 40, 30]; fora: CYPE 67,26 (cobertura completa); totais 70–190.
- `reparacao_telhado`: pontos [50, 130, 150, 150, 300, 300, 700, 100, 500]
- `telhado_revisao_geral`: pontos [15, 30, 25, 20]; ajuste: confiança forçada a baixa: valores incluem tinta impermeabilizante (v1)
- `telhado_limpeza`: pontos [4, 10, 5, 10, 4, 10, 3,9, 15]
- `caleira_instalacao`: pontos [20]
- `caleira_limpeza`: pontos [7,21, 4,86, 6, 7]; fora: Fórum 2021 (antigo).
- `etics_capoto`: pontos [25, 15, 30, 41,33]; fora: Fórum 2017 e 2021 (antigos); Habitissimo 8 (unidade incoerente); totais 40–105.
- `isolamento_cobertura`: pontos [2,82, 15, 25]
- `ponto_agua`: pontos [100, 95,62]; ajuste: 2 pontos: mínimo e premium = os próprios pontos
- `reparacao_fuga`: pontos [40,65, 28,46, 40, 65, 170]; fora: Marketservice «complexo» 230–420; AGA deteção de fugas 65 (outro serviço).
- `desentupimento`: pontos [50, 100, 60, 120, 125, 80, 180, 60, 150, 40, 90, 35, 30, 60, 100, 50, 90, 130, 295]
- `desentupimento_sanita`: pontos [80, 150, 20, 60, 50, 70, 150, 150, 375]
- `desentupimento_coluna`: pontos [150, 400, 150, 350]
- `troca_sanita_simples`: pontos [28,46, 38,12, 40,64, 48,78, 50, 48,77]; fora: CYPE SAI020 42,08 (sanita suspensa, passa a linha própria); Zaask 105 e Prummo 150 (âmbito não claro).
- `substituicao_sanita_com_remocao`: pontos [69,91, 95, 80, 150, 80, 150, 84,54]; fora: Leroy Merlin = soma de 2 preços «a partir de» (derivado); Zaask 105 e Prummo 150–400 (âmbito não claro).
- `sanita_suspensa`: pontos [42,08]; fora: Renovalgarve e etre-architect (só equipamento).
- `instalacao_lavatorio`: pontos [24,39, 50, 75, 30,86, 50, 60, 120, 60, 120]; fora: IKEA 69 e Leroy Merlin 70 (pacotes com móvel). Divisão com/sem torneira: as fontes não a separam.
- `instalacao_bide`: pontos [24,39, 30,97, 50]
- `base_duche`: pontos [81,3, 50, 125, 80, 137,4]; fora: Habitissimo 400/750 (contraditória) e 150 (duche completo); troca de banheira por duche (linha própria).
- `troca_banheira_por_duche`: pontos [340,65, 300, 700]; fora: ajustes de canalização 100–500 (idealista) à parte; idealista lido só em resumo (página bloqueada).
- `instalacao_banheira`: pontos [38,12, 50]; ajuste: 2 pontos: mínimo e premium = os próprios pontos; fora: Habitissimo 75 (hidromassagem).
- `movel_casa_banho`: pontos [56,9, 40,65, 70, 27,83]
- `torneira_misturadora`: pontos [14,03, 40, 80, 30, 20,33, 60, 120, 40, 40]; fora: Prummo 100–250 e Bluepeak 50–120 (incluem peça).
- `esquentador_instalacao`: pontos [80, 160, 120, 250, 78, 80, 180, 56,1, 150, 150, 150, 300]; fora: Bluepeak e chamaovizinho 400 (incluem caldeira ou material).
- `termoacumulador_instalacao`: pontos [60, 120, 100, 150, 60, 64,23, 80, 100, 100, 220]; fora: CYPE 34,67 (base horária antiga); Quina (com material).
- `cilindro_instalacao`: pontos [199,63, 121,14, 150, 300]; fora: Cantinho do Emprego (genérico esquentador/termoacumulador).
- `ponto_luz`: pontos [40, 35, 55, 15, 25,78]; fora: Porto 70–140 (inclui material); Fórum 2022 (antigo).
- `troca_mecanismo_tomada`: pontos [4,21, 6,73, 10, 10, 15,44]; fora: CYPE interruptor 5,33 (dentro do intervalo CYPE); Worten tratada com IVA (retalho).
- `tomada_ponto_novo`: pontos [40, 64, 50, 30, 70, 35, 55, 35, 40]; fora: Prummo 120 e Habitissimo 120 «combinado»; chamaovizinho (cópia da Prummo); Porto 50–90 (inclui material).
- `quadro_eletrico`: pontos [70, 200, 250, 60, 280]; ajuste: confiança forçada a baixa: mistura troca simples (60–280) e pré-instalação/quadro novo; 2 dos 5 pontos são horas × tarifa (derivados); P20 = 0,34 × mediana; fora: Valores 240–1500 com quadro e disjuntores incluídos. Atual Services 150–800 (material não indicado; tamanho variável).
- `candeeiro`: pontos [30, 50, 40, 45, 20, 40, 13,66]; fora: Porto 70–140 (com material e deslocação).
- `certificacao_eletrica`: pontos [150, 90, 120, 220, 150, 400, 80, 150, 100, 250]
- `substituicao_janela`: pontos [70, 100, 100, 250, 51,72, 65,03]
- `porta_interior`: pontos [200, 52,84]; ajuste: 2 pontos: mínimo e premium = os próprios pontos; fora: CYPE 30,66 (base antiga, só fixar aro e porta); Habitissimo 400 (porta de correr).
- `cozinha_montagem`: pontos [49, 59, 69, 109, 40, 65, 67,88]; fora: Zaask 45 (empreitada multiofício).
- `bancada_colocacao`: pontos [216,78, 275]; ajuste: 2 pontos: mínimo e premium = os próprios pontos; fora: Silestone 2016 (antigo); Habitissimo 150 (com material).
- `pintor_hora`: pontos [15, 15, 8]
- `pintor_dia`: pontos [80, 130, 90]
- `mao_obra_pedreiro_hora`: pontos [7, 15, 15, 13,75, 12, 13,13, 11,74, 25,5, 30,5, 18,75, 35, 18,4, 31,4, 15,76, 10, 12,2, 20,33]; fora: CYPE 27,28 (custo com encargos); AICCOPN sem margem 12,61 (custo); Fórum 2011; MPK.
- `mao_obra_dia`: pontos [80, 120, 180, 150, 280, 105,04, 93,92, 204, 244, 126,08]; fora: CYPE 218 (custo); anúncio de emprego 60 (salário); Fórum 2011; Bluepeak (estucador).
- `servente_hora`: pontos [11,28, 14,85, 20, 20]; fora: AICCOPN 11,88 (custo sem margem); CYPE 26,63 (custo); salários de anúncios; MPK; Fórum 2011.
- `serventia_dia`: pontos [90,24, 118,8, 160]; fora: AICCOPN 95 (custo sem margem); salários (OLX 60, Indeed 53); MPK; Fórum 2011.
- `ladrilhador_hora`: pontos [8, 10, 15, 13,5, 18]; fora: CYPE 22,68 (custo com encargos).
- `canalizador_hora`: pontos [53, 21, 15, 20, 25, 20, 35, 80, 15, 30, 50, 70, 15, 20, 23]; fora: chamaovizinho (cópia da Prummo); Habitissimo 8 (inconsistente); urgências 65–70.
- `eletricista_hora`: pontos [24, 23,5, 21, 30, 20, 50, 30, 60, 15, 56,91, 25, 40, 35]; fora: eletricista-urgente 70 (urgência).
- `limpeza_final_obra`: pontos [2,5, 5, 4, 6, 5, 12, 3, 6, 4, 9, 2, 7, 3,33, 4]
- `deslocacao`: pontos [40, 45, 25, 15, 50, 40, 80, 30, 60, 30, 60, 25, 50, 20, 30, 40, 24,39, 40,64]; fora: Mínimo de visita dos pintores (50–80, outro conceito); Fixo.pt 39,99 (inclui reparação); MPK.
- `remocao_entulho`: pontos [150, 200, 180, 250]; fora: Carga de camião 2,5 m³ com mão de obra (outro serviço); clyon €/m³.
