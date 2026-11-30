# Pedreiro / alvenaria / rebocos / demolições / mão de obra geral — varredura de preços (Portugal, 30/11/2026)

Só **mão de obra, sem IVA, sem material**. Pontos de dados em `pontos-pedreiro.csv` (188 linhas: 106 usadas no cálculo, 82 registadas mas não usadas, com o motivo na coluna `notas`).

## Como ler as propostas

- `mínimo` = percentil 20, `justo` = mediana, `premium` = percentil 80 dos pontos **usados** (mão de obra, sem IVA). Calculado sobre cada valor do CSV; nos intervalos publicados («15–35») os dois extremos entram como dois pontos.
- Foram **excluídos do cálculo**: valores com material incluído ou não especificado (a maior parte do Habitissimo, Portal do Profissional na parede/reboco e muros), preçários sem data e antigos (MPK Construções, Remoeste, Construir e Remodelar Lisboa, ~2014), posts de 2011 do Fórum da Casa, salários de anúncios e custos horários da CYPE quando comparados com preços cobrados.
- **Aviso sobre a CYPE:** as taxas horárias do Gerador de Preços são custos com encargos (oficial ~27 €/h, ajudante ~26,6 €/h na base atual; algumas páginas ainda têm a base antiga de 15–18 €/h). A «mão de obra derivada» soma as linhas de mão de obra da Decomposição (sem os 2 % de custos complementares). Mistura bases de datas diferentes.
- **Aviso sobre o Quantobra:** diz que os valores são «estimativas próprias por composição de custo, não observações de mercado». Conta como fonte, mas não como preço cobrado.
- **Aviso sobre a 2Work (PDF):** a tabela sai do PDF em colunas separadas. Atribuí os valores às categorias pela ordem de leitura (Servente 11,28; Pedreiro 1ª 13,13; Pedreiro 2ª 11,74). Não consegui confirmar visualmente; validar.
- Os preços «Obras em Casa Porto» e «Lisboa» pertencem ao mesmo grupo e contam como **uma** fonte.

## Resumo — proposta mínimo / justo / premium (€, sem IVA, só mão de obra)

| chave | serviço | un | mínimo | justo | premium | confiança | pontos usados |
|---|---|---|---:|---:|---:|---|---:|
| `reboco_interior` | Reboco interior | m² | 9,40 | 13,50 | 15 | média | 6 |
| `reboco_exterior` | Reboco exterior / fachada (sem andaimes) | m² | 12 | 13,50 | 15 | média | 6 |
| `chapisco` | Chapisco | m² | — | — | — | sem fonte | 0 |
| `parede_tijolo_11` | Levantar parede de tijolo de 11 cm | m² | 14 | 17,50 | 22,50 | média | 6 |
| `parede_tijolo_15` | Levantar parede de tijolo de 15 cm | m² | 17 | 21 | 27 | baixa (derivado) | 0 |
| `parede_bloco` | Parede de bloco | m² | 20 | 25 | 32 | baixa (derivado) | 1 |
| `demolicao_parede_tijolo` | Demolição de parede de tijolo (sem entulho) | m² | 15,50 | 20 | 32,50 | média | 7 |
| `picar_reboco` | Picar reboco | m² | 9 | 11 | 15 | média | 6 |
| `remocao_azulejo` | Remoção de azulejo / mosaico | m² | 11 | 13 | 15 (ver nota) | baixa | 3 |
| `remocao_pavimento_ceramico` | Remoção de pavimento cerâmico | m² | 10 | 14,50 | 15,50 | baixa | 4 |
| `abertura_rocos` | Abertura de roços (alvenaria) | m | 6,50 | 8,50 | 12 | baixa | 4 |
| `abertura_vao_parede` | Abertura de vão em parede **não** estrutural | un | 200 (a partir de) | sem fonte | sem fonte | baixa | 1 |
| `betonilha_regularizacao` | Betonilha / regularização de pavimento | m² | 9,50 (proxy) | sem fonte | sem fonte | baixa | 1 |
| `massame_betao` | Massame de betão (só mão de obra) | m² | — | — | — | sem fonte | 0 |
| `muro_vedacao` | Muro de vedação em blocos (só levantar, sem reboco) | m² | 14,50 | 15 | 16 | baixa | 4 |
| `carga_transporte_entulho_manual` | Carga e transporte manual de entulho | m³ | 21,50 | 29 | 36,50 | baixa | 3 |
| `limpeza_final_obra` | Limpeza final de obra | m² | 3,20 | 4,50 | 6,40 | média | 14 |
| `mao_obra_pedreiro_hora` | Pedreiro / oficial | hora | 12,50 | 15 | 28,50 | média | 13 |
| `mao_obra_oficial_dia` | Oficial / pedreiro | dia | 100 | 150 | 220 | média | 9 |
| `servente_hora` | Servente / ajudante | hora | 11,75 | 14,85 | 20 | média | 5 |
| `servente_dia` | Servente / serventia | dia | 93 | 107 | 135 | média | 4 |
| `remocao_betonilha` | Remoção de betonilha (extra) | m² | 16 | 17,50 | 19 | baixa | 2 |
| `deslocacao_pedreiro` | Taxa de deslocação (extra, valor fixo) | un | 31 | 40 | 43 | baixa | 3 |
| `afagamento_paredes_megafino` | Afagamento / regularização com Megafino (extra) | m² | — | — | — | sem fonte (material não separado) | 0 |

