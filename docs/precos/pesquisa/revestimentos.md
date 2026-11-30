# Revestimentos, pavimentos, impermeabilização, isolamento e coberturas — mão de obra (Portugal, 30/11/2026)

Ofício: ladrilhador / pavimentos / impermeabilização / isolamento / coberturas.
Método: `METODO.md`. Todos os valores são **só mão de obra, sem IVA**, em euros. Pontos brutos em `pontos-revestimentos.csv` (195 linhas; a coluna `notas` indica as linhas «nao usado» e as derivadas).

Regras que apliquei: percentis (20 / 50 / 80) só sobre os pontos válidos de mão de obra; totais com material ficam registados mas não entram; onde só a CYPE separa a mão de obra, ela é marcada como derivada (soma de oficial + ajudante, sem os 2% de custos complementares); intervalos de uma fonte entram como dois pontos (mínimo e máximo), por isso a mediana pode ficar influenciada por pontos médios de intervalos largos.

## Resumo (mínimo / justo / premium, € sem IVA, só mão de obra)

| chave | serviço | un | mínimo | justo | premium | confiança | nº fontes independentes |
|---|---|---|---:|---:|---:|---|---:|
| `ceramico_pavimento` | Assentamento de cerâmico em pavimento | m² | 10 | 14 | 17 | alta | 7 |
| `ceramico_grande_formato` | Assentamento de grande formato (60x120 e maiores) | m² | 13 | 17 | 20 | baixa | 3 |
| `azulejo_parede` | Azulejo em parede | m² | 10 | 13 | 15 | alta | 5 |
| `mosaico_hidraulico` | Mosaico hidráulico | m² | — | — | — | baixa (sem fonte de mão de obra) | 0 |
| `rejuntamento` | Rejuntamento (só juntas) | m² | — | — | — | baixa (sem fonte) | 0 |
| `ladrilhador_hora` | Ladrilhador à hora | hora | 10 | 14 | 16 | média | 3 |
| `flutuante_colocacao` | Pavimento flutuante, colocação | m² | 6 | 8 | 11 | média | 3 |
| `vinilico_colocacao` | Pavimento vinílico (click), colocação | m² | 8 | 10 | 16 | baixa | 3 |
| `rodape_colocacao` | Rodapé, colocação | m | 5 | 8 | 12 | média | 6 |
| `soalho_afagar_envernizar` | Afagamento e envernizamento de soalho | m² | 16 | 20 | 28 | média | 7 |
| `microcimento` | Microcimento, aplicação | m² | 44 | 46 | 54 | baixa (todos derivados da CYPE) | 1 |
| `impermeabilizacao_terraco` | Impermeabilização de terraço/varanda, aplicação | m² | 6,50 | 9 | 12 | média | 4 |
| `impermeabilizacao_casa_banho` | Impermeabilização de casa de banho | m² | 7,50 | 17,50 | 27,50 | baixa (derivado) | 1 |
| `etics_capoto_aplicacao` | ETICS / capoto, só aplicação | m² | 15 | 25 | 32 | média | 4 |
| `isolamento_cobertura` | Isolamento de cobertura / sótão, aplicação | m² | 3 | 15 | 25 | baixa | 2 |
| `telhado_substituicao_telhas` | Telhado: substituição de telha (mão de obra) | m² | 27 | 30 | 45 | média | 3 |
| `telhado_reparacao_pontual` | Telhado: reparação pontual (10 a 20 telhas) | vg | 120 | 150 | 380 | média | 5 |
| `telhado_revisao_geral` | Telhado: revisão geral / reparação com impermeabilização | m² | 18 | 22 | 27 | baixa | 3 |
| `telhado_limpeza` | Telhado: limpeza | m² | 4 | 7,50 | 10 | média | 6 |
| `caleira_instalacao` | Caleiras: instalação/substituição (só mão de obra) | m | — | 20 (1 só fonte) | — | baixa | 1 |
| `caleira_limpeza` | Caleiras: limpeza por metro | m | 4,75 | 6 | 7 | alta | 4 |
| `caleira_limpeza_vg` | Caleiras: limpeza de moradia (preço por visita) | vg | 165 | 200 | 290 | média | 3 |

