# Catálogo de serviços, fatores regionais, vocabulário de voz e regras de contexto (Portugal)

**Data:** 30/11/2026  
**Estado:** investigação de apoio ao rascunho `tabela-referencia-rascunho.md`. Não contém preços unitários por serviço.  
**Legenda de fiabilidade:** [V] verificado em fonte aberta e citado; [P] parcial ou fonte secundária; [N] não verificado (conhecimento geral, precisa de validação).

---

## 0. Resumo executivo

1. **Catálogo:** proposta de 50 serviços em 11 ofícios, 30 marcados para lançamento (secção 1). O rascunho tem 31 chaves; faltam serviços de procura evidente (picagem de reboco, roços, reparação de fuga, telhado, humidades, portas, desentupimento, tomadas separadas de luz, entre outros). A ordem de procura é um **juízo editorial a partir de proxies** (contagens de pedidos do Habitissimo, "pesquisas populares", listas de populares do Zaask/StarOfService, estudo UCI). Não existe ranking oficial de procura por serviço em Portugal.
2. **Regiões:** não há dado oficial de **mão de obra** por região. O INE publica o ICCHN (custo de construção de habitação nova) só para o Continente, sem decomposição regional nos resultados que obtive. Os fatores propostos (secção 2) são **estimativas de baixa confiança**: usar só Lisboa, Porto e Algarve como opção editável; todas as outras regiões a 1,00.
3. **Voz:** "trolha" (Norte) ≈ "pedreiro" (Sul e ilhas), "picheleiro" (Norte) = "canalizador". Vocabulário brasileiro (emboço, massa corrida, contrapiso, forro, drywall) tem de ser mapeado para as chaves portuguesas (secção 3).
4. **IVA e contexto:** 23% regra geral; 6% (verba 2.27) só para **empreitada** em imóvel **afeto à habitação**, com materiais ≤ 20% do total (ou discriminados na fatura). Isenção art. 53.º: limite de 15 000 € (tolerância até 18 750 €). Autoliquidação (art. 2.º n.º 1 j)) em subempreitadas, com alterações do DL 97/2026 desde 01/07/2026. Alvará/certificado IMPIC: certificado até cerca de 40 000 € por obra, alvará classe 1 até 200 000 € (secção 4).

---

## 1. Catálogo proposto (~50 serviços, ordenados por ofício)

### 1.1 Provas de procura usadas (proxies, nenhuma é um ranking oficial)

| Fonte | O que mostra | Data | Fiab. |
|---|---|---|---|
| Habitissimo, páginas de preços: pedidos de orçamento acumulados. Obras e remodelações (global) 261 810+; construção 98 729+; empreiteiros 49 857+; remodelação de casa 34 671+; pedreiros 18 261+; reparação de canalização 8 200+; remodelação de casa de banho 16 849+ (outra página) | Remodelação e empreiteiros dominam. Contagens acumuladas e sobrepostas, não somar | 2026 (guias atualizados a 10/06/2026) | [P] |
| Habitissimo, "Pesquisas populares" na página `/orcamentos`: construção de casa, aplicação de capoto, instalação de telhado, cozinha por medida, pavimento em betão, pintar casa, remodelação de casa, instalação elétrica, muro de tijolo, azulejos e ladrilhos, remodelação de casa de banho, remoção de fibrocimento | Lista de pesquisas, sem números | lido 30/11/2026 | [V] |
| Zaask, "Serviços populares para a sua casa": arquitetos, canalizadores, certificação energética, condomínios, construir casas, eletricistas, jardinagem, limpeza, mudanças, **pintores**, obras em casa, remodelação de apartamento. Árvore inclui Paredes, Pavimentos, Isolamentos, Demolições, Telhados e Sótãos, Caixilharia, Restauração e Conservação | Estrutura de categorias | lido 30/11/2026 | [V] |
| StarOfService PT, "Casa": populares = construção e remodelação, eletricista, pintor de interiores, limpezas. Subcategorias: azulejos e revestimentos, canalização, carpintaria, escadas, instalação elétrica, telhados, humidades e infiltrações. Profissionais anunciam pladur, chão flutuante, tetos falsos | Estrutura | pesquisa 30/11/2026 | [P] |
| Fixando via idealista/news (16/10/2026): eletricistas, canalizadores, remodelações e pintura de casas entre os mais procurados; pedidos de construção e remodelação +93% no 1.º semestre vs. 2025 | Ranking qualitativo. Artigo não aberto (HTTP 403); lido só por resumo de pesquisa | 16/10/2026 | [P] |
| Fixando, categoria Empreiteiros/Pedreiros: remodelações de cozinhas, casas de banho, garagens, terraços; rebocos, betonilhas, alvenaria, muros | Estrutura | pesquisa 30/11/2026 | [P] |
| Estudo UCI "Obras em casa" (últimos 18 meses): pintura e decoração 67,9%; isolar paredes 37,3%; reparar infiltrações/humidade 36,8%; pavimentos e canalização 33,3%; janelas eficientes ~25%. Divisões: quartos 65,1%, salas 62%, cozinha 54,6%, casa de banho 52,8% | Única fonte com percentagens. Amostra de consumidores | ficheiro sem data legível nos resultados | [P] (PDF não aberto, só resumo) |
| OLX Serviços: anúncios agregam vários ofícios ("estucador / pedreiro / ladrilhador / pintura / capoto"; "picheleiro, trolha, eletricista, pintura") | Profissional pequeno vende em pacote. A app deve aceitar vários serviços numa frase | 30/11/2026 | [P] |

### 1.2 Tabela do catálogo

`No rasc.` = chave existe no rascunho. `Novo` = falta no rascunho. **L30** = marcado para lançamento (top 30). A ordem dentro de L30 é decrescente de procura estimada. Os serviços não-L30 ficam para a segunda vaga.