**Linha à parte, NÃO é mão de obra:**

| chave | serviço | un | mínimo | justo | premium | confiança |
|---|---|---|---:|---:|---:|---|
| `remocao_entulho_contentor` | Contentor de entulho (aluguer + transporte + tratamento, 6 m³) | vg | 170 | 190 | 220 | média |

Contagem (23 serviços de mão de obra + contentor): **alta 0 · média 11 · baixa 11 · sem fonte 3**. Nenhum chega a «alta»: ou há menos de 4 fontes independentes, ou a dispersão do justo passa de ±30 %.

## Detalhe por serviço

### Reboco interior — `reboco_interior` (m²) — média
- Pontos usados: Obras em Casa Porto 13 (sem material, sem IVA) e Lisboa 14; CYPE RPR011 mão de obra derivada 24,33 (3 profissionais a taxas CYPE, total CYPE 26,97 com argamassa); Bluepeak (estucador, 2026) 8–15 (só resumo de pesquisa); Fórum da Casa 9,40 (reboco de muro, 3000 € + IVA para ~320 m²).
- Não usados: Habitissimo 15–30 (média interior 22), Portal do Profissional «reparação de reboco» 15–35 e reboco projetado Habitissimo 15–40 (material não especificado); preçários antigos 8–12.
- Nota: o rascunho tinha justo 22; aquele número vem de guias que não separam material. Só com preços de mão de obra o justo desce para ~13,5. A CYPE (24,33) mostra o custo de uma equipa de 3 com encargos, é o teto do que se viu.

### Reboco exterior — `reboco_exterior` (m²) — média
- Mesmos pontos de empresas (a tabela não distingue interior/exterior), CYPE RPR010 derivado 27,55, Fórum da Casa 9,40 e «12 a 15 para equipa de 2 homens».
- Não inclui andaimes, que pesam muito acima de 2 pisos. A cauda alta (27,55) é a CYPE; o percentil 80 de 15 comprime o premium, considerar 20–25 se a app quiser um premium real para fachada.

### Chapisco — sem fonte
- Nenhuma página portuguesa tem preço próprio para chapisco; Habitissimo e Rivocalc dizem que vem no reboco tradicional (chapisco + emboço + esboço). Registar na app como «incluído no reboco» ou deixar sem preço.

### Levantar parede de tijolo de 11 cm — `parede_tijolo_11` (m²) — média
- Pontos usados: Obras em Casa Porto 14 e Lisboa 15 (sem material); Quantobra «tijolo 11 cm, só mão de obra» 11–22,5 (10/08/2026); Prummo (06/04/2026, só mão de obra) 20–45.
- Não usados: CYPE FFQ010 mão de obra 8,31 (tijolo de 7 cm, taxas antigas), Habitissimo 35 (350 € por 10 m², material não especificado), Habitissimo/Portal 20–45 sem separação, preçários antigos 7,50–12.
- Prummo é o único a puxar para cima (20–45) e inclui obras «mais exigentes» e Lisboa/Porto.

### Levantar parede de tijolo de 15 cm — `parede_tijolo_15` (m²) — baixa, DERIVADO
- Nenhuma fonte publica a mão de obra isolada do tijolo de 15. **Derivado:** Quantobra, com material, tem 15 cm = 22–50 contra 11 cm = 18–41,5 (razão ~1,2). Apliquei ×1,2 aos 14 / 17,5 / 22,5 do tijolo de 11. Validar com profissionais.