Contagem de confiança nas 22 linhas: **3 alta, 10 média, 9 baixa**. Das baixas, 2 estão em branco (mosaico hidráulico e rejuntamento).
Nenhum serviço tem mais de 7 fontes independentes. Em vários serviços (microcimento, impermeabilização, isolamento, ETICS) só a CYPE separa a mão de obra; as outras fontes são totais com material.

## Detalhe por serviço

### `ceramico_pavimento` — alta
- Pontos válidos (16): 8, 8, 10 (Habitissimo), 12,37 / 14,11 / 17,10 / 16,74 (CYPE RSG010/130/120/220), 13, 15, 15, 16, 15, 17 (Fórum da Casa 2023–2024), 10 e 12 (anúncios OLX Porto e Satão), 15 (Casas LSF). Percentis: p20 10, mediana 14,5, p80 16.
- Premium 17: CYPE esmaltado (17,10) e o fórum a 17 (já inclui impermeabilização e lâmina). Fixando mostra 30 €/m² com 30–43 em Setúbal, mas não separa material; não usado. Preço M2 (20–40) é de fonte antiga e inclui preparação; não usado.
- Contraste com o rascunho (8 / 12 / 17): o mínimo sobe porque Habitissimo, que dominava o mínimo, é a única fonte a 8.
- Pedra e granito: Obras em Casa Porto 25,50 €/m² (granito 10 mm), fora do âmbito.
- Totais com material (não usados): Habitissimo 50, Vintage Obras 62.

### `ceramico_grande_formato` — baixa
- Só um ponto direto de mão de obra: 20 €/m² (fórum, 60x120 para uma WC, orçamento de empresa, 2024). Obras em Casa Porto diz 12,50 (sem sobretaxa face ao formato normal) e CYPE RSG130 dá 14,11 para gres técnico 200x200 (proxy, não é grande formato).
- Proposta derivada: 17 = ponto médio entre o justo do formato normal (14) e o ponto do fórum (20); mínimo 13 ≈ Obras em Casa Porto/CYPE; premium 20 = fórum. Outlier de 100 €/m² (fórum, «independentemente do tamanho») foi excluído.
- Totais com material (Vintage): 108 (pavimento) e 113 (parede); não usados.

### `azulejo_parede` — alta
- Pontos: 10, 13 (Habitissimo), 14,03 / 10,12 (CYPE RAG011/RAG014), 12,50 (Obras em Casa Porto, parede preparada, mínimo 30 m²), 15 (Casas LSF), 13 (fórum). p20 10,6, mediana 13, p80 13,8. Valor de 2011 (18 + IVA) excluído por idade.
- Formatos pequenos, diagonal, espinha e mosaico de pastilha sobem o trabalho; as fontes indicam isso sem número fiável.

### `mosaico_hidraulico` — sem proposta
- Zaask: 100–250 €/m² instalado (média 150), com mosaico a 90–165 €/m². Habitissimo «mosaico» 45–70 €/m² total com material. Nenhuma fonte separa a mão de obra. O único valor só de mão de obra encontrado é um fórum de 2016 sobre mosaico de rua (8–12 €/m²), antigo e de outro material (não usado).
- Decisão de produto a tomar: enquanto não houver fonte, tratar como `ceramico_pavimento` com o premium (17), com aviso «validar». Isto não vem de nenhum dado e não está no CSV.

### `rejuntamento` — sem proposta
- Só aparece incluído no preço do assentamento («enchimento de juntas e colocação de rodapé» incluídos, fórum 2011). Sobretaxa de juntas largas +0,50 a 1,00 €/m² (fórum 2011). Sem preço autónomo. Recomendo não ter linha separada na app.

### `ladrilhador_hora` — média
- Habitissimo 8–10 €/h; Fixando mediana 15 €/h (12–19; Lisboa 12–15, Porto 16–20); CYPE 22,68 €/h (custo horário com encargos, não usado no cálculo). Proposta com p20 9,6 / mediana 13,5 / p80 15,6.
- Forte divergência entre «por m²» e «por hora»; usar o preço por m² como padrão.