| # | Ofício | Serviço | Chave sugerida | Un. | No rasc.? | L30 | Indício de procura |
|---:|---|---|---|---|---|:-:|---|
| 1 | Pintura | Pintura interior de paredes | `pintura_interior_paredes` | m² | sim | **L30** | UCI 67,9%; Zaask/StarOfService/Habitissimo destacam |
| 2 | Pintura | Pintura de teto | `pintura_teto` | m² | sim | **L30** | idem |
| 3 | Pintura | Pintura exterior / fachada | `pintura_fachada` | m² | sim | **L30** | Zaask "Pintores"; Habitissimo pintura |
| 4 | Pintura | Pintura de portas e janelas (lacar/envernizar) | `pintura_portas_janelas` | un | **Novo** | **L30** | [N] vocabulário corrente; sem contagem própria |
| 5 | Pintura | Barramento / estucar liso (preparar para pintar) | `barramento_parede` | m² | **Novo** (ver nota 1) | **L30** | procura associada a pintura (Prummo: preparação +30–60%) |
| 6 | Rebocos | Reboco interior | `reboco_interior` | m² | sim | **L30** | Habitissimo "rebocar parede"; pedreiros 18 261+ |
| 7 | Rebocos | Reboco exterior / fachada | `reboco_exterior` | m² | sim | **L30** | idem |
| 8 | Rebocos | Estuque projetado / gesso projetado | `estuque_projetado` | m² | sim | **L30** | Zaask/Fixando listam estucador |
| 9 | Rebocos | Picagem de reboco antigo | `picagem_reboco` | m² | **Novo** | **L30** | [N] antecede reboco e humidades; CYPE tem item |
| 10 | Rebocos | Reparação de fissuras / pequenos remendos | `reparacao_fissuras` | vg | **Novo** | – | [N] |
| 11 | Revest. cerâmicos | Assentamento de azulejo em parede | `azulejo_parede` | m² | sim | **L30** | Habitissimo "colocação de azulejos e ladrilhos" nas pesquisas populares |
| 12 | Revest. cerâmicos | Assentamento de cerâmico em pavimento | `ceramico_pavimento` | m² | sim | **L30** | idem |
| 13 | Revest. cerâmicos | Remoção de azulejo / revestimento | `remocao_azulejo` | m² | sim | **L30** | etapa de remodelação de WC e cozinha |
| 14 | Revest. cerâmicos | Rejuntamento / reparação de juntas | `rejuntamento` | m² | **Novo** | – | [N] |
| 15 | Revest. cerâmicos | Pedra / tijoleira / mosaico (colocação) | `pedra_tijoleira` | m² | **Novo** | – | Fixando perfis: "pedra, tijoleira, pastilhas" |
| 16 | Gesso cartonado | Parede / divisória em pladur | `gesso_cartonado_parede` | m² | sim | **L30** | Zaask "Paredes de pladur" (Top 20 empresas); Fixando lista |
| 17 | Gesso cartonado | Teto falso em pladur | `gesso_cartonado_teto` | m² | sim | **L30** | StarOfService: tetos falsos |
| 18 | Gesso cartonado | Remoção de teto falso / parede de pladur | `remocao_pladur` | m² | **Novo** | – | [N] (Vintage tem 25 €/m² para remover pladur, ver rascunho) |
| 19 | Alvenaria | Demolição de parede de tijolo | `demolicao_parede_tijolo` | m² | sim | **L30** | Zaask categoria "Demolições" |
| 20 | Alvenaria | Levantar parede de tijolo | `levantar_parede_tijolo_11` | m² | sim | **L30** | "Construir muro de tijolo" nas pesquisas populares |
| 21 | Alvenaria | Abertura de roços / regos (eletricidade, água) | `abertura_rocos` | m | **Novo** | **L30** | [N] etapa universal em remodelação; sem fonte própria |
| 22 | Alvenaria | Abertura de vão (porta/janela em parede) | `abertura_vao` | un | **Novo** | – | [N] |
| 23 | Alvenaria | Muro / vedação em tijolo ou bloco | `muro_bloco` | m² | **Novo** | – | Habitissimo popular |
| 24 | Pavimentos | Betonilha / regularização | `betonilha_regularizacao` | m² | sim | **L30** | Fixando: betonilhas |
| 25 | Pavimentos | Pavimento flutuante (laminado/vinílico) | `pavimento_flutuante` | m² | sim | **L30** | StarOfService: chão flutuante |
| 26 | Pavimentos | Rodapé | `rodape` | m | sim | **L30** | acompanha o flutuante |
| 27 | Pavimentos | Remoção de pavimento antigo | `remocao_pavimento` | m² | **Novo** | – | [N] (Vintage 12 €/m² flutuante e 18 €/m² cerâmico, ver rascunho) |
| 28 | Pavimentos | Pavimento exterior em betão / lajeta | `pavimento_exterior` | m² | **Novo** | – | Habitissimo popular: "pavimento em betão" |
| 29 | Impermeab./cobertura | Impermeabilização de terraço | `impermeabilizacao_terraco` | m² | sim | **L30** | Zaask "Telhados e Sótãos", "Restauração e Conservação" |
| 30 | Impermeab./cobertura | Reparação de telhado / telhas | `reparacao_telhado` | vg | **Novo** | **L30** | Habitissimo popular "instalação de telhado"; Zaask |
| 31 | Impermeab./cobertura | Tratamento de humidades / infiltrações | `tratamento_humidades` | m² | **Novo** | – | UCI 36,8%; StarOfService página própria. Natureza técnica: muitas vezes é diagnóstico + vg |
| 32 | Isolamento | ETICS / capoto | `etics_capoto` | m² | sim | **L30** | Habitissimo popular "aplicação de capoto"; UCI 37,3% isolar paredes |
| 33 | Isolamento | Isolamento de teto / sótão | `isolamento_teto` | m² | **Novo** | – | [N] |
| 34 | Canalização | Substituição de loiça sanitária | `substituicao_loica_sanitaria` | un | sim | **L30** | Zaask/Fixando: canalizadores no topo |
| 35 | Canalização | Instalação de base de duche | `base_duche` | un | sim | **L30** | remodelação WC |
| 36 | Canalização | Ponto de água / esgoto (instalação) | `ponto_agua` | un | sim (sem preço) | **L30** | idem. Rascunho sem fonte |
| 37 | Canalização | Reparação de fuga / torneira / autoclismo | `reparacao_fuga` | vg | **Novo** | **L30** | Habitissimo: reparação de canalização 8 200+ pedidos |
| 38 | Canalização | Desentupimento | `desentupimento` | vg | **Novo** | – | [N] (muito pedido, mas é serviço de urgência por deslocação) |
| 39 | Canalização | Instalação de termoacumulador / esquentador | `termoacumulador` | un | **Novo** | – | [N] |
| 40 | Eletricidade | Ponto de luz | `ponto_luz` | un | parcial (junto com tomada) | **L30** | Habitissimo popular "instalação elétrica" |
| 41 | Eletricidade | Tomada / interruptor | `tomada` | un | parcial (separar) | **L30** | idem |
| 42 | Eletricidade | Quadro elétrico | `quadro_eletrico` | un | sim | **L30** | Fixando/Zaask: eletricistas no topo |
| 43 | Eletricidade | Instalação elétrica completa (T1, T2…) | `instalacao_eletrica_casa` | vg | **Novo** | – | [N] |
| 44 | Caixilharia/carpint. | Substituição de janela (instalação) | `substituicao_janela` | un | sim | **L30** | UCI ~25% janelas eficientes |
| 45 | Caixilharia/carpint. | Colocação de porta interior | `porta_interior` | un | **Novo** | – | [N] |
| 46 | Caixilharia/carpint. | Colocação de estores / persianas | `estores` | un | **Novo** | – | Zaask categoria "Estores e Persianas" |
| 47 | Limpeza/resíduos | Remoção de entulho | `remocao_entulho` | vg | sim | **L30** | custo de contentor, não mão de obra; incluir mas separado |
| 48 | Limpeza/resíduos | Limpeza final de obra | `limpeza_final_obra` | m² | sim | – | Zaask "Limpezas" |
| 49 | Mão de obra | Hora / dia de oficial | `mao_obra_pedreiro_hora`, `mao_obra_dia` | h, dia | sim | **L30** | fallback para pequenos trabalhos "à jorna"; quase todos os anúncios OLX falam em dia/hora |
| 50 | Remodelação | Remodelação de WC / cozinha completa (vg) | `remodelacao_casa_banho_completa` | vg | sim (sem preço) | – | topo das pesquisas, mas é composição de linhas; Habitissimo 16 849+ pedidos só WC. Não lançar como serviço isolado: orçar somando linhas |