### Parede de bloco — `parede_bloco` (m²) — baixa, DERIVADO
- Quantobra só tem «bloco térmico» com material (26–59,5, razão ~1,19 sobre tijolo de 15). CYPE murete de bloco armado: mão de obra 17,22 (taxas antigas, proxy, inclui armaduras). Proposta: tijolo de 15 ×1,2 aproximado (20 / 25 / 32). Sem fonte direta de mão de obra.

### Demolição de parede de tijolo — `demolicao_parede_tijolo` (m²) — média
- Pontos usados: Quantobra 17,5–41 (mão de obra, sem entulho); Obras em Casa Porto 23 (exclui entulho); Prummo «demolições interiores» 15–35 (só mão de obra); Habitissimo «base de 20 €/m² se contratar pedreiro»; CYPE DPT020 tijolo furado duplo 9,11 (total, quase só mão de obra).
- Não usados: Habitissimo média 52,5 (25–80), Portal 25–60, 250 € por 10 m² (misto/entulho). Parede de gesso cartonado fica noutro ofício.

### Picar reboco — `picar_reboco` (m²) — média
- Pontos usados: Quantobra 9,75–23 (até ao suporte, com limpeza); Obras em Casa Porto 12 e Lisboa 15 (incluem remoção de entulho); CYPE picagem de emboço interior 7,91 e exterior 8,87.

### Remoção de azulejo — `remocao_azulejo` (m²) — baixa
- Pontos usados: Obras em Casa 13 (Porto e Lisboa, um grupo), Habitissimo ~11 (citado no rascunho, página não reaberta). Vintage Obras 21 (inclui transporte e deposição, tabela antiga) ficou de fora.
- O Quantobra diz que azulejo custa mais por m² do que picar reboco, mas sem valor. O premium acima (15) é o percentil 80 do picar reboco, usado como piso; **não há ponto direto**.

### Remoção de pavimento cerâmico — `remocao_pavimento_ceramico` (m²) — baixa
- CYPE DRS020 (reabilitação) 16,04 e 13,66 (obra nova); Homify (23/05/2026) 5–15 (casos complexos 20–25). Só 2 fontes. Exterior CYPE 8,31 e Vintage 18 ficaram de fora.

### Abertura de roços — `abertura_rocos` (€/m linear) — baixa
- CYPE: 5,44 (tijolo furado), 7,33 (térmico), 10,13 (maciço); Obras em Casa Porto 15,30/ml (também para canalização). Só 2 fontes. Em betão é mais caro (CYPE 5,64 com máquina elétrica; Habitissimo ~40 € por trabalho, unidade incerta).

### Abertura de vão em parede — `abertura_vao_parede` (un) — baixa
- **Não estrutural:** só «a partir de 200 €» (Obras em Casa Porto; portões a partir de 400). CYPE DFF031 dá 19,42 €/m² só de demolição (vão 0,8×2 m ≈ 31 €), sem lintel nem remates.
- **Estrutural:** Quantobra 416–1010 € por vão (escoramento, corte, lintel, remates; fornecimento + aplicação, sem projeto de engenheiro); parede de pedra no Habitissimo 800–1500 € + IVA. Não é mão de obra pura e exige projeto de estabilidade. Na app: orçamentar caso a caso, avisar que não inclui projeto.

### Betonilha / regularização — `betonilha_regularizacao` (m²) — baixa
- Único ponto de mão de obra: CYPE QUG100 9,50 (proxy, cobertura inclinada). Obras em Casa 22,50 (extração diz material incluído no Porto, não especificado em Lisboa), Habitissimo média 15 (autonivelante 10–20), Vintage 35, MPK 11 antigo, CYPE RSB010 11,37 com material. **A mão de obra de mercado está por separar.** Intervalo de referência para validar: 9,50–22,50.

### Massame de betão — `massame_betao` (m²) — sem fonte
- Só CYPE (mão de obra derivada ~1,4 €/m² com taxas antigas, material 9,72 no total de 13,37). Sem preço de mercado de mão de obra.

### Muro de vedação em blocos (só levantar) — `muro_vedacao` (m²) — baixa
- Fórum da Casa ~15 €/m² só mão de obra (muro com pilares, lintel, reboco armado e pintado; orçamento de ~2000 €); CYPE murete de bloco 17,22 (taxas antigas); Obras em Casa 14 e 15 (levantar parede, proxy). Preços de 30–80 €/m² (Habitissimo, Idealista 08/2026, Fixhome) incluem material e fundação e ficaram de fora. Reboco do muro é linha à parte (~9–15 €/m²).