### `flutuante_colocacao` — média
- Pontos: 8 (Habitissimo mão de obra), 4,89 (CYPE RSL010, produtividade ideal), 11 (Obras em Casa Porto). Habitissimo também dá 10 («aplicação») e 8,6 (600 € por 70 m²), do rascunho; contam como a mesma fonte.
- Totais com material: CYPE 17,01, Vintage 45, Habitissimo 25–60. Rodapés e remoção do pavimento antigo (Vintage 12–15 €/m²) à parte.

### `vinilico_colocacao` — baixa
- Habitissimo 6 €/m² de mão de obra (média). Guias de pesquisa (quina.pt, etre-architect.com, fixhomeservicios.com, homify.pt, obrapro.pro, não consegui atribuir cada intervalo a um site): click 8–15, 10–18, até 25 (com Lisboa/Porto +25%), colado 18–28, rolo 12–20; obrapro 18–35 (SPC espesso, inclui preparação). Mediana 10.
- Zaask total 57,50 €/m² e CYPE RSS047 42,14 (total) não usados.

### `rodape_colocacao` — média
- Pontos: Idealista/news (out. 2026) 5–15, média 10; Quina 5–15; Zaask 10; Obras em Casa Porto 6,75; Casas LSF 10; CYPE 2,76–3,30 (produtividade ideal). Percentis p20 4,3, mediana 10, p80 10.
- Justo 8 é um compromisso entre a mediana (10, formada em boa parte por pontos médios de intervalos) e a tabela concreta mais baixa (6,75). Habitissimo 20 €/m (10–30) é incoerente na própria página e não entra. Material excluído (Vintage 16 MDF, 23 cerâmico, 50 madeira).

### `soalho_afagar_envernizar` — média
- Pontos: Parquet Lisboa 2026 (empresa, sem IVA) 20 só afagar e 28 afagar + verniz (+33 com óleo natural); Cume 28–36 (standard, Grande Lisboa); Zaask 15 (13–30); 123Afagamentos 15 (12–30); Enceradora Carvalho 17,50 («desde», ≥ 100 m²); Fixo.pt 10–25; CYPE RSY050 17,18 (total). Fóruns antigos 14, 20–26 + IVA, 30 (Lisboa) e 55,7 (verniz aquoso 2K) não entram.
- O verniz é uma pequena parcela (2–8 €/m²), por isso os preços são quase só mão de obra. Percentis p20 16, mediana 18,75, p80 28.
- Há diferença clara entre as fontes «gerais» (mediana ~15, mais antigas) e Lisboa 2026 (28–36). Ver fatores regionais.
- Escadas: 30–32 € por degrau (Parquet Lisboa). Rodapés danificados 8–15 €/m (MDF lacado), à parte.

### `microcimento` — baixa
- Só a CYPE RBR005 separa a mão de obra: 0,786 h de oficial a 20,78 + 1,404 h de operário a 19,65 = 43,92 €/m² (total 63,84; material e vedante 18,67). Os outros dois pontos são derivados: Habitissimo 65 − 18,67 = 46,33 (média geral) e 72,50 − 18,67 = 53,83 (pavimento). Os três vêm de uma única referência de material; não são independentes.
- Totais de mercado, com material e selagem: Idealista/news jul. 2026 45–120; microcimento.pt paredes 60–100, pavimentos 70–120, WC 90–140, Lisboa 90–150; Vintage 109 (pavimento); Ferreira Obras avisa que 40–60 é suspeito. Isto indica que a mão de obra praticada por empresas especializadas está acima do valor derivado.
- Sugestão: nesta linha o premium deve ser tratado como «mínimo de empresa especializada», a validar com 2 orçamentos.