**Nota:** a coluna L30 acima é uma pré-seleção larga (mais de 30 linhas marcadas). A lista final de exatamente 30, com ordem, está em 1.3 e prevalece sobre a coluna.

### 1.3 Top 30 final para lançamento

Ordem de prioridade (juízo editorial, ver aviso na secção 0):

1. `pintura_interior_paredes`
2. `pintura_teto`
3. `reboco_interior`
4. `azulejo_parede`
5. `ceramico_pavimento`
6. `ponto_luz`
7. `tomada`
8. `substituicao_loica_sanitaria`
9. `reparacao_fuga` (novo)
10. `betonilha_regularizacao`
11. `gesso_cartonado_parede`
12. `gesso_cartonado_teto`
13. `demolicao_parede_tijolo`
14. `remocao_azulejo`
15. `picagem_reboco` (novo)
16. `abertura_rocos` (novo)
17. `levantar_parede_tijolo_11`
18. `pavimento_flutuante`
19. `rodape`
20. `reboco_exterior`
21. `pintura_fachada`
22. `estuque_projetado`
23. `barramento_parede` (novo)
24. `base_duche`
25. `ponto_agua`
26. `quadro_eletrico`
27. `impermeabilizacao_terraco`
28. `etics_capoto`
29. `substituicao_janela`
30. `mao_obra_dia` / `mao_obra_pedreiro_hora` (fallback "à jorna")

Ficam fora do L30 mas com forte procura: `reparacao_telhado`, `tratamento_humidades`, `pintura_portas_janelas`, `remocao_entulho`. Proposta: entrar na primeira atualização; `remocao_entulho` não é mão de obra e deve ser linha de "outros custos".

### 1.4 Notas sobre lacunas do rascunho

1. `estuque_projetado` e `pintura` não cobrem o **barramento** (camada fina de gesso/cimento para alisar); em PT é serviço diferente de reboco e de estuque ornamental (fonte: Quina e outros, [P]). Brasileiro diz "massa corrida"/"emassar".
2. `ponto_luz_tomada` mistura dois serviços (a própria nota do rascunho diz). Separar.
3. Faltam no rascunho e entram no top 30: `picagem_reboco`, `abertura_rocos`, `reparacao_fuga`, `barramento_parede`, e `ponto_luz` e `tomada` (separados). Ficam para a 2.ª vaga: `pintura_portas_janelas`, `reparacao_telhado`, `tratamento_humidades`.
4. Sem fonte de preço no rascunho: `ponto_agua`, `serventia_dia`, `remodelacao_casa_banho_completa`. Para voz, o utilizador dirá "ponto de água", por isso a chave tem de existir mesmo sem preço (a app deve mostrar "sem referência, defina o seu preço").
5. `caixilharia` (m², com material) e `substituicao_janela` (un, mão de obra) duplicam intenção. Sugestão: mapear "janela" para `substituicao_janela` e "caixilharia" só se o utilizador disser m².

---

## 2. Fatores regionais (mão de obra)

### 2.1 Evidência encontrada

| Fonte | Dado | Região | Tipo | Fiab. |
|---|---|---|---|---|
| INE, ICCHN (via imprensa: Dinheiro Vivo, Jornal Económico, Observador, idealista/news, 2026) | Mão de obra +7,3% a +8,2% homólogo em 2026; +7,7% em 2025, +8,2% em 2024. Índice do **Continente**, por fator de produção e tipo de construção; **sem desagregação regional** nos resultados obtidos | Continente | oficial | [V] para a evolução; [N] se existe quadro regional |
| Jornal de Negócios / INE | Desde fev. 2022 a mão de obra sobe sempre >6% homólogo e é o principal fator da subida desde mar. 2023 | Continente | oficial via imprensa | [P] |
| Habitissimo, pintura (mão de obra) | 3–8 €/m², média 5 €/m²; 100 m² de pintura interior: **Lisboa média 1 000 €, Porto 900 €** (≈ Porto 10% abaixo de Lisboa; valores com tinta) | Lisboa vs Porto | marketplace | [P] |
| Pinturas Portugal (empresa) | Lisboa e Porto 15–25% acima da média nacional | Lisboa, Porto | empresa | [P] |
| Rascunho (Habitissimo) | Mão de obra Lisboa e Porto +10–20% | Lisboa, Porto | marketplace | [P] (já no rascunho) |
| Fixhome (2025, valores altos) | Pintura: Lisboa 20–35, Porto 18–32, Braga 15–28, Viana do Castelo 14–27 €/m²; cidades menores do Norte mais baratas | Norte vs Lisboa | empresa | [P] |
| Renovalgarve (blog de empreiteiro) | Algarve **10–20% acima de Lisboa e Porto** por escassez de mão de obra; empreiteiros com agenda livre cobram +15–25% | Algarve | empresa, interessado | [P] baixa |
| ObraXray (2026) | Custo de construção: Grande Lisboa 30–35% acima da média nacional, Grande Porto 15–20% acima, interior 10–20% abaixo. O site diz que base fiscal e índice INE são oficiais mas os multiplicadores são **estimativas próprias** | regiões | simulador | [P] baixa. É custo total de construir, não mão de obra |
| engIobra (2026) | Lisboa 1 200–1 700 €/m², Porto 900–1 500, Viseu/interior centro-norte 800–1 300; localização adiciona 100–300 €/m² | regiões | blog | [P] |
| Orçamento Fácil, indicadores (atualizado 23/03/2026) | Custo máx. de construção nova por distrito (€/m²): Lisboa 2 200, Porto 1 800, Faro 1 700, Setúbal 1 600, Braga 1 400, Aveiro 1 380, Coimbra 1 350, Leiria 1 300. Fontes citadas: INE, LNEC, Confidencial Imobiliário. Sem multiplicadores | distritos | agregador | [P] |
| Orçamento Fácil / Spacelovers (2026) | Chave na mão: Grande Lisboa 2 100–3 000; Algarve 2 000–2 800; Grande Porto 1 800–2 600; Interior/Norte 1 400–1 900 €/m² | regiões | blogs | [P] |
| AICCOPN, "A construção em 2023" | Grande Lisboa 2 267 €/m² (preço de venda em avaliação bancária, **não custo**); preços de venda 2023: Madeira +15,5%, Alentejo +12,1%, Algarve +0,9% | regiões | associação | [V] mas não aplicável a mão de obra |
| AICOPA (Açores, via pesquisa) | Açores 2024 ≈ 1 925 €/m² s/ IVA (2023: 1 750 €/m²), +10% | Açores | associação regional | [P] sem equivalente continental comparável |
| DNoticias (05/2025) e Jornal da Madeira/Açores (via pesquisa) | Concursos desertos nas duas regiões por falta de mão de obra e materiais; Madeira precisaria de mais ~12 mil trabalhadores | Ilhas | imprensa | [P] |