### Contentor de entulho — `remocao_entulho_contentor` (vg, **não é mão de obra**) — média
- recolhaentulho.pt desde 150 € (6 m³, limpo), 200 € (sujo/misto); Dividir&Separar 180 € sem IVA (190,80 com 6 %); Habitissimo «deposição de entulho» 250 € média. Mesma empresa recolhaentulho.pt dá 250 € (limpo) / 300 € (misto) **por carga de camião ~2,5 m³ com mão de obra** (Porto 220/245): é outro serviço. Valores de recolhaentulho.pt e Dividir&Separar vêm do rascunho e não foram reabertos.

### Carga e transporte manual de entulho — `carga_transporte_entulho_manual` (m³) — baixa
- Só CYPE, todos proxies de outros trabalhos (escavação arqueológica 16,92 e 28,86; remoção de enchimento de abóbada 41,92). O serviço completo com transporte e deposição (~100–120 €/m³ em recolhaentulho.pt) não é mão de obra.

### Limpeza final de obra — `limpeza_final_obra` (m²) — média
- 14 pontos de 7 fontes: LipClean (14/05/2026) 2,5–5; Fixhome 4–6; Prummo 5–12; Superlimpa Lisboa 3–6; Hiperlimpa 4–9; Quantobra 2–7 (sem IVA); Habitissimo 3,33–4. Quase todos não dizem se levam IVA. Por hora: 17,99–35 €/h (não usado). Lisboa, Superlimpa: 3–6.

### Pedreiro / oficial por hora — `mao_obra_pedreiro_hora` (h) — média, **duas realidades**
- Dispersão grande porque se misturam preços de naturezas diferentes. Faixas observadas:
  - Trabalho temporário (2Work, Lisboa, sem IVA): pedreiro 1ª 13,13 e 2ª 11,74.
  - Plataformas de consumo: Habitissimo 7–15; Fixando mediana 15 (11–19) em Lisboa/Setúbal, 12–13,75 em 2026; Zaask 18,4 (Porto) e 31,4 (Lisboa, médias de orçamentos de perfis).
  - Tabelas de empresas de remodelação: Obras em Casa 25,50 (Porto) e 30,50 (Lisboa); Prummo 150–280 €/dia ≈ 18,75–35 €/h.
- Não usados: custo horário CYPE 27,28 (com encargos), Fórum 2011 (10), MPK 17 (antigo), pergunta Habitissimo 10–20, AICCOPN pedreiro 1ª ~12,6–15,8 (mapeamento incerto).
- Sugestão para a app: o profissional por conta própria escolhe 12,50–15; a empresa com estrutura 25–30.

### Oficial / pedreiro por dia — `mao_obra_oficial_dia` (dia) — média
- Habitissimo ~80; Portal do Profissional 120–180; Prummo 150–280 (avulsos; 150–400 obras exigentes); 2Work derivado 94–105; Obras em Casa derivado 204 (Porto) e 244 (Lisboa). Não usados: Fórum 2011 (100), estucador independente 80–150 (Bluepeak), anúncio de emprego 60, CYPE 218. O fosso 80 ↔ 150+ separa trabalhador de subempreiteiro.

### Servente / serventia — `servente_hora`, `servente_dia` — média
- 2Work (temporário, sem IVA, Lisboa 2026): **11,28 €/h ≈ 90 €/dia**, ×1,20 a partir da 10ª hora, ×1,50 ao fim de semana e feriados.
- AICCOPN (13/06/2025, CCT): servente/aprendiz 883 €/mês → 5,09 €/h sem encargos, **11,88 com encargos**, 14,26 / **14,85** / 15,45 com administração e lucro de 20 / 25 / 30 % ≈ 95–119 €/dia.
- Obras em Casa: ajudante 20 €/h (Porto e Lisboa) = 160 €/dia.
- Não usados (não são preços cobrados): anúncios de emprego 920–1200 €/mês, 60 €/dia em Lisboa; salário médio Indeed 1178 €/mês; Fórum 2011 (6 €/h, 37,5 €/dia); MPK ajudante 10 €/h (antigo); CYPE ajudante 26,63 €/h.
- Nota: não encontrei nenhum anúncio de subempreiteiro a oferecer «servente à diária» com preço de venda. Os 90–135 €/dia vêm de tabela de trabalho temporário e do custo da empresa com margem.

