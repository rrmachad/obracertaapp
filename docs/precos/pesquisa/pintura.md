# Pintura, estuques, gesso cartonado e tetos: varrimento de preços de mão de obra (Portugal, 30/11/2026)

Ofício: pintura / estuques / gesso cartonado / tetos. Todos os valores em € **sem IVA e só mão de obra**, segundo o `METODO.md`. Pontos de dados: `pontos-pintura.csv` (241 linhas, uma por valor; faixas ficam em duas linhas, mín e máx).

## Como ler

- Proposta = percentil 20 / mediana / percentil 80 dos pontos **só mão de obra** (coluna `inclui_material = nao`). Onde esses pontos eram poucos, também usei as faixas que a fonte descreve como «mão de obra» sem separar IVA. Os pontos «com material» ficam no CSV e estão marcados «não usado no cálculo».
- **IVA:** quase nenhuma fonte diz se inclui IVA. Tratei-as como sem IVA, como no rascunho. Só uma diz expressamente (obrasemcasaporto: «acresce IVA 23%»). Validar com 2 orçamentos reais.
- **Derivado de CYPE:** soma das linhas de oficial e ajudante, sem os 2% de custos complementares. Atenção: as páginas CYPE misturam duas gerações de taxa horária (≈16,85 €/h nas antigas, ≈27,28 €/h nas recentes). Os valores com taxa antiga (fachada RFP010, fissuras RYY015, humidade RLT005) saem mais baixos.
- `unidade`: €/m² salvo indicação. Preços de peças pequenas (portas, janelas) em €/un.

## Resumo das propostas

| chave | serviço | un | mínimo | justo | premium | confiança | pontos só MO |
|---|---|---|---:|---:|---:|---|---:|
| `pintura_interior_paredes` | Pintura interior de paredes (2 demãos) | m² | 5 | 7,5 | 9 | **alta** | 22 |
| `pintura_teto` | Pintura de tetos | m² | 7 | 9 | 13 | média | 2 (+6 não classificados) |
| `barramento_emassamento` | Barramento / massa / preparação | m² | 3 | 5 | 8 | baixa | 3 |
| `pintura_exterior_fachada` | Pintura exterior de fachada (sem andaime) | m² | 5,5 | 7 | 10,5 | média | 8 |
| `pintura_muros` | Pintura de muros exteriores | m² | 5 | 6,5 | 9 | baixa | 1 |
| `pintura_porta` | Pintura de porta interior (2 faces) | un | 50 | 70 | 110 | média | 0 clara (≈10 não classificados) |
| `pintura_janela_caixilho` | Pintura de janela / caixilho | un | 35 | 55 | 85 | baixa | 0 clara |
| `envernizamento_madeira` | Envernizamento de madeira (portas, janelas) | m² | 9 | 11 | 15 | baixa | 3 |
| `pintura_grades_ferro` | Pintura de grades / portões de ferro | m² | 5 | 8 | 14 | baixa | 3 |
| `tratamento_humidade_fungos` | Tratamento de bolor / humidade antes de pintar | m² | 8 | 14 | 25 | baixa | 1 (+9 sem split) |
| `estuque_projetado` | Estuque / gesso projetado (e massa à talocha) | m² | 9 | 10,5 | 13 | média | 5 |
| `estuque_tradicional` | Estuque tradicional (cal, decorativo) | m² | 10 | 18 | 33 | baixa | 1 |
| `parede_gesso_cartonado_montagem` | Parede / divisória de pladur, só montagem | m² | 10 | 13 | 18 | **alta** | 12 |
| `teto_falso_gesso_cartonado_montagem` | Teto falso de pladur, só montagem | m² | 10 | 12 | 14 | **alta** | 7 |
| `sanca_gesso` | Sanca / moldura de gesso | ml | 5 | 15 | 30 | baixa | 1 |
| `reparacao_fissuras` | Reparação de fissuras (com massa) | ml | 4 | 6 | 8 | baixa | 1 |
| `lixagem_preparacao` | Lixagem / preparação do suporte | m² | 3 | 5 | 8 | baixa | 1 |
| `pintor_dia` | Pintor à jornada | dia | 80 | 100 | 130 | baixa | 3 |
| `pintor_hora` | Pintor à hora | h | 9 | 12 | 15 | baixa | 2 |
| `deslocacao_minima` | Deslocação / visita mínima | visita | 40 | 60 | 80 | baixa | 0 (3 faixas) |