### 2.2 Lacunas

- **Sem dados** de preço de mão de obra por serviço para Centro, Norte interior e Alentejo (só inferências de blogs).
- **Madeira e Açores:** sem percentagem fiável de sobrecusto vs. continente. Há apenas evidência de escassez de mão de obra e logística cara (materiais, não mão de obra).
- Quadro regional do ICCHN e do índice da AICCOPN: **não encontrado**. Vale a pena confirmar no INE (Base de Dados) se existe quadro por NUTS II.
- Pesquisas feitas não encontraram qualquer relatório da AICCOPN com custo por m² por região.

### 2.3 Multiplicadores propostos (mão de obra, relativo à média nacional = 1,00)

Estes valores são **hipóteses de arranque**, não resultados estatísticos. O utilizador deve poder editar o fator na app.

| Região | Fator proposto | Base | Confiança |
|---|---:|---|---|
| Lisboa (Grande Lisboa) | 1,15 | Habitissimo +10–20% e Pinturas Portugal +15–25% (interseção) | baixa-média |
| Porto (Grande Porto) | 1,05 | Habitissimo Porto ≈ 10% abaixo de Lisboa (900 vs 1 000) | baixa |
| Algarve | 1,10 | Renovalgarve +10–20% sobre Lisboa/Porto (blog de empreiteiro) com desconto prudente | baixa |
| Centro | 1,00 | sem evidência | sem dado |
| Norte (fora do Porto) | 0,95 | Fixhome (Braga, Viana abaixo do Porto) | baixa |
| Norte interior / Alentejo | 0,90–0,95 | inferência a partir de ObraXray (−10–20% em custo total) e blogs | muito baixa |
| Madeira | 1,00 (ver nota) | sem dado | sem dado |
| Açores | 1,00 (ver nota) | sem dado | sem dado |

**Veredicto:** evidência **insuficiente** para multiplicadores robustos. Recomendação: lançar com fator 1,00 por defeito e três opções editáveis (Lisboa 1,15; Porto 1,05; Algarve 1,10). Madeira e Açores ficam sem fator e a app indica "preço de referência continental". Rever com dados reais de utilizadores após 3 meses de uso.

---

## 3. Vocabulário de voz

### 3.1 Profissões e termos regionais

| Termo | Sentido | Região/uso | Fonte |
|---|---|---|---|
| trolha | pedreiro ou servente de pedreiro; originalmente quem rebocava e fazia acabamentos; também colher de pedreiro | Norte (comum). Sul e ilhas: quase não se usa | Fixando blog 16/01/2025 [V], Priberam/Infopédia via blog [P] |
| pedreiro | alvenaria, rebocos, azulejos, roços | uso nacional, norma no Sul e ilhas | idem [V] |
| picheleiro | = canalizador | Norte (Porto) | Fixando blog [V]; Portuguesices, Wikcionário [P] |
| canalizador | água, esgoto, gás | resto do país | idem [V] |
| estucador | reboco, estuque, barramento | anúncios OLX e Fixando perfis | OLX/Fixando [P] |
| ladrilhador | azulejos, ladrilho, mosaico, pedra, tijoleira, pastilhas | Fixando perfis [P] |
| servente / ajudante / "o ajudante" | auxiliar | geral | Fixando [V] |
| mestre de obras / encarregado / empreiteiro | quem coordena. "Pedreiro não é empreiteiro" | geral | Fixando blog [V] |
| faz-tudo / "pequenas obras" | generalista | StarOfService, OLX | [P] |
| picheleiro, trolha, eletricista, pintura, obras | anúncios que juntam ofícios | OLX | [P] |

### 3.2 Sinónimos por serviço

Coluna "PT-PT" = como diria um profissional em Portugal. Coluna "BR" = como diria um brasileiro a trabalhar em Portugal. As entradas marcadas [N] vêm de conhecimento geral e precisam de validação com falantes reais (gravações de teste).