### `impermeabilizacao_terraco` — média
- Pontos: CYPE NLG070 6,48 (membrana líquida de reparação); CYPE QAW060 10,32 (lâmina asfáltica, do rascunho); Habitissimo mão de obra de tela asfáltica 4–12 (rascunho) e «terraços ou coberturas ≈ 25 €/m²» (possível confusão com total; entra como ponto alto); derivado Obras em Casa Porto 14,50 (manta com material, sem IVA) − 6,75 (material da tela, valor de fórum) = 7,75. Percentis p20 6,5, mediana 9, p80 12.
- Totais com material (não usados): Habitissimo 52,50 (terraço), Prummo tela 25–45 e líquida 30–55, Zaask 20 (13–30), fórum 12–15 (duas telas), CYPE NLG070 total 34,03. Diferença grande entre «só a tela» e sistema completo; para membrana líquida com preparação a mão de obra praticada será mais alta do que o valor derivado.
- Varanda pequena: Habitissimo cita 2 dias, 160 € de mão de obra, material à parte.

### `impermeabilizacao_casa_banho` — baixa
- Nenhuma fonte separa mão de obra. Derivado de Prummo (15–35 €/m² total «antes do revestimento») menos ~7,50 €/m² de material (proxy do consumo da tinta acrílica da Sika, 0,7–1 L/m²; fraco): 7,50 e 27,50. Os totais do mercado estão em 15–35 (Prummo, RenovAlgarve 15–30 no Algarve com +15–20% no litoral, POM 10–35, Ferreira Obras 20–50) e por casa de banho 200–500 € (Prummo, Habitissimo 250 para 6 m², Ferreira Obras).
- Muitos ladrilhadores incluem a impermeabilização no preço do m² de assentamento (fórum: 17 €/m² com WC e varandas). Sugiro a app oferecer este serviço só como acréscimo.

### `etics_capoto_aplicacao` — média
- Mão de obra isolada: Liztherm 25 €/m² (abril 2026, sem IVA; material 15,50, total 56–62); fórum 12,50 (2021), 15 (2024, opinião), 30 (2024, teto com andaimes à parte); CYPE ZFF002 41,33 (do rascunho). Habitissimo 8 foi excluído (a mesma página dá 8 €/h; unidade incoerente). Percentis p20 14,5, mediana 25, p80 32.
- Totais com material (não usados): Habitissimo 50, Zaask 50 (2020/21), Homify 40–80, Betac 40–80, Cume 55–75 (com IVA, Lisboa), Energyease 70–100 (com IVA), fórum 51,50 (2022), Algarve 55–60 subempreiteiro e 65–105 empresas de engenharia (+ IVA, 2024).
- Andaimes não estão na mão de obra (fórum: acrescem 10–20% ou mais).

### `isolamento_cobertura` — baixa
- Só dois tipos de ponto: CYPE NAQ030 2,82 €/m² (rolo de lã mineral sobre laje não habitável, produtividade ideal) e Fixlore 15–25 €/m² («instalação profissional acrescenta»; sótão com lã de rocha 200 mm, barreira de vapor e piso transitável). Proposta usa 3 (CYPE), 15 e 25 (Fixlore, pontos baixo e alto do intervalo).
- Totais: Habitissimo 25–50, Energyease 25–35 (com IVA), Cume 12–60 (com IVA), Grupo BDP 10–30; não usados. O âmbito varia muito (rolo simples, insuflação, sótão transitável).

### `telhado_substituicao_telhas` — média
- Pontos: Prummo 30–60 (telha cerâmica, substituição total; 30–80 em geral); Grupo BDP 15–40 («só instalação»); Casas LSF 30 («Telhas»). CYPE QTT020 fica de fora (montador e ajudante somam 67,26 €/m² mas na cobertura completa com painel e regularização).
- Totais (não usados): Fixando 70–150, Blue Peak 110–160 com IVA, Zaask 100 (50–250; página com mais de 4 anos), Casas LSF 150–190. Materiais 20–45 €/m² (Prummo). Remoção e deposição das telhas antigas pesa 15–20% do total (Blue Peak).