Confiança: 3 alta, 4 média, 13 baixa (19 serviços + deslocação).

## Detalhe por serviço

### pintura_interior_paredes — alta
- Fontes independentes: CYPE (RIP025 5,77 e RIP035 6,97, derivados), Habitissimo (5; faixa 3–8), Prummo (5–15), Zaask (4–16, média 7), Homify (4–8), Pinturas Portugal (5–8), POM Lisboa (6–9 liso; 9–12 com reparações; exemplos 7 e 8), Fixando (mediana 8, Lisboa/Porto 8–9), obrasemcasa (5,00 Lisboa, 5,75 Porto), OLX (9 em Porto Salvo, 6 low cost), Fórum da Casa (8–10 sem IVA, 2019). Tipos: cype, marketplace_guia, empresa_tabela, anuncio, forum.
- Cálculo: P20 5,0 / mediana 7,5 / P80 9,0.
- Com preparação e reparações a mão de obra sobe para 9–12 (POM); preparar soma 30–60% (Prummo, Pinturas Portugal). Mínimo de deslocação 50–80 € (Prummo).
- Referência de coerência: T2 completo sem WC e cozinha 800–2.000 € de mão de obra (Prummo, Cantinho do Emprego).

### pintura_teto — média
- Poucos pontos explicitamente só mão de obra: POM Lisboa 7–10; Prummo 8–18 (não especifica); Zaask 8–14; Pinturas Portugal 8–18; Homify 7–15 (não usado). CYPE não deu item de teto (a unidade de pintura de paramento tem opção horizontal, mas a decomposição não foi lida).
- Regra de bolso das fontes: teto custa 25–35% mais do que parede (altura, braços levantados). Renovalgarve dá +2–3 €/m² (com material).

### barramento_emassamento — baixa
- Só um ponto limpo de mão de obra: preparação 3–8 €/m² (Fixhome, via resumo de pesquisa); POM implica +3 €/m² de reparações; Prummo +3–8 €/m² para remover tinta ou papel.
- Os valores «estucar parede» (9–16 Zaask/Habitissimo, 12–25 Quina) incluem material ou não dizem; não usados. Não há item CYPE de barramento.
- O barramento fino de 2 demãos (massa corrida) não tem preço isolado de mão de obra nas fontes. Validar.

### pintura_exterior_fachada — média
- Pontos MO: obrasemcasa 7,00 (Lisboa) e 7,25 (Porto), 5,50 (Porto, primário + 2 demãos), POM 8–14 e 12, Habitissimo desde 5, CYPE RFP010 3,40 (taxa antiga; ~5,4 com taxa nova).
- Todos excluem tinta e andaime. Andaime +4–10 €/m² (Pinturas Portugal 4–10; Renovalgarve 4–8), ou +15–25% (POM). Preço com material e andaime: 15–30 €/m² (Prummo, Bluepeak, Habitissimo, Juntos por Portugal).
- Fachadas com infiltração ou tratamento anti-humidade: 35 €/m² ou mais, com material (Pinturas Portugal).

### pintura_muros — baixa
- Só 1 ponto específico (obrasemcasa Porto 5,50, paredes exteriores). O resto é com material (8–18, 10–35 média 22,5 Habitissimo) ou antigo (fórum 2012, 3,5–4). A proposta replica a lógica da fachada, um pouco abaixo por não precisar de andaime. Validar.