| Chave | PT-PT | BR (e variantes) |
|---|---|---|
| `pintura_interior_paredes` | pintar, pintura, dar tinta, "dar duas demãos", pintura plástica [N], pintura de interior | pintar parede, pintura látex [N], "dar duas demãos" |
| `pintura_teto` | pintar o teto/tecto, pintura de tetos | pintar forro (quando é gesso), pintar teto [N] |
| `pintura_fachada` | pintar fachada, pintura exterior, pintar empena, pintar muros [N] | pintar fachada, pintura externa |
| `barramento_parede` | barramento, barrar, estucar, estuque liso [P] | massa corrida, emassar, massa fina, "passar massa" [P] |
| `estuque_projetado` | estuque, gesso projetado, estuque projetado, máquina de reboco (equipamento) [P] | gesso liso, gesso projetado, reboco de gesso [P] |
| `reboco_interior` / `reboco_exterior` | reboco, rebocar, "dar reboco", salpico, reboco areado, "massa" [N] | reboco **e** emboço (no BR são camadas distintas: chapisco, emboço, reboco) [P, fórum de tradutores] |
| `picagem_reboco` | picar, picar a parede, picagem, "picar o reboco" | picar parede, remover reboco, "tirar o reboco" [N] |
| `azulejo_parede` | azulejar, assentar azulejo, "pôr azulejo", ladrilhar parede | assentar revestimento, "colocar cerâmica" [N], revestir parede |
| `ceramico_pavimento` | ladrilhar, "pôr o chão", pavimento cerâmico, mosaico, "pôr ladrilho", tijoleira | assentar piso, "colocar piso", porcelanato (material) [N] |
| `rejuntamento` | refazer juntas, rejuntar, "betumar" [N] | rejuntar, rejunte |
| `betonilha_regularizacao` | betonilha, massame (pavimentos térreos) [N], "regularizar o chão", "fazer o betão" | contrapiso, "fazer o contrapiso", argamassa de nivelamento. Nota: as pesquisas não confirmaram a equivalência betonilha = contrapiso; vem de conhecimento geral [N] |
| `pavimento_flutuante` | chão flutuante, flutuante, soalho flutuante, laminado, "pôr o chão", "click" | piso laminado, piso vinílico, "assentar o piso", "colocar piso" |
| `rodape` | rodapé, rodapés, "roda-pé" | rodapé |
| `gesso_cartonado_parede` | pladur (marca usada como genérico), "gesso cartonado", divisória, tabique, "fazer uma parede de pladur" [N sobre marca; nenhuma fonte aberta confirmou] | drywall, gesso acartonado, divisória leve, parede de gesso |
| `gesso_cartonado_teto` | teto falso / tecto falso, teto em pladur, "fazer um teto falso" | forro de gesso, forro falso, "rebaixar o teto" [N] |
| `demolicao_parede_tijolo` | deitar abaixo a parede, "partir a parede", demolir, "tirar a parede", picar parede (impreciso) | derrubar parede, quebrar parede, demolição |
| `remocao_azulejo` | picar o azulejo, tirar azulejo, "arrancar o azulejo" | quebrar revestimento, remover azulejo, "tirar cerâmica" [N] |
| `levantar_parede_tijolo_11` | levantar parede, "fazer uma parede", erguer, "meter tijolo", alvenaria, tijolo de 11 | levantar parede, "subir parede", alvenaria [N] |
| `abertura_rocos` | abrir roços, roçar, "fazer regos", roço | rasgo/rasgar parede, "abrir canaleta", "fazer a rasga" [N] |
| `impermeabilizacao_terraco` | impermeabilizar, telas, tela asfáltica, "pôr tela", isolar o terraço | manta asfáltica, impermeabilizar laje, "passar manta" [N] |
| `etics_capoto` | capoto, ETICS, isolamento pelo exterior, "pôr capoto" | isolamento térmico externo [N] |
| `substituicao_loica_sanitaria` | trocar a sanita, pôr sanita, bidé, "instalar sanita", "trocar a loiça" | trocar vaso, bacia sanitária, trocar louça [N] |
| `base_duche` | base de duche, prato de duche, "pôr o duche", resguardo (acessório) | box, base de chuveiro, "colocar o box" |
| `ponto_agua` | ponto de água, "fazer um ponto de água", ligação, tubagem | ponto hidráulico, ponto de água [N] |
| `reparacao_fuga` | fuga, "uma fuga de água", reparar fuga, trocar torneira, autoclismo | vazamento, conserto de vazamento, "trocar torneira" [N] |
| `ponto_luz` | ponto de luz, "ponto elétrico", pôr candeeiro [N] | ponto de luz/ponto elétrico |
| `tomada` | tomada, ficha (regional, impreciso), interruptor, "pôr tomadas" | tomada, interruptor |
| `quadro_eletrico` | quadro, quadro elétrico, quadro de disjuntores, "caixa de fusíveis" (antigo) | quadro de distribuição, quadro de luz, "padrão" (medidor) [N] |
| `substituicao_janela` | trocar janelas, caixilharia, caixilhos, janelas de alumínio/PVC, "pôr janelas" | esquadria, janela, "trocar esquadria" |
| `remocao_entulho` | entulho, contentor, "retirar entulho" | caçamba, entulho |
| `limpeza_final_obra` | limpeza final, limpeza pós-obra | limpeza pós-obra, faxina pós-obra |
| `mao_obra_pedreiro_hora` / `mao_obra_dia` | à hora, "ao dia", jorna ("à jorna") [N sobre a palavra; confirmada como uso em anúncios, mas a pesquisa por "à jorna" não deu fonte portuguesa], "um dia de trabalho", "diária" | diária, "por dia", "por hora" |
| `serventia_dia` | servente, ajudante, "um servente" | servente, ajudante |

### 3.3 Expressões de unidade (como o utilizador diz)

[N] = não verificado em fonte aberta, resulta de conhecimento do idioma. As pesquisas não encontraram nenhuma fonte portuguesa que catalogue as expressões de unidade, só brasileiras. **Recomenda-se gravar 20–30 falas reais de profissionais antes do lançamento.**

| Unidade da app | Como se diz |
|---|---|
| m² | "metros quadrados", "metros" (curto, sem "quadrados": "reboco, 40 metros"), "m2", "emedois", "quadrados", "cuadrados" (espanholismo) [N] |
| m (linear) | "metros lineares", "metros corridos", "metro corrido", "ao metro", "metros" (para rodapé, roços, tubagem) |
| un | "unidade", "peça", "cada", "uma", "duas janelas", "pontos", "ponto" |
| vg (verba global) | "tudo", "por tudo", "preço fechado", "global", "à empreitada", "à tarefa", "por empreitada", "empreitada", "preço global", "verba global", "vê" "gê" [N] |
| dia | "dia", "ao dia", "à jorna", "jornada", "por dia", "diária" (BR) |
| hora | "hora", "à hora", "por hora" |
| vão | contagem de aberturas (janelas, portas): "6 vãos", "vão" = abertura em parede onde entra caixilho. [N] |
| tamanho por dimensões | "4 por 3" (m × m, para área), "três e meio por quatro" (decimais falados) |
| comprimento × altura | "10 de comprimento por 2,5 de altura" |
| pés-direitos | "pé direito de 2,60" [N] |
| mão-de-obra vs. material | "só mão de obra", "com material", "sem material", "tudo incluído" |

**Distinções que a app deve resolver:**
- "à empreitada" (preço global) vs. "à jorna" (dia): mudam a **qualificação fiscal** (secção 4.1 e 4.3). A app deve perguntar ou etiquetar: um orçamento por dia **não é empreitada** e, segundo as fontes lidas, não beneficia do IVA a 6%.
- "metros" sem qualificar: pressupor m² para reboco, pintura, azulejo, pavimento, pladur, capoto, impermeabilização; m linear para rodapé e roços.
- Falar "pladur" ou "teto falso": pedir confirmação se há ambiguidade entre parede (m²) e teto (m²), mas a unidade é a mesma.

---

## 4. Regras de contexto para o orçamento

### 4.1 IVA em obras (23% vs 6%)

**Taxa normal:** 23% (continente). A tabela de preços da app é sem IVA; o PDF deve mostrar a taxa aplicável ao lado. Ilhas têm taxas próprias [N, não pesquisado].