### Extras encontrados
- **Remoção de betonilha:** Obras em Casa 15 (Porto) e 20 (Lisboa) — baixa.
- **Deslocação:** 40 € (Porto), 45 € (Lisboa), 25 € (Fixando, mediana, intervalo 25–535). Cobrada em obras até 3 dias ou se o cliente reduz o âmbito em 20 %.
- **Afagamento / Megafino:** 18–19 € (Obras em Casa, material não especificado), 9,50 antigo. Sem proposta.

## Fatores regionais (o que as fontes mostram)

- **Quantobra (10/08/2026):** Lisboa e Algarve **+10–15 %**, interior **−10–15 %**.
- **Prummo (06/04/2026):** Lisboa e Porto **+20–35 %** sobre o resto do país.
- **Rascunho (Habitissimo):** mão de obra Lisboa/Porto +10–20 %.
- **Obras em Casa, Lisboa vs Porto:** reboco 14 vs 13 (+8 %), tijolo 15 vs 14 (+7 %), picar 15 vs 12 (+25 %), remoção de betonilha 20 vs 15 (+33 %), oficial/hora 30,50 vs 25,50 (+20 %), deslocação 45 vs 40.
- **Habitissimo por cidade:** reboco Lisboa/Porto 18–50, Braga 18–42, Aveiro/Viseu 15–40, Évora 14–35 €/m². Demolição de parede Lisboa/Porto 35–80, restantes 25–30 mínimo. Parede de tijolo Lisboa/Porto 45–70, Faro/Viseu 35–70.
- **Zaask:** hora Lisboa 31,4 vs Porto 18,4 (médias de orçamentos, enviesadas).
- **Fator sugerido para a app:** Lisboa +10 a +15 %, Porto +5 a +10 %, Algarve +10 %, interior/Alentejo −10 %. Cada fator só tem 1–2 fontes independentes; Ilhas sem dados.

## Sinónimos para voz (como o profissional diz ao telemóvel)

| chave | variantes |
|---|---|
| reboco_interior / exterior | reboco, rebocar, emboço (BR), massa grossa, reboco areado, areado, salpico (exterior), reboco à colher, reboco de fachada, reboco por dentro/fora |
| chapisco | chapisco (BR e PT), salpico, crespido, picado de aderência, aderência |
| parede_tijolo_11 / 15 | levantar parede, fazer parede, erguer parede, assentar tijolo, alvenaria de tijolo, tabique, tijolo de 11, tijolo de 15, tijolo furado, tijolo de 30×20×11 |
| parede_bloco | bloco, parede de bloco, tijolo de cimento, bloco de betão, bloco térmico, bloco de cimento (BR) |
| demolicao_parede_tijolo | deitar abaixo a parede, derrubar parede, demolir parede, rebentar parede, tirar a parede, picar parede (BR: quebrar parede) |
| picar_reboco | picar, picagem, picar paredes, tirar o reboco, rasgar reboco, raspar parede |
| remocao_azulejo | picar azulejo, tirar azulejo, remover azulejo, tirar o mosaico, descascar a casa de banho |
| remocao_pavimento_ceramico | levantar o chão, tirar o piso, tirar a lajeta, remover ladrilho, picar o chão, levantar mosaico |
| abertura_rocos | roço, abrir roço, rasgar parede, rasgos para tubagem, regos (norte), canal para a canalização |
| abertura_vao_parede | abrir vão, abrir porta, abrir janela, abrir passagem, rasgar vão, abrir parede, vão para a porta, verga |
| betonilha_regularizacao | betonilha, regularizar o chão, massame de cimento, camada de regularização, contrapiso (BR), nivelar o chão, massa de nivelamento |
| massame_betao | massame, lajeta de betão, laje de chão, piso de betão, base de betão |
| muro_vedacao | muro, muro de vedação, muro de bloco, vedação em alvenaria, murete, muro de cerca |
| remocao_entulho_contentor | entulho, contentor, caçamba (BR), tirar o lixo da obra, RCD, resíduos de obra, contentor de obra |
| carga_transporte_entulho_manual | carregar entulho, tirar entulho à mão, levar o entulho ao contentor, bota-fora (BR), limpar a obra de entulho |
| limpeza_final_obra | limpeza de obra, limpeza final, limpeza pós-obra, limpar a obra, faxina pós-obra (BR) |
| mao_obra_pedreiro_hora / dia | pedreiro, trolha, oficial, oficial de 1ª, pedreiro de 1ª, mestre de obras (BR), hora de pedreiro, jorna, diária (BR), dia de trabalho, dia de pedreiro |
| servente_hora / dia | servente, serventia, ajudante, ajudante de pedreiro, auxiliar, peão, auxiliar de pedreiro, servente de pedreiro (PT e BR), pé de obra |