### `telhado_reparacao_pontual` — média
- Pontos: Habitissimo mão de obra de 1 a poucas telhas ≈ 50; Habitissimo 130 (Porto) e 150 (Lisboa) para 15 m²; BDP 150–300; Prummo 300–700 (10–20 telhas); Fixando 100–500. Percentis p20 118, mediana 150, p80 380.
- O mínimo diz respeito a uma intervenção de poucas telhas; 10–20 telhas partidas ficam em 300–700 (Prummo), quase todo mão de obra (telha 0,25–0,60 €). Remate de chaminé 80 € e reparação de caleira/tubo de queda 55 € (Habitissimo) à parte.
- CYPE QTY010: 10,88 €/m² de mão de obra por m² de telhado reparado (10 telhas por m²). Não é comparável com a faixa por vg.

### `telhado_revisao_geral` — baixa
- Derivados: BDP «limpeza, revisão geral e impermeabilização» 1.500–3.000 € por 100 m² = 15–30 €/m²; Habitissimo 2.400 € por 120 m² com tinta impermeabilizante = 20 €/m²; Quina «reparação simples desde 25 €/m²» (impermeabilização total 40–70). Inclui algum material.

### `telhado_limpeza` — média
- Pontos: Zaask 4 (3–6) e 10 (telhado de telha); BDP 5–10; POM «desde 4» e 8–12 em Lisboa; Vital Telha «desde 3,90» (≥ 100 m²; 7,8 com hidrofugação); empresas do Porto 10–20 com hidrojacto. Percentis p20 4, mediana 7,5, p80 10.
- Resíduos e contentor à parte (Zaask: 25 € / 1,5 m³; 115–120 € / 4–5 m³). Andaimes ou acesso difícil acrescem.

### `caleira_instalacao` — baixa (só mão de obra)
- Único valor de mão de obra: Habitissimo, FAQ, «cerca de 20 € por m» (escrito «m²», unidade ambígua), a pagina dá média de 55 €/m total (30–80).
- Totais instalados com material: Prummo 15–35 €/m; BDP 20–35 (PVC ou zinco); Serralharia24 (Norte) alumínio lacado desde 15 €/m e desde 18 para substituir; CYPE caleira de PVC 12,98 €/m; fórum zinco 24 + IVA (antigo). A app deve tratar isto como «caleira instalada» e não como mão de obra.

### `caleira_limpeza` — alta (por metro), média (por visita)
- Por metro: CYPE QTK010 7,21 (mão de obra pura com carga de entulho; versão anterior 4,86), Fixhome 6 (Viana, Braga) e 7 (Porto), fórum 2021 3,75–5. p20 4,75, mediana 6, p80 7.
- Por visita (moradia): Habitissimo 140 (80–200), 350 (moradia de 150 m²), 550 (prédio de 4 pisos); Fixando mediana 200 (75–563; T3 2026). Lisboa 114–523, Setúbal 145, Porto 40.

## Fatores regionais (o que as fontes mostram)

| zona | fator proposto | evidência |
|---|---|---|
| Lisboa / Grande Lisboa | ×1,15 (1,10 a 1,25) | Habitissimo telhas: Lisboa 150 vs Porto 130 (+15%); Grupo BDP: Lisboa e Margem Sul +10–15% de mão de obra no telhado; Habitissimo rodapé Lisboa 12–32 vs Braga/Coimbra 8–25; guia de vinílico: Lisboa/Porto +25%; soalho: Lisboa 2026 20 só afagar, 28 com verniz, 28–36 Cume, contra 12–20 nas fontes gerais |
| Porto | ×1,10 | Fixando ladrilhador: Porto 16–20 €/h vs Lisboa 12–15; Fixhome limpeza de caleiras: Porto 7 vs Viana/Braga 6 (+17%); Habitissimo microcimento Lisboa/Porto 50–75 vs Coimbra/Braga 40–70 |
| Algarve (litoral: Portimão, Lagos, Albufeira) | ×1,15 a 1,20 | RenovAlgarve (abril 2026): «+15–20%» por logística; Fórum da Casa: capoto no Algarve 55–60 subempreiteiro, 65–105 empresas |
| Centro, Norte interior, Braga, Coimbra | ×0,85 a 0,95 | Habitissimo rodapé (Braga/Coimbra 8–25 contra 12–32 em Lisboa); microcimento e impermeabilização com limites inferiores mais baixos |
| Alentejo, Ilhas | sem dados | nenhuma fonte; usar 1,0 e validar |