**Taxa reduzida de 6%, verba 2.27 da Lista I anexa ao CIVA** (texto citado em informações vinculativas da AT [V]):
- Objeto: "empreitadas de beneficiação, remodelação, renovação, restauro, reparação ou conservação de imóveis ou partes autónomas destes afectos à habitação".
- Excluídos: trabalhos de limpeza, manutenção de espaços verdes e empreitadas de piscinas, saunas, campos de ténis, golfe ou minigolfe e instalações similares.
- **Exige empreitada** (obra ajustada por preço global; as fontes lidas dizem que serviço pago por dia de trabalho não é empreitada) [P: Konta, DECO, resumo]. O contrato deve descrever os trabalhos. A DECO (17/09/2026) recomenda contrato com partes e NIF, descrição, materiais previstos, preço, prazo e penalizações.
- **Imóvel afeto à habitação** quando as obras começam. A AT, em informação vinculativa, entende que imóvel desocupado comprado para remodelar não se enquadra [V, PIV via resumo]. Aplica-se a proprietário, arrendatário e condomínio (partes comuns) [P].
- **Materiais, regra dos 20%:** a taxa reduzida cobre sempre a mão de obra. Os materiais só levam 6% se não excederem 20% do valor global da empreitada; acima disso os materiais pagam 23% e a fatura tem de **discriminar** mão de obra e materiais [P: DECO 17/09/2026, Konta, resumos de informações vinculativas]. Se a fatura tiver um **preço global indiferenciado**, tudo a 23% (DECO e doutrina via resumo).
- **Menção obrigatória na fatura:** "Taxa reduzida ao abrigo da verba 2.27 da Lista I anexa ao CIVA", com identificação do dono da obra e do imóvel ou fração [V via resumo de informações vinculativas].
- **Conflito entre fontes (por validar):** a DECO lista "materiais comprados diretamente [pelo dono]" como erro que faz subir a 23%; a regra dos 20% sugere que se o dono compra os materiais, a empreitada é só mão de obra e a taxa reduzida aplica-se a essa mão de obra. Não encontrei texto oficial que resolva. **Pergunta a validar com contabilista ou pedido de informação vinculativa**, porque o orçamento da app é "só mão de obra".
- **Verba 2.23** (reabilitação urbana em ARU, com ORU aprovada): prevalece sobre a 2.27 se aplicável [P, resumo STA].
- **Verba 2.42** (nova, DL 97/2026 de 20/05, efeitos a 01/07/2026): 6% temporário para empreitadas de construção ou reabilitação de imóveis destinados a venda como habitação própria e permanente ou arrendamento habitacional, com requisitos adicionais [V: AICCOPN 30/06/2026; Portal das Finanças; CCILA; Wisedat]. A 2.42.1 vigora até 31/12/2032 [P]. **Relevante para promotores, menos para o profissional da app.**

**O que o orçamento da app deve mencionar** (proposta):
1. Valores **sem IVA** e **sem material** (já no PDF), com a taxa aplicável escolhida pelo profissional (23% por defeito, 6% se for habitação e empreitada).
2. Se 6%: linha "Taxa reduzida ao abrigo da verba 2.27 da Lista I anexa ao CIVA", morada do imóvel, nome e NIF do dono da obra, e mão de obra separada de materiais.
3. Se a mão de obra for à hora ou ao dia (sem empreitada): avisar "não enquadra a taxa reduzida" [P].
4. Condição "imóvel afeto à habitação" a confirmar pelo cliente.

### 4.2 Regime de isenção, art. 53.º do CIVA

- **Limite: 15 000 €** de volume de negócios anual em território nacional no ano anterior [V: Portal das Finanças, art. 53.º e FAQs; DL 35/2025 de 24/03]. Para 2026 mantém-se. Não é 25 000 € (o "25" é a tolerância).
- **Tolerância:** se no ano corrente o volume exceder **18 750 €** (limite +25%), perde-se a isenção nessa operação e passa-se a liquidar IVA na fatura que ultrapassa o limite; declaração de alterações em 15 dias úteis [V: Newsletter da AT, janeiro 2026, via resumo].
- Início de atividade: usa-se o volume estimado para o ano, sem anualização [V].
- Contabilidade organizada, importações e operações do anexo E deixaram de impedir o regime [V: Portal das Finanças via resumo]. Outras fontes (countapp, InvoiceXpress) ainda dizem o contrário; prevalece o Portal [P].
- **O que significa para o orçamento:** profissional isento não liquida IVA nem o deduz. A fatura leva a menção de isenção ao abrigo do art. 53.º [N sobre texto exato da menção]. A app deve ter a opção "Sem IVA (isento, art. 53.º)" ao lado de 6% e 23%.
- **Interação com autoliquidação [N, raciocínio meu]:** se o prestador é isento, não há IVA na fatura para o adquirente autoliquidar. Validar.

### 4.3 Autoliquidação em empreitada e subempreitada, art. 2.º n.º 1 j) do CIVA

- Regra: o **adquirente** é o sujeito passivo (liquida e entrega o IVA, e pode deduzir) quando é sujeito passivo em Portugal que pratica operações com direito à dedução e compra serviços de construção civil em empreitada ou subempreitada, incluindo remodelação, reparação, manutenção, conservação e demolição [V: informações vinculativas 17822 e 20470 do Portal das Finanças; OCC; Uría].
- Fatura do prestador **sem IVA** e com a menção **"IVA – autoliquidação"** (n.º 13 do art. 36.º do CIVA). Código M31 para construção civil [P].
- **Alteração em 2026:** DL 97/2026 de 20/05 alterou a alínea j); autoliquidação passa a abranger também empreitadas da **verba 2.42** mesmo quando o adquirente não tem direito à dedução (promotores). Efeitos a 01/07/2026; opção conjunta para aplicar desde 01/01/2026 nas empreitadas da 2.42. Novo código **M35** para estes casos [P: AICCOPN 30/06/2026; Wisedat; CCILA; Audiree (página não legível, uso o resumo da pesquisa)]. Diploma no Portal das Finanças: `https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/legislacao/diplomas_legislativos/Documents/decreto-lei-97-2026.pdf` (não aberto integralmente por mim).
- **Exigência de alvará/certificado:** o Ofício-Circulado n.º 25117, de 24/06/2026, clarifica que a inversão só se aplica a serviços prestados por entidades **legalmente habilitadas** (titulares de alvará ou certificado de empreiteiro IMPIC, Lei n.º 41/2015) [P: AICCOPN].
- **Para a app:** o cliente final particular (consumidor) **não** é sujeito passivo, logo a autoliquidação **não** se aplica a orçamentos a particulares. É relevante quando o cliente é empresa ou empreiteiro (subempreitada). Sugerir campo "Cliente é empresa/empreiteiro?" que ativa a nota "IVA – autoliquidação".

### 4.4 Alvará e certificado IMPIC