### pintura_porta — média
- Pontos por porta (inclusão de material quase nunca indicada): Habitissimo «mão de obra ~60», Homify 60–120, Zaask 60–150, Portal do Profissional 40–90 (portas e caixilhos), fórum 150. Com material: Vintage 94, obrasemcasa 80 (envernizar) / 120 (esmaltar) / 225 (lacar), Habitissimo 65 (porta lixada/envernizada) e média 210 (120–300).
- CYPE: esmalte sobre madeira 9,86 €/m² de mão de obra (RME020). Uma porta pintada nas duas faces ≈ 3–4 m² de superfície, o que dá ~30–40 € só de aplicação; é o piso do mínimo, sem preparação.
- Lacagem custa 2x a 3x a esmaltagem (obrasemcasa 225).

### pintura_janela_caixilho — baixa
- Habitissimo 35–60 (média 47,5; exemplos 40, 65, 75, 80, 85, 120 conforme o tamanho e o material), Portal do Profissional 40–90 (caixilhos esmaltados), Renovalgarve 15–30 (com material, Algarve). Nenhuma fonte separa a mão de obra. Janelas junto ao mar até 125.

### envernizamento_madeira — baixa
- CYPE RMB015 9,56 e RME020 9,86 (m², mão de obra); preco-m2.pt 10–15 (site genérico, ~2024); fórum 15 + IVA para soalho de tacos (não vale para portas).
- Por porta (com material): obrasemcasa 80 (Porto) e 95 (Lisboa), Habitissimo 65. Mão de obra por porta isolada: sem fonte.

### pintura_grades_ferro — baixa
- Pontos MO: fórum 7,22 e 3,5–4 (2012), CYPE RNS010 19,16 (superfície de guarda de barras, tem primário antioxidante, taxa nova, provável valor alto). Com material: Habitissimo 3–8 (portões) e 80–150 por portão (com ferrugem 80 para 1×2 m), obrasemcasa Porto 9,00 (raspagem, conversor de ferrugem, primário e esmalte), Juntos por Portugal 15–25, Renovalgarve 8–15 €/ml.

### tratamento_humidade_fungos — baixa
- Pintura anti-bolor com tratamento: 10–18 e 14–28 €/m² (Fixhome, inclui produto); Habitissimo média 25 €/m² mas a página tem erros (150 €/m²). Exemplos de trabalho: ~7 €/m² (teto anti-fungos 200 m²) e ~8 €/m² (escritório 120 m²).
- CYPE RLT005 (humidade por capilaridade, argamassa de cal): 58,23 total, 19,98 de mão de obra. É reabilitação profunda, não limpeza + primário + pintura. Se a causa for infiltração ou capilaridade, o orçamento é de outra ordem.
- A proposta cobre só limpeza de bolor + primário anti-fungos + 2 demãos. Mão de obra pura ainda sem fonte.

### estuque_projetado — média
- Habitissimo: talocha 8–12, projetado 10–15, aplicação ~10; CYPE RPG015 mão de obra 9,73 (gesso projetado + acabamento 15 mm); Bluepeak 8–20 (reboco/estuque liso), independente 8–15. Vintage 14 e outras são com material, não usadas.
- Cálculo: P20 9,4 / mediana 10 / P80 12,6.

### estuque_tradicional — baixa
- «Tradicional» tem dois significados: (1) massa/gesso à talocha (≈ estuque_projetado); (2) estuque de cal / escaiola / decorativo. Pontos: Habitissimo médias 20 (tradicional) e 25 (decorativo), CYPE estuque de cal 33,53 de mão de obra (total 37,37), exemplos Habitissimo ~15 €/m² (tetos 80 m², paredes antigas 100 m², com material), escaiola 12,20 (Zaask, ~3 anos). O CYPE é o único ponto «só mão de obra».
- Proposta: mínimo ≈ estuque à talocha, premium ≈ cal.

### parede_gesso_cartonado_montagem — alta
- Só mão de obra: casaslsf 8–14, Quina 8–20, Homify 10–20, Habitissimo «desde 12», Rivocalc 14 (derivado de exemplo; Lisboa/Porto ×1,15), CYPE FBY100 16,84 (parede simples PYL 78/600 com lã mineral), CYPE FBY022 ≈19 (parcialmente derivado), OLX 10, LinkedIn 10,50 (antigo). Shinerepair 10–45 (resumo de pesquisa) tratado como outlier.
- Cálculo: P20 10,0 / mediana 13,0 / P80 18,6.
- Instalado com material: 14–25 (casaslsf, Quina, Zaask, Habitissimo ≈ 20–30). Não usado.
- Preço por m² sobe com acústica, hidrófugo, pé-direito alto, recortes e áreas pequenas (mínimo 12–18 m² em tabelas de empresas).