Estes fatores são indicativos: as páginas dão intervalos, não preços ajustados, e as amostras são pequenas.

## Sinónimos para voz (como o profissional diz ao telemóvel)

- `ceramico_pavimento`: assentar ladrilho, ladrilhar o chão, meter o piso, assentamento de cerâmica, pôr mosaico no chão, colocar cerâmico, porcelanato (BR), assentar piso, assentar revestimento de piso.
- `ceramico_grande_formato`: porcelanato grande, placa grande, 60 por 120, 120 por 60, lajota grande (BR), grés porcelânico grande.
- `azulejo_parede`: azulejar, assentar azulejo, pôr azulejo na parede, revestimento de parede, tijoleira de parede.
- `mosaico_hidraulico`: mosaico hidráulico, ladrilho hidráulico, mosaico antigo, ladrilho de cimento.
- `rejuntamento`: betumar, fechar juntas, rejunte (BR), betume das juntas, enchimento de juntas.
- `flutuante_colocacao`: soalho flutuante, laminado, piso laminado, colocar flutuante, click, piso de encaixe.
- `vinilico_colocacao`: vinílico, vinil, piso vinílico, SPC, LVT, chão de vinil, piso de vinil (BR).
- `rodape_colocacao`: rodapé, roda-pé, colocar rodapés, guarnição (BR), rodapé de MDF, rodapé cerâmico.
- `soalho_afagar_envernizar`: afagar o soalho, afagamento, raspar o chão, lixar o chão, envernizar o soalho, polir tacos, sinteco (BR), resinar, restaurar taco.
- `microcimento`: microcimento, cimento queimado, cimento queimado fino, revestimento contínuo, parede de microcimento, fino de cimento.
- `impermeabilizacao_terraco`: impermeabilizar o terraço, tela asfáltica, tela, mantas, manta asfáltica (BR), membrana líquida, impermeabilização da varanda, impermeabilização de cobertura plana.
- `impermeabilizacao_casa_banho`: impermeabilizar o WC, impermeabilização do duche, antes do azulejo, impermeabilização da banheira, banheiro impermeabilizado (BR).
- `etics_capoto_aplicacao`: capoto, ETICS, isolamento pelo exterior, rebocar com isolamento, isolamento de fachada, placa de EPS, poliestireno na fachada, sistema de isolamento térmico.
- `isolamento_cobertura`: isolar o sótão, isolar o telhado, lã de rocha, lã mineral, manta de isolamento, isolamento de desvão, forro térmico (BR).
- `telhado_substituicao_telhas`: trocar telhas, mudar o telhado, retelhar, refazer o telhado, substituição de cobertura, trocar a cobertura.
- `telhado_reparacao_pontual`: arranjar o telhado, trocar umas telhas, telhas partidas, reparar goteira, tapar infiltração, calafetar telhado, revisão de telhado.
- `telhado_revisao_geral`: revisão do telhado, rever o telhado, limpar e rever o telhado, manutenção do telhado, tratar o telhado, impermeabilizar telhas.
- `telhado_limpeza`: lavar o telhado, limpeza de telhado, tirar o musgo, hidrojato, limpeza de telhas, hidrofugar.
- `caleira_instalacao`: caleira, algeroz, tubo de queda, calha (BR), colocar caleiras, trocar caleiras, zinco, caleira de alumínio, caleira PVC.
- `caleira_limpeza`: limpar caleiras, desentupir algerozes, limpar as calhas, limpar tubos de queda, limpeza das caleiras.

## Pesquisas feitas (resumo)