- A atividade de construção exige título habilitante do IMPIC: **alvará** (empresas) ou **certificado** (antigo "título de registo"), para obras particulares ou públicas [V: IMPIC].
- **Classes de alvará** (Portaria n.º 212/2022, valores iguais em várias fontes; confrontar com IMPIC): classe 1 até 200 000 €; 2 até 400 000 €; 3 até 800 000 €; 4 até 1 600 000 €; 5 até 3 200 000 €; 6 até 6 400 000 €; 7 até 12 500 000 €; 8 até 19 000 000 €; 9 acima [P]. Atenção: bracos.app indica limites mais antigos (classe 1 a 166 000 €), desatualizados.
- **Certificado:** segundo as FAQ do IMPIC (via resumo), permite trabalhos até **20% do limite da classe 1**, ou seja cerca de **40 000 €** por obra com o limite atual. Uma apresentação do IMPIC de 2021 indica 33 200 € (valor antigo). [P, validar]
- **Isenção:** obras de reduzida dimensão/valor fora do âmbito, por exemplo conservação, podem estar sujeitas a regras diferentes. Não pesquisado: confirmar na Lei n.º 41/2015 e no IMPIC [N].
- **O que o orçamento deve mencionar:** nº do alvará ou certificado e classe, quando o valor da obra o exigir (acima do limite do certificado, obras de maior dimensão). Para pequenas obras abaixo do limite do certificado, a app pode ter campo opcional "Alvará/Certificado IMPIC nº". Recomendado, porque também é exigido para o prestador poder faturar com autoliquidação (4.3).
- Taxas do IMPIC: classe 1 concessão 50 € e anual 225 € (Portaria 261-A/2015 via Vendus) [P, não essencial para a app].

### 4.5 Texto sugerido para o rodapé do PDF (rascunho, validar com contabilista)

> Valores sem IVA e sem material. IVA à taxa legal em vigor (23%), exceto se aplicável a verba 2.27 da Lista I do CIVA (6%) a empreitada em imóvel afeto à habitação, caso em que o dono da obra confirma que o imóvel é habitação. Orçamento válido por [X] dias. Trabalho à hora ou ao dia não constitui empreitada.

---

## 5. Pesquisas efetuadas (30/11/2026)

**WebSearch**
1. verba 2.27 Lista I CIVA taxa reduzida 6% empreitadas reabilitação urbana habitação condições
2. regime de isenção artigo 53 CIVA limite 2026 volume de negócios 15000 ou 25000
3. autoliquidação IVA construção civil subempreitada artigo 2.º n.º 1 alínea j) CIVA
4. IMPIC alvará construção valores limite classes obras 2026 título de registo
5. serviços mais procurados remodelação casa Portugal pintura canalizador eletricista pladur ranking Habitissimo Zaask
6. Decreto-Lei 97/2026 IVA autoliquidação construção verba 2.42
7. custo mão de obra construção por região Portugal Lisboa Porto interior diferença INE índice custos construção habitação novos
8. AICCOPN custo médio por m2 construção habitação regiões Norte Lisboa Algarve Madeira Açores diferença custos mão de obra
9. INE Índice de Custos de Construção de Habitação Nova ICCHN 2026 mão de obra variação
10. preço pintor por m2 Lisboa Porto interior Algarve diferença preços mão de obra região Habitissimo
11. obras Madeira Açores mais caras que continente custo construção mão de obra percentagem
12. trolha pedreiro estucador picheleiro canalizador significado regionalismos profissões construção Portugal Norte
13. diferenças português Brasil Portugal construção civil vocabulário emboço reboco contrapiso betonilha forro teto falso drywall pladur
14. fixando.pt categorias de serviços construção remodelação lista pedreiro pintor ladrilhador
15. habitissimo portugal serviços mais procurados remodelação casa de banho cozinha pintura estudo procura 2026
16. preço por vg verba global empreitada "à jorna" "por empreitada" pedreiro Portugal orçamento
17. Portal das Finanças IVA regime de isenção artigo 53.º limite 15 000 euros Decreto-Lei 35/2025 (filtrado a domínios oficiais)
18. Lista I CIVA verba 2.27 texto "empreitadas de beneficiação, remodelação, renovação, restauro, reparação ou conservação de imóveis" Portal das Finanças
19. habitissimo "pedidos de orçamento" pedreiros pintores eletricistas canalizadores Portugal número de pedidos
20. starofservice.pt serviços construção remodelação categorias mais populares preços
21. nino.pt prummo.app guias quanto custa serviços lista canalizador eletricista pintor ladrilhador estucador gesso cartonado
22. estucador estuque gesso projetado "massa corrida" "barramento" Portugal Brasil diferença termos pintura
23. worker.pt serviços construção categorias pedreiro ladrilhador estucador picheleiro serralheiro OLX serviços construção
24. obras em casa mais comuns Portugal pequenas reparações infiltrações humidade telhado impermeabilização estudo mais frequentes

**WebFetch**
- DECO Proteste, "IVA a 6% nas obras" (17/09/2026): lido com sucesso.
- AICCOPN, "Novas regras na autoliquidação" (30/06/2026): lido com sucesso.
- orcamentofacil.pt/ferramentas/indicadores-construcao (23/03/2026): lido com sucesso.
- Fixando blog trolha vs pedreiro (16/01/2025): lido com sucesso.
- Zaask serviços para a casa: lido com sucesso.
- Habitissimo `/orcamentos`: lido com sucesso (sem contagens).
- Audiree autoliquidação: página sem texto legível (usei só o resumo da pesquisa e a AICCOPN).
- idealista/news 16/10/2026: **HTTP 403** (usei o resumo da pesquisa).
- PDF AICCOPN categorias profissionais CCT (2023): ficheiro binário ilegível pela ferramenta (não usado).

**Não feito / limitações:** worker.pt, NINO, StarOfService e OLX só por resumos de pesquisa (sem leitura de páginas). Habitissimo, Fixando e Zaask não publicam procura por serviço em números absolutos comparáveis. Nenhum quadro regional do ICCHN obtido. Os resumos de pesquisa são de um intermediário; dados numéricos importantes (15 000 €, 18 750 €, regra dos 20%, classes) devem ser reconfirmados nos textos oficiais antes de entrar em produção.

---

## 6. Fontes (URLs)