### teto_falso_gesso_cartonado_montagem — alta
- Só mão de obra: casaslsf 8–14 (estrutura, placas, juntas e lixagem), CYPE RTC016 12,09, Rivocalc 12 (derivado; Lisboa/Porto ×1,15), Habitissimo «desde 12», OLX 10, LinkedIn 10,50.
- Cálculo: P20 10,1 / mediana 12,0 / P80 12,1; premium alargado a 14 pelos 14 (casaslsf, Rivocalc Lisboa 13,8).
- Instalado com material: 20–35 (Zaask, Habitissimo 25, obrasemcasa 24–25, Fixhome «desde 22»). Teto com focos embutidos soma ~40% à montagem (casaslsf, instalado 22–30 vs 16–22). Rendimento de um profissional: 10–15 m²/dia (via resumo de pesquisa).

### sanca_gesso — baixa
- Só CYPE tem mão de obra isolada: 4,39 €/ml para colar sanca pré-fabricada de escaiola (sem acabamento). O resto vem com material ou sem separação: Habitissimo 15–60 €/ml (média 37,5), Bluepeak 15–30, obrasemcasa 17 (Porto) e 35 (Lisboa), Vintage 25 (cornija) e 48 (sanca de luz indireta).
- A proposta mantém o mínimo na CYPE e usa a faixa de mercado 15–30 como justo/premium. Validar com 2 profissionais.

### reparacao_fissuras — baixa
- CYPE RYY015 5,36 €/ml de mão de obra (taxa antiga). Habitissimo 4–7 por fissura (comprimento não definido), 7–8 €/h, T3 350 € (850 € com pintura). POM ~7 €/m² incluindo pintura.

### lixagem_preparacao — baixa
- 3–8 €/m² (Fixhome e Prummo, preparação e remoção de tinta ou papel). Vintage 9 com material.

### pintor_dia / pintor_hora — baixa
- Dia: Bluepeak 80–130 por profissional, Fixando 90 (Set 2026), estucador 80–150. Hora: Fixando 15, Habitissimo 15 e 8.
- Os valores de dia ignoram encargos de subempreitada; prestadores independentes pedem mais.

## Fatores regionais (só mão de obra)

| Região | Fator sobre a média nacional | Fonte |
|---|---|---|
| Lisboa, Porto, Setúbal | ×1,15 (faixa +10% a +25%) | Prummo, Fixo (15–25%), Rivocalc (10–20%, calc. 1,15), casaslsf (+10–15% Lisboa e Algarve) |
| Algarve | ×1,10 pladur (casaslsf); pintura ≈ 1,0 (Renovalgarve 4–12 vs Lisboa 5–15) | casaslsf, Renovalgarve |
| Norte e interior | ×0,92 (−5% a −10%, só pladur) | casaslsf |
| Centro, Alentejo, Ilhas | sem dado próprio; usar 1,0 | Habitissimo (faixas de estuque e pladur por cidade praticamente iguais) |

Observação contrária: a tabela de uma empresa (obrasemcasa) cobra mais no Porto (5,75) do que em Lisboa (5,00), por isso o fator Lisboa/Porto não é uniforme. Fixando mostra Lisboa/Porto/Setúbal 8–9 vs mediana nacional 8 (≈ +0% a +12%).

## Sinónimos para voz (como o profissional diz ao telemóvel)