## Pesquisas realizadas

Web: «preço servente diária pedreiro Portugal 2026», «preço m2 reboco mão de obra Portugal 2026», «tabela de preços pedreiro 2026 Portugal hora dia trolha», «geradordeprecos demolição parede alvenaria», «preço picar reboco azulejo m2 / remoção pavimento cerâmico», «preço abertura de roços metro linear», «CYPE fachada tijolo furado 11 cm alvenaria divisória», «CYPE betonilha regularização pavimento», «preço muro de vedação bloco mão de obra», «habitissimo abertura de vão porta parede estrutural», «olx servente diária pedreiro», «forumdacasa custo pedreiro dia reboco», «habitissimo demolição de paredes», «habitissimo betonilha», «vintageobras reboco chapisco betonilha», «zaask pedreiro», «starofservice pedreiro reboco», «preçário empreiteiro mão de obra reboco tijolo sem materiais», «servente €/hora trabalho temporário», «base.gov mapa de quantidades servente», «custojusto pedreiro reboco», «carga e transporte manual de entulho», «limpeza final de obra preço m2», «idealista news quanto custa pedreiro», «chapisco preço m2 Portugal» (2×), «pedreiro Algarve/Alentejo/Norte», «remoção de pavimento cerâmico», «abertura de vão preço», «massame betão mão de obra», «levantar muro blocos mão de obra», «servente de pedreiro diária subempreiteiro», «preço hora pedreiro subempreiteiro», «CYPE Base de argamassa de cimento».

Páginas abertas: Obras em Casa Porto e Lisboa; MPK; Quantobra (alvenaria, demolições, índice); CYPE (roços, demolição de pavimento cerâmico, DPT020, RPR010, RPR011, FFQ010, murete de blocos, picagem de emboço, DFF031); Fixando; Portal do Profissional; Prummo; Zaask; Nino; Fórum da Casa (custo de pedreiro); Habitissimo (muros, tijolo, demolição de parede, nivelar pavimento, reboco projetado); LipClean; Homify; PDF 2Work 2026 e PDF AICCOPN 2025 (extraídos com `pdftotext` localmente).

Resultados em reais (Brasil) foram ignorados.

## Lacunas

1. **Sem preço publicado:** chapisco; massame (mão de obra); betonilha de pavimento de mão de obra pura; abertura de vão não estrutural (só «a partir de 200 €»); parede de bloco e tijolo de 15 só derivados.
2. **Anúncios reais (OLX / CustoJusto):** o motor de pesquisa só devolveu ofertas de emprego (salários mensais, 60 €/dia). Não encontrei anúncios de serviço «servente à diária» com preço, nem páginas do CustoJusto, nem contratos públicos (base.gov) com «servente» ao preço unitário: a pesquisa só trouxe tabelas brasileiras. Falta uma recolha manual no browser (OLX serviços, Facebook).
3. **Fontes que só vi em resumo de pesquisa, não abertas:** Bluepeak (reboco 8–15), posts do Fórum da Casa sobre muros, Zaask por hora, Rivocalc, Fixhome, Prummo e Superlimpa (limpeza), recolhaentulho.pt (carga), Habitissimo perguntas (pedra, hora). Vintage Obras e Dividir&Separar, recolhaentulho.pt e clyon vêm do rascunho e não foram reabertos.
4. **Datas:** Obras em Casa, MPK, Remoeste e Fórum não têm data. Taxas CYPE mistas (antigas 15–18 €/h e atuais 25,80–27,28 €/h na mesma ferramenta).
5. **IVA:** quase nenhum guia (Habitissimo, Prummo, Portal, Fixando, limpeza) diz se inclui IVA. Só Obras em Casa Porto (acresce 23 %), 2Work (acresce IVA), Quantobra e AICCOPN são explícitos. Nada foi dividido por 1,23.
6. **Região:** não há dados separados para Algarve, Alentejo, Centro e Ilhas além dos fatores genéricos do Quantobra.
7. **2Work:** mapeamento valor-categoria por ordem, a confirmar no PDF; o mesmo para a linha de servente da AICCOPN (883 €/mês).