Web:
1. preço m2 assentamento ladrilho mão de obra Portugal 2026
2. preço aplicação capoto ETICS m2 mão de obra Portugal
3. reparação telhado preço m2 Portugal mão de obra substituição telhas
4. preço limpeza de caleiras Portugal metro linear
5. preço microcimento m2 mão de obra Portugal aplicação
6. preço acabamento soalho raspagem envernizamento m2 Portugal
7. geradordeprecos.info: grande formato RSG; cobertura QTT/telhas; flutuante RSL010; impermeabilização terraços NLG; isolamento de coberturas NAQ/NAN; caleiras/algerozes QTK; rodapé cerâmico; lixagem e envernizamento RSY050
8. zaask / fixando / fórum da casa: ladrilhador, azulejos, mosaico hidráulico, mão de obra por m²
9. portal do profissional, prummo, nino (Nino e Portal do Profissional não deram resultados)
10. mapa de quantidades / base.gov.pt / câmaras municipais (preços unitários)
11. olx.pt e custojusto (ladrilhador, mão de obra por m²)
12. capoto mão de obra só aplicação; vinílico colocação; rodapé colocação; limpeza de telhado; substituição de caleiras; impermeabilização de casa de banho; isolamento de sótão; mão de obra ladrilhador por região (Açores, Madeira, Algarve, Alentejo); impermeabilização de terraço no fórum

Páginas abertas e lidas: Habitissimo (reparar-telhado, limpeza de algerozes e caleiras, instalar-pavimento-ceramica, aplicação de capoto, impermeabilizações, microcimento, pavimento flutuante, colocar mosaico no chão, instalação de caleiras, aplicar rodapé); CYPE (RBR005, QTK010, RAG011, RSG130, RSL010, NLG070, NAQ030, QTT020, QTY010); Prummo (telhado, impermeabilização); Grupo BDP; Fixando (blog telhado, ladrilhos, limpeza de calhas); Blue Peak; Casas LSF (2 páginas); Vintage Obras; Obras em Casa Porto; Fórum da Casa (ladrilhador, azulejo, cerâmica, tamanhos, capoto 2022, capoto 2024); Zaask (mosaico, vinílico, capoto, limpeza de telhado); Liztherm; RenovAlgarve; pavimentoflutuante.pt; OLX (1 página de anúncios); Quina.

## Lacunas

1. **Mosaico hidráulico e rejuntamento:** nenhuma fonte de mão de obra isolada (ver acima). Decisão de produto pendente.
2. **Contratos públicos (base.gov.pt):** tentei, mas o portal não devolveu documentos de procedimento; só vi dois preços unitários de uma câmara (Lamego: 15,04 e 28,40 €/m², com material, ano e IVA por confirmar) num PDF a que não consegui aceder diretamente (403), logo ficaram só como pontos «não usados». Os PDFs de Vila do Conde, Amadora, Lomba e Grândola ou não têm preços ou não deram texto legível. Convém uma segunda passagem com extração local de PDF de mapas de quantidades.
3. **CustoJusto e Facebook:** a pesquisa não devolveu anúncios do CustoJusto. OLX só tem 2 anúncios com preço por m².
4. **Caleiras (instalação) e isolamento de cobertura:** nenhuma fonte fiável só de mão de obra por metro. Isolamento só tem 2 fontes.
5. **Microcimento, impermeabilização de WC, grande formato e vinílico:** dependem de poucas fontes independentes; microcimento é todo derivado de uma ficha CYPE.
6. **Regional:** nenhum dado de Alentejo, Açores, Madeira; Algarve só na RenovAlgarve e num fórum.
7. **CYPE sem data:** a base não mostra data; há duas versões de preço da mesma ficha (QTK010 7,21 e 4,86; QTK010 com taxa horária de 15,82 e de 25,80 consoante a ficha). Usei a mais recente que abri.
8. **IVA:** grande parte das fontes (Habitissimo, Fixando, Zaask, Prummo, Idealista) não diz se os preços incluem IVA; tratei-os como sem IVA, como no rascunho. Casos com IVA claro: Cume, Energyease, Bluepeak (com IVA), pavimentoflutuante.pt, Obras em Casa Porto e Liztherm (sem IVA).
9. **Consultas que não abriram:** Idealista/news (rodapés) e preco-m2.pt deram 403 / erro de rede; os valores vêm de resumos de pesquisa e estão assinalados assim no CSV.
10. **Fontes de qualidade fraca:** Habitissimo tem incoerências visíveis nas páginas de capoto (8 €/m² e 8 €/h), caleiras (€/m e €/m²) e rodapé; foram usadas com cautela ou excluídas.