- **pintura_interior_paredes:** pintar paredes, pintar a casa, pintura de interior, pintura plástica, dar tinta, dar duas demãos, pintar divisões, pintar apartamento / T2 / T3, rolar a parede (BR), pintura látex (BR), acabamento liso.
- **pintura_teto:** pintar o teto / tecto, pintar o forro (BR), pintura de laje, pintar teto da sala.
- **barramento_emassamento:** barrar, barramento, dar massa, emassar, massa corrida (BR), massa de acabamento, betumar, nivelar parede, lixar e barrar, estucar para pintar.
- **pintura_exterior_fachada:** pintura de fachada, pintar o exterior, pintar a empena, pintar a frente do prédio, pintura de exteriores, pintura de fachada de moradia.
- **pintura_muros:** pintar o muro, pintar a vedação, caiar o muro, caiação, pintar o muro de jardim.
- **pintura_porta:** pintar a porta, esmaltar a porta, lacar a porta, lacagem, esmaltagem, pintar portas interiores, pintar aros e guarnições.
- **pintura_janela_caixilho:** pintar a janela, pintar o caixilho, pintar as persianas / estores, pintar as portadas, pintar a esquadria (BR), pintar o aro.
- **envernizamento_madeira:** envernizar, dar verniz, vernizar, afagar e envernizar, lixar e envernizar, pintar com verniz, stain, lasur.
- **pintura_grades_ferro:** pintar o portão, pintar as grades, pintar o gradeamento, pintar ferro, pintar corrimão, conversor de ferrugem, antiferrugem, esmalte no ferro.
- **tratamento_humidade_fungos:** tratar bolor, tratar mofo (BR), tirar o bolor, tratar humidade, tinta anti-fungos, anti-humidade, tratar salitre, tratar infiltração.
- **estuque_projetado:** estuque, gesso projetado, gesso projectado, estucar, estucar a parede, projetar gesso, rebocar com gesso, estuque liso, gesso corrido, gesso liso.
- **estuque_tradicional:** estuque de cal, estuque à moda antiga, escaiola, estuque lavado, estuque decorativo, estuque veneziano, estuque tradicional.
- **parede_gesso_cartonado_montagem:** pladur, gesso cartonado, gesso acartonado, drywall (BR), divisória, tabique, parede de pladur, forrar parede com pladur, trasdosado, parede leve, parede seca (BR).
- **teto_falso_gesso_cartonado_montagem:** teto falso, tecto falso, teto de pladur, forro de gesso (BR), rebaixamento do teto, rebaixar o teto, teto rebaixado, forro de drywall (BR).
- **sanca_gesso:** sanca, sanca de gesso, sanca aberta / fechada / invertida, moldura de gesso, roda-teto, cortineiro, cimalha, cornija, florão, sanca de luz indireta.
- **reparacao_fissuras:** tapar fissuras, tratar fissuras, tapar buracos, tapar rachas, rebocar as fendas, corrigir trincas (BR), selar fissuras, rede nas juntas.
- **lixagem_preparacao:** lixar, lixagem, preparar a parede, raspar tinta, tirar tinta velha, decapar, tirar papel de parede, lavar a parede, preparar o suporte.
- **pintor_dia / pintor_hora:** jornada, jorna, diária (BR), dia de trabalho, hora de pintor, empreitada à jorna.

## Pesquisas realizadas

Pesquisas web: «preço m2 pintura mão de obra Portugal 2026»; «tabela preços pintor 2026 pintura paredes teto €/m2 mão de obra»; «montagem pladur preço m2 mão de obra»; «preço pintar porta interior janelas caixilhos mão de obra Portugal euros»; «preço tratamento humidade fungos bolor parede antes de pintar €/m2 Portugal»; «preço envernizar porta madeira janelas Portugal mão de obra euros m2 envernizamento»; «preço estuque tradicional escaiola tetos mão de obra m2 Portugal gesseiro»; «nino.pt quanto custa um pintor preço m2 pintura»; «forumdacasa pintura m2 mão de obra orçamento pintor euros»; «mapa de quantidades pintura de paredes interiores m2 preço unitário caderno de encargos remodelação escola»; «olx.pt pintor pintura apartamento preço m2 mão de obra serviços»; «custojusto pintor pintura interiores €/m2 Algarve OR Porto OR Braga»; «preço reparação fissuras parede lixagem barramento massa mão de obra €/m2»; «preço pintar portão grades ferro muro mão de obra €/m2 pintura de muros»; «preço teto falso pladur mão de obra m2 Alentejo OR Algarve OR Porto OR Lisboa 2026 montagem tecto falso»; e 7 pesquisas `geradordeprecos.info` (pintura exterior, estuque/gesso projetado, divisória de placas, esmalte/verniz em madeira, esmalte sobre aço, sanca/escaiola, pintura sobre gesso/tecto, anti-humidade/barramento).