**IVA, CIVA, AT**
- DECO Proteste, IVA a 6% nas obras (17/09/2026): https://www.deco.proteste.pt/dinheiro/impostos/noticias/iva-6-obras-quando-pode-pagar-menos
- Portal das Finanças, art. 53.º do CIVA: https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/artigo-53-o-do-civa.aspx
- Portal das Finanças, FAQ regime de isenção art. 53.º: https://info.portaldasfinancas.gov.pt/pt/apoio_contribuinte/questoes_frequentes/Pages/faqs-01001.aspx
- Portal das Finanças, Decreto-Lei n.º 35/2025: https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/legislacao/diplomas_legislativos/Documents/Decreto_Lei_35_2025.pdf
- Diário da República, DL 35/2025 de 24/03: https://diariodarepublica.pt/dr/detalhe/decreto-lei/35-2025-912066244
- Newsletter AT janeiro 2026: https://info.portaldasfinancas.gov.pt/pt/at/Divulgacao/publicacoes_internas/Newsletter_AT/Documents/Newsletter-39-janeiro-2026.pdf
- Portal das Finanças, informação vinculativa verba 2.27 (PIV 28813): https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/despesa/civa/Documents/PIV_28813.pdf
- idem (PIV 28005): https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/despesa/civa/Documents/PIV_28005.pdf
- idem (processo 21328): https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/despesa/civa/Documents/Vinculativa_21328.pdf
- Portal das Finanças, autoliquidação al. j) n.º 1 art. 2.º (processo 17822): https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/despesa/civa/Documents/Vinculativa_17822.pdf
- idem (processo 20470): https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/despesa/civa/documents/vinculativa_20470.pdf
- Portal das Finanças, Decreto-Lei n.º 97/2026, de 20/05: https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/legislacao/diplomas_legislativos/Documents/decreto-lei-97-2026.pdf
- AICCOPN, novas regras na autoliquidação (30/06/2026): https://www.aiccopn.pt/iva-a-6-na-construcao-para-habitacao-entra-em-vigor-a-1-de-julho-2/
- Konta, IVA 6% na construção: https://konta.pt/guias/iva-6-construcao
- OCC, autoliquidação: https://www.occ.pt/pt-pt/noticias/iva-inversao-do-sujeito-passivo-autoliquidacao
- Uría Menéndez, autoliquidação na construção: https://www.uria.com/pt/publicaciones/1755-a-autoliquidacao-do-iva-nos-servicos-de-construcao-civil
- CCILA, Habitação 2026 incentivos fiscais: https://www.ccila-portugal.com/pt/noticias/news-juridico/habitacao-2026-novos-incentivos-fiscais-para-a-habitacao
- Wisedat, código M35: https://www.wisedat.pt/novo-codigo-m35-iva-autoliquidacao-dl-na97-2026/
- Audiree: https://www.audiree.com/autoliquidacao-iva-construcao (página sem texto legível)

**IMPIC**
- IMPIC, o que é necessário para obter alvará: https://www.impic.pt/impic/acesso-a-atividade-da-construcao/o-que-e-necessario-para-obter-um-alvara
- IMPIC, FAQ atividade da construção: https://www.impic.pt/impic/faqswww/popup_construcao_i.php
- IMPIC, apresentação título habilitante (2022): https://www.impic.pt/impic/assets/misc/img/AreaPublicaConstrucao/Apresentacao-Titulo_Habilitante_IMPIC.pdf
- Vendus (taxas): https://www.vendus.pt/blog/como-adquirir-alvara-construcao/

**Regiões e custos**
- INE, ICCHN (resultados via Dinheiro Vivo, junho 2026): https://dinheirovivo.dn.pt/economia/custos-de-construo-de-habitao-nova-aumentaram-72-em-junho
- Observador, ICCHN julho 2026: https://observador.pt/2026/09/08/custos-de-construcao-de-casas-novas-sobem-68-em-julho-estima-o-ine/
- idealista/news, ICCHN: https://www.idealista.pt/news/imobiliario/construcao/2026/09/08/77518-construir-casas-novas-esta-mais-caro-que-ha-um-ano-custos-sobem-6-8
- Folha Nacional, ICCHN agosto 2026: https://folhanacional.pt/2026/10/09/custos-de-construcao-de-casas-novas-sobem-75-em-agosto/
- Jornal de Negócios, mão de obra: https://www.jornaldenegocios.pt/economia/habitacao/detalhe/custos-de-construcao-nova-sobem-a-boleia-da-mao-de-obra
- AICCOPN, A construção em 2023: https://www.aiccopn.pt/wp-content/uploads/2024/03/A-Construcao-em-2023_2024.pdf
- Orçamento Fácil, indicadores por distrito: https://orcamentofacil.pt/ferramentas/indicadores-construcao
- Orçamento Fácil, custo de construir 2026: https://orcamentofacil.pt/blog/custo-construir-casa-portugal-2026
- engIobra: https://engiobra.com/construir-um-edificio/
- Spacelovers: https://spacelovers.pt/remodelacao-vs-construcao-nova/
- ObraXray simulador: https://obraxray.com/en/ferramentas/simulador-obra-m2
- Habitissimo pintura: https://www.habitissimo.pt/orcamentos/pintar-casa
- Pinturas Portugal: https://www.pinturasportugal.pt/pt/blog/orcamento-pintura-portugal-variar-preco-2026
- Renovalgarve: https://www.renovalgarve.pt/blog/custo-remodelacao-por-m2-algarve-2026
- Perspectiva (Lisboa): https://pom-lda.pt/mao-de-obra-de-pintura-em-lisboa-precos-claros-diferencas-reais-e-como-calcular-o-seu-orcamento/
- DNoticias, concursos desertos Madeira e Açores: https://www.dnoticias.pt/2025/5/4/447541-concursos-desertos-nos-acores-e-na-madeira-por-falta-de-mao-de-obra-e-materiais/

**Catálogo e procura**
- Habitissimo, guias de preços: https://www.habitissimo.pt/orcamentos
- Habitissimo, pedreiros: https://www.habitissimo.pt/orcamentos/pedreiros
- Habitissimo, empreiteiros: https://www.habitissimo.pt/orcamentos/empreiteiros
- Zaask, serviços para a casa: https://www.zaask.pt/servicos-para-a-casa
- Zaask, paredes de pladur: https://www.zaask.pt/paredes-de-pladur
- StarOfService, casa: https://www.starofservice.pt/home
- Fixando, empreiteiros e pedreiros: https://www.fixando.pt/servicos-para-a-casa/empreiteiros-pedreiros
- idealista/news, 16/10/2026 (não aberto, 403): https://www.idealista.pt/news/imobiliario/construcao/2026/10/16/77800-obras-e-reparacoes-estao-entre-os-servicos-mais-procurados-online
- Estudo UCI "Obras em casa": https://uci.pt/-/media/Files/Portugal/estudos/estudo-de-obras/Estudo-Obras-em-Casa-VF.pdf
- OLX Serviços, pedreiro: https://www.olx.pt/servicos/q-pedreiro/
- Prummo, pintor: https://prummo.app/pt/guias/quanto-custa-um-pintor
- Prummo, canalizador: https://prummo.app/pt/guias/quanto-custa-um-canalizador

**Vocabulário**
- Fixando blog, trolha vs pedreiro: https://blog.fixando.pt/2025/01/16/qual-e-a-diferenca-entre-trolha-e-pedreiro/
- Portuguesices, picheleiro: https://portuguesices.com/picheleiro/
- Wikcionário, picheleiro: https://pt.wiktionary.org/wiki/picheleiro
- Dicionário de Engenharia Civil, trolha: https://www.engenhariacivil.com/dicionario/trolha
- ProZ KudoZ, reboco e emboço: https://www.proz.com/kudoz/portuguese-to-english/real-estate/911872-reboco-e-embo%C3%A7o.html
- Quina, barramento de paredes: https://quina.pt/preco-barramento-paredes/
- Dicionário da construção (SlideShare, PT/BR): https://www.slideshare.net/slideshow/dicionrio-da-construo/16693914