Páginas abertas com sucesso: Habitissimo (pintar-casa, pintura-de-exterior, pintura-de-portas, pintar-janelas, remocao-de-humidade-e-bolor, gesso-cartonado, estucar-paredes-e-tetos, estucadores, sancas-e-molduras-em-gesso, reparacao-de-fissuras, pintar-muro, pintura-de-portoes), Prummo, Fixo (blog), Fixando, Zaask (pintura de interiores, teto falso), Portal do Profissional (pintor), Homify (2 artigos), Pinturas Portugal, Santander (sem resultado útil, só através de resumos), POM Lda, Bluepeak (pintor e estucador), Cantinho do Emprego, Vintage Obras, obrasemcasalisboa, obrasemcasaporto, casaslsf, Quina (pladur e barramento), Rivocalc (parede e teto), Fixhome (pladur), Telhados Almeida, Renovalgarve, Juntos por Portugal, e 12 páginas CYPE (RIP025, RIP035, RFP010, RPG015, FBY100, RME020, RMB015, RLT005, RTC016, RNS010, RTP040, RYY015).

Não abriram: shinerepair.pt (erro de ligação, só resumo de pesquisa), Santander (só resumo), nino.pt (sem resultado), CustoJusto (sem resultado).

## Lacunas e cautelas

1. **Pintura de tetos:** só 2 pontos explícitos de mão de obra (POM) e o resto sem split. CYPE tem a variante horizontal, mas não consegui ler a decomposição.
2. **Barramento / massa corrida:** nenhum preço isolado de mão de obra para 2 demãos de massa; os 3–8 vêm de «preparação» genérica. Prioridade 1 para validar com pintores.
3. **Muros, grades de ferro, janelas, tratamento de humidade, sanca, lixagem:** poucos pontos e quase todos «com material» ou sem split. Valores desta tabela são ordens de grandeza.
4. **Pintura de porta e janela:** a inclusão de material quase nunca é indicada; preços por unidade variam com tamanho. Considerar na app preço por m² de superfície ou duas variantes (porta simples / porta lacada).
5. **Estuque tradicional (cal, escaiola):** só um ponto de mão de obra (CYPE, 33,5); o mercado cita 15–30 com material.
6. **Contratos públicos (base.gov / mapas de quantidades):** só encontrado um preço unitário (Vila do Conde, 3,80 €/m² tinta plástica, com material, sem preparação), via resumo de pesquisa. Os PDFs de câmaras (Vila do Conde, Amadora, Grândola) não foram abertos: vale a pena uma segunda passagem a extrair preços unitários de pintura, estuque e pladur.
7. **OLX e CustoJusto:** OLX visto só em resumos de pesquisa e um anúncio; CustoJusto sem resultados. Anúncios reais com preço fixo são raros («sob orçamento»).
8. **CYPE tem duas gerações de taxa horária** (16,85 vs 27,28 €/h); alguns valores derivados saem baixos (fachada RFP010 3,40; fissuras 5,36; humidade 19,98). Anotado nas linhas.
9. **IVA:** não confirmado em praticamente nenhuma fonte; reabilitação de habitação pode ter IVA 6%. Validar com contabilista.
10. **Regiões:** Centro, Alentejo e Ilhas sem dado próprio; fatores Lisboa/Porto vêm de guias que se copiam entre si (Prummo, Fixo), o que enfraquece a independência da fonte.
11. **Várias páginas de marketplace são redigidas de forma inconsistente** (por exemplo Habitissimo tem 5 €/m² de mão de obra e 17,5–20 €/m² médios na mesma página, e 150 €/m² para humidade). Usei só valores que a própria página descreve como mão de obra, e marquei as contradições.
