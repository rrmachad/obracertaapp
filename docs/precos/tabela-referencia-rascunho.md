# Tabela de referência de preços — mão de obra em construção e remodelação (Portugal) — RASCUNHO

**Data de elaboração:** 30/11/2026  
**Estado:** rascunho para validação. Não usar em produção sem revisão.  
**Uso:** semente da app Obra Certa, onde o profissional escolhe entre três preços de referência por serviço (mínimo / justo / premium) num orçamento.

**Cobertura:** 31 serviços. 27 com os três preços preenchidos, 1 com preço parcial, 3 sem fonte (campos vazios, marcados 'sem fonte — validar').

## Método

- Pesquisa só em fontes públicas portuguesas: CYPE Gerador de Preços Portugal, Habitissimo Portugal, Fixando, guias de preços online (Portal do Profissional, Nino, Prummo, Fixo.pt, Cume, Betac, Energyease), tabela de empreiteiro publicada (Vintage Obras), sites de contentores de entulho. Preferência por dados de 2025–2026; quase tudo é de 2026.
- **Mínimo ≈ extremo baixo, justo ≈ mediana, premium ≈ extremo alto** das fontes encontradas. Quando só há 2 pontos, o justo é o ponto médio e está assinalado como DERIVADO. Quando há um só ponto, os restantes campos ficam vazios.
- **Unidade e conteúdo:** a app pede só mão de obra. Várias fontes publicam o preço final com material. A coluna 'inclui material' diz o que cada linha representa: 'mão de obra', 'com material' ou 'misto / não especificado'. Onde a CYPE decompõe o preço, calculei a mão de obra somando as linhas de oficial e ajudante (mão de obra derivada, sem os 2% de custos complementares) e indico-a nas notas.
- **IVA:** todos os valores estão em € SEM IVA. Vintage Obras diz expressamente 'sem IVA'. Habitissimo, Nino, Prummo, Portal do Profissional, Fixando e CYPE NÃO indicam nas páginas se os preços têm IVA; tratei-os como sem IVA (sem conversão) — validar. Só normalizei onde a fonte diz que tem IVA: Energyease (ETICS, ÷1,23) e Dividir&Separar (contentor, 6% incluído, ÷1,06).
- Nada foi inventado. Onde não há fonte, os preços estão vazios.

## Ressalvas importantes

1. **Variação regional:** Lisboa e Porto custam em média 10–25% mais do que a média nacional (Habitissimo: mão de obra +10–20%; Prummo: pintura +15–25%). Interior e ilhas podem diferir noutra direção. Os valores desta tabela são médias nacionais.
2. **Mão de obra vs. material:** o conteúdo difere por linha (ver coluna). Não somar linhas de fontes diferentes sem verificar. Os preços 'com material' são tetos de referência, não mão de obra.
3. **IVA:** empreitadas de reabilitação em habitação podem ter taxa reduzida (6%) em certas condições; a taxa normal é 23%. Esta tabela não aplica nenhuma taxa. Confirmar o enquadramento com contabilista.
4. **Qualidade das fontes:** a CYPE, a Vintage Obras, as páginas do Habitissimo de rebocos/pedreiros/azulejos/ladrilhadores/casa de banho/eletricidade, Prummo, Nino, Portal do Profissional e Fixo.pt foram lidas diretamente. Os restantes valores do Habitissimo (pintura, gesso cartonado, estuque, impermeabilização, capoto, flutuante, loiça, janelas, limpeza), do Fixando, de Cume/Betac/Energyease e dos sites de contentores vêm de resumos de pesquisa, não de leitura da página completa — confiança menor.
5. **Datas:** as páginas do Habitissimo indicam 'atualizado em 10/06/2026'; algumas têm 'idade' ~173 dias nos resultados de pesquisa (equivalente a meados de 2026). A CYPE não indica a data da base na página. Vintage Obras e Fixando não datam os preços.
6. **Inconsistências nas fontes:** Habitissimo tem erros visíveis (p. ex. 'média 500 €/m²' para ladrilhadores, '7–15 € por dia' numa FAQ do pedreiro, Kerlite '60 €/m'); foram ignorados. Um blog do Fixo.pt cita Fixando a 17,5 €/m² para pintura, enquanto o site da Fixando mostra 9 €/m² (usei o site).
7. **Não incluído em nenhum preço, salvo indicação:** andaimes, deslocação, remoção de entulho, preparação de suportes, acessos difíceis, trabalho em ocupação.

## Resumo

| chave | serviço | un | mínimo | justo | premium | inclui material | confiança |
|---|---|---|---:|---:|---:|---|---|
| `reboco_interior` | Reboco interior de paredes | m² | 15 | 22 | 30 | misto / não especificado | média |
| `reboco_exterior` | Reboco exterior / fachada | m² | 18 | 22,50 | 28 | misto / não especificado | média |
| `estuque_projetado` | Estuque projetado / gesso projetado | m² | 10 | 12,50 | 15 | mão de obra (aplicação) | baixa |
| `gesso_cartonado_parede` | Parede / divisória em gesso cartonado | m² | 20 | 32 | 45 | com material (provável) | baixa |
| `gesso_cartonado_teto` | Teto falso em gesso cartonado | m² | 22,47 | 28,02 | 54 | com material | média |
| `pintura_interior_paredes` | Pintura interior de paredes | m² | 5 | 8 | 15 | mão de obra (sem tinta) | média |
| `pintura_teto` | Pintura de teto | m² | 8 | 12 | 18 | mão de obra (provável) | baixa |
| `pintura_fachada` | Pintura exterior de fachada | m² | 10 | 20 | 35 | misto (Habitissimo com tinta) | baixa |
| `ceramico_pavimento` | Assentamento de cerâmico / ladrilho em pavimento | m² | 8 | 12 | 17 | mão de obra (colas por vezes incluídas) | média |
| `azulejo_parede` | Assentamento de azulejo / revestimento de parede | m² | 8 | 10 | 13 | mão de obra | média |
| `betonilha_regularizacao` | Betonilha / regularização de pavimento | m² | 9,50 | — | — | mão de obra (derivado de CYPE) | baixa — parcial |
| `impermeabilizacao_terraco` | Impermeabilização de terraço | m² | 35 | 52,50 | 70 | com material | média |
| `demolicao_parede_tijolo` | Demolição de parede de tijolo | m² | 25 | 41 | 60 | misto (Vintage inclui remoção de entulho) | média |
| `remocao_azulejo` | Remoção de azulejo de parede | m² | 11 | 16 | 21 | misto (Vintage inclui transporte e deposição) | baixa |
| `levantar_parede_tijolo_11` | Levantar parede de tijolo (11 cm) | m² | 20 | 32,50 | 45 | misto (algumas fontes com material) | baixa |
| `etics_capoto` | Isolamento ETICS / capoto | m² | 40 | 65 | 80 | com material (sistema completo) | média |
| `pavimento_flutuante` | Pavimento flutuante (colocação) | m² | 8 | 10 | 15 | mão de obra (fornecimento à parte) | média |
| `rodape` | Rodapé (colocação) | m | 7,15 | 16 | 23 | com material | baixa |
| `substituicao_loica_sanitaria` | Substituição de loiça sanitária (sanita, bidé) — instalação | un | 35 | 60 | 215 | mão de obra (aparelho à parte) | média |
| `base_duche` | Instalação de base de duche | un | 100 | 220 | 400 | mão de obra; premium pode incluir material | baixa |
| `ponto_agua` | Ponto de água (abertura de roço + canalização) | un | — | — | — | sem fonte | sem fonte — validar |
| `ponto_luz_tomada` | Ponto de luz / tomada | un | 15 | 35 | 60 | misto / não especificado | baixa |
| `quadro_eletrico` | Quadro elétrico (instalação / substituição) | un | 125 | 212,50 | 300 | misto (provável material incluído) | baixa |
| `substituicao_janela` | Substituição de janela (mão de obra de instalação) | un | 75 | 90 | 150 | mão de obra | baixa |
| `limpeza_final_obra` | Limpeza final de obra | m² | 3,33 | 4 | 5 | mão de obra | baixa |
| `remocao_entulho` | Remoção de entulho — contentor 5–6 m³ (vg) | vg | 120 | 150 | 200 | aluguer+transporte+tratamento (não é mão de obra) | média |
| `mao_obra_pedreiro_hora` | Mão de obra — pedreiro (hora) | hora | 7 | 10 | 15 | mão de obra | média |
| `mao_obra_dia` | Mão de obra — oficial (dia) | dia | 80 | 150 | 180 | mão de obra (não especificado) | baixa |
| `serventia_dia` | Serventia / servente de pedreiro (dia) | dia | — | — | — | sem fonte | sem fonte — validar |
| `caixilharia` | Caixilharia (fornecimento e instalação) | m² | 120 | 160 | 235 | com material (fornecimento e instalação) | média |
| `remodelacao_casa_banho_completa` | Remodelação completa de casa de banho (vg, só mão de obra) | vg | — | — | — | sem fonte de mão de obra isolada | sem fonte — validar |

Preços em € sem IVA. '—' = sem fonte, validar.

## Detalhe por serviço

### Reboco interior de paredes

- **chave:** `reboco_interior`  |  **categoria:** Rebocos e estuques  |  **unidade:** m²
- **sinónimos:** reboco; emboço; massa grossa; revestimento de parede; rebocar; chapisco+emboço (BR)
- **preços (€ sem IVA):** mínimo 15 / justo 22 / premium 30
- **inclui material:** misto / não especificado
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/rebocar-parede
  - https://geradordeprecos.info/obra_nova/Revestimentos/Conglomerados_tradicionais/Rebocos/Reboco_liso_sobre_paramento_interior.html
  - https://www.habitissimo.pt/orcamentos/pedreiros
  - https://portaldoprofissional.pt/guias-precos/pedreiro
- **data da fonte:** 10/06/2026 (Habitissimo); CYPE: base atual do gerador, consultada 30/11/2026 (data da base não indicada na página)
- **confiança:** média
- **notas:** Mín 15 = Habitissimo (150 € por 10 m²); justo 22 = média interior Habitissimo; prem 30 = topo do intervalo 15–30 Habitissimo. CYPE RPR011 total 26,97 €/m²; mão de obra derivada de CYPE = 8,21+8,02+8,10 = 24,33 €/m² (3 profissionais, sem emboço). Portal do Profissional: reparação de reboco 15–35 €/m². Fontes não dizem se incluem material; CYPE mostra que a mão de obra é ~90% do custo.

### Reboco exterior / fachada

- **chave:** `reboco_exterior`  |  **categoria:** Rebocos e estuques  |  **unidade:** m²
- **sinónimos:** reboco exterior; emboço exterior; reboco de fachada; reboco areado; salpico
- **preços (€ sem IVA):** mínimo 18 / justo 22,50 / premium 28
- **inclui material:** misto / não especificado
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/rebocar-parede
  - https://www.geradordeprecos.info/obra_nova/Revestimentos/Conglomerados_tradicionais/Rebocos/Reboco_liso_sobre_paramento_exterior.html
- **data da fonte:** 10/06/2026 (Habitissimo); CYPE: base atual do gerador, consultada 30/11/2026 (data da base não indicada na página)
- **confiança:** média
- **notas:** Mín 18 = média exterior Habitissimo; justo 22,50 = média geral Habitissimo (15–30); prem 28 = mão de obra derivada de CYPE RPR010 (9,30+9,08+9,17 = 27,55 €/m²; total CYPE 30,59, reabilitação 35,55). Não inclui andaimes.

### Estuque projetado / gesso projetado

- **chave:** `estuque_projetado`  |  **categoria:** Rebocos e estuques  |  **unidade:** m²
- **sinónimos:** estuque; gesso projetado; massa corrida (BR, acabamento liso); gesso; estucar; barramento
- **preços (€ sem IVA):** mínimo 10 / justo 12,50 / premium 15
- **inclui material:** mão de obra (aplicação)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/estucar-paredes-e-tetos
  - https://vintageobras.pt/tabela-precos-construcao/
- **data da fonte:** 10/06/2026 (Habitissimo); Vintage Obras sem data
- **confiança:** baixa
- **notas:** Habitissimo: estuque projetado 10–15 €/m², aplicação ~10 €/m². Justo 12,50 = ponto médio do intervalo (derivado). Contraste: Vintage Obras 14 €/m² (sem IVA, mão de obra + material, 1 demão de enchimento + 1 de acabamento); Habitissimo 'estucar paredes' 18–30 €/m² e 220 € por 10 m² (inclui outros acabamentos). Dispersão grande.

### Parede / divisória em gesso cartonado

- **chave:** `gesso_cartonado_parede`  |  **categoria:** Gesso cartonado  |  **unidade:** m²
- **sinónimos:** pladur; drywall (BR); gesso acartonado; divisória leve; tabique; parede de pladur
- **preços (€ sem IVA):** mínimo 20 / justo 32 / premium 45
- **inclui material:** com material (provável)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/divisoria-em-gesso-cartonado
  - https://www.habitissimo.pt/orcamentos/parede-em-gesso-cartonado
  - https://vintageobras.pt/tabela-precos-construcao/
- **data da fonte:** 10/06/2026 (Habitissimo, páginas atualizadas em 2026); Vintage Obras sem data
- **confiança:** baixa
- **notas:** Habitissimo divisória: 20–45 €/m², média 32 (exemplo standard 220 € por 10 m²); parede 20–60, média 40; montagem 'desde 12 €/m²' (só mão de obra, sem confirmação). Outlier: Vintage Obras 75 €/m² (sem IVA, parede simples, material incluído) — 2x acima. Validar com 2 orçamentos.

### Teto falso em gesso cartonado

- **chave:** `gesso_cartonado_teto`  |  **categoria:** Gesso cartonado  |  **unidade:** m²
- **sinónimos:** teto falso; forro de gesso (BR); tecto falso; pladur no teto; teto em pladur
- **preços (€ sem IVA):** mínimo 22,47 / justo 28,02 / premium 54
- **inclui material:** com material
- **fonte(s):**
  - http://www.geradordeprecos.info/obra_nova/Revestimentos/Tectos_falsos_em_interiores/RTC_Continuos__de_placas_de_gesso_/RTC016_Tecto_falso_continuo_de_placas_de_g.html
  - https://vintageobras.pt/tabela-precos-construcao/
- **data da fonte:** CYPE: base atual do gerador, consultada 30/11/2026 (data da base não indicada na página); Vintage Obras sem data
- **confiança:** média
- **notas:** Mín 22,47 = CYPE RTC016 (Knauf; total com material); justo 28,02 = CYPE RTC018 (Placo, valor lido nos resultados de pesquisa, ficha não aberta); prem 54 = Vintage Obras (teto falso halls/salas, sem IVA, material incluído). Mão de obra derivada da CYPE RTC016 = 6,20+5,89 = 12,09 €/m² (sem material). Se a app for só mão de obra, usar ~12 €/m².

### Pintura interior de paredes

- **chave:** `pintura_interior_paredes`  |  **categoria:** Pintura  |  **unidade:** m²
- **sinónimos:** pintura; pintar; tinta; barramento+pintura; pintura plástica; pintura de interior
- **preços (€ sem IVA):** mínimo 5 / justo 8 / premium 15
- **inclui material:** mão de obra (sem tinta)
- **fonte(s):**
  - https://prummo.app/pt/guias/quanto-custa-um-pintor
  - https://www.habitissimo.pt/orcamentos/pintar-casa
  - https://www.geradordeprecos.info/reabilitacao/Revestimentos/Pinturas_em_paramentos_interiores/Tintas_plasticas/RIP025_Pintura_com_tinta_plastica_sobre_pa.html
  - https://www.fixando.pt/en/pintura-de-interiores/preco
  - https://vintageobras.pt/tabela-precos-construcao/
- **data da fonte:** Prummo 06/04/2026; Habitissimo 2026 (~173 dias de idade, ver nota); Fixando s/ data; CYPE: base atual do gerador, consultada 30/11/2026 (data da base não indicada na página)
- **confiança:** média
- **notas:** Mín 5 = Habitissimo mão de obra 3–8 (média 5) e limite inferior Prummo; justo 8 ≈ mediana (CYPE derivado 2,92+2,85 = 5,77; Fixando 8–12, média 9; Prummo 5–15); prem 15 = topo Prummo (inclui preparação). Habitissimo total com tinta: 10–30 €/m², média 18. Vintage Obras: 12 €/m² (2 demãos, sem IVA, provável com material) e 19 premium. Preparação (estucar, lixar) soma 30–60% (Prummo). Lisboa/Porto +15–25% (Prummo).

### Pintura de teto

- **chave:** `pintura_teto`  |  **categoria:** Pintura  |  **unidade:** m²
- **sinónimos:** pintar teto; pintar tecto; pintura de forro (BR); pintura de laje
- **preços (€ sem IVA):** mínimo 8 / justo 12 / premium 18
- **inclui material:** mão de obra (provável)
- **fonte(s):**
  - https://prummo.app/pt/guias/quanto-custa-um-pintor
  - https://vintageobras.pt/tabela-precos-construcao/
  - https://www.habitissimo.pt/orcamentos/pintar-casa
- **data da fonte:** Prummo 06/04/2026; Vintage Obras sem data; Habitissimo 2026
- **confiança:** baixa
- **notas:** Prummo: tetos 8–18 €/m² (contexto sugere só mão de obra). Justo 12 = ponto médio (derivado). Vintage Obras 16 €/m² (2 demãos, sem IVA). Habitissimo: teto de 12 m² ≈ 100 € com tinta (~8,3 €/m²).

### Pintura exterior de fachada

- **chave:** `pintura_fachada`  |  **categoria:** Pintura  |  **unidade:** m²
- **sinónimos:** pintura exterior; pintar fachada; pintura de empena; pintura de muros
- **preços (€ sem IVA):** mínimo 10 / justo 20 / premium 35
- **inclui material:** misto (Habitissimo com tinta)
- **fonte(s):**
  - https://prummo.app/pt/guias/quanto-custa-um-pintor
  - https://www.habitissimo.pt/orcamentos/pintura-de-exterior
  - https://www.habitissimo.pt/orcamentos/pintar-fachada-de-edificio
- **data da fonte:** Prummo 06/04/2026; Habitissimo 2026 (fachada: página mais antiga, ~628 dias)
- **confiança:** baixa
- **notas:** Prummo 15–35 €/m²; Habitissimo média 20 €/m², intervalo 10–30 (com tinta). Mín 10 = limite inferior Habitissimo; justo 20 = média Habitissimo; prem 35 = topo Prummo. Andaimes/plataforma não incluídos e podem pesar muito (edifício acima de 2 pisos).

### Assentamento de cerâmico / ladrilho em pavimento

- **chave:** `ceramico_pavimento`  |  **categoria:** Revestimentos cerâmicos  |  **unidade:** m²
- **sinónimos:** ladrilho; piso; mosaico; cerâmico; assentar ladrilho; ladrilhar; porcelanato (BR); revestimento de piso
- **preços (€ sem IVA):** mínimo 8 / justo 12 / premium 17
- **inclui material:** mão de obra (colas por vezes incluídas)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/ladrilhadores
  - https://www.habitissimo.pt/orcamentos/colocacao-de-azulejos-e-ladrilhos
  - http://www.geradordeprecos.info/obra_nova/Revestimentos/Pavimentos/Ceramicos/RSG010_Pavimento_de_ladrilhos_ceramicos_co.html
- **data da fonte:** 10/06/2026 (Habitissimo); CYPE: base atual do gerador, consultada 30/11/2026 (data da base não indicada na página); fórum Forum da Casa (valores de utilizadores, s/ data)
- **confiança:** média
- **notas:** Mín 8 = Habitissimo (160 € por 20 m², só assentamento); justo 12 ≈ CYPE derivado (RSG010: 8,31+4,06 = 12,37 €/m²) e Habitissimo 'aplicação 13'; prem 17 = valor relatado em fórum (inclui impermeabilização de WC e lâmina anti-fratura). Habitissimo mão de obra média 10 €/m². Fornecer+assentar ≈ 50–62 €/m² (Habitissimo 50; Vintage 62 s/ IVA). Formato grande e diagonal sobem o preço.

### Assentamento de azulejo / revestimento de parede

- **chave:** `azulejo_parede`  |  **categoria:** Revestimentos cerâmicos  |  **unidade:** m²
- **sinónimos:** azulejo; revestimento; azulejar; ladrilho de parede; cerâmica de parede; tijoleira
- **preços (€ sem IVA):** mínimo 8 / justo 10 / premium 13
- **inclui material:** mão de obra
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/ladrilhadores
  - https://www.habitissimo.pt/orcamentos/colocacao-de-azulejos-e-ladrilhos
  - http://www.geradordeprecos.info/obra_nova/Revestimentos/Descontinuos_ligeiros/Ceramicos_Gres/RAG014_Ladrilhamento_sobre_superficie_supo.html
- **data da fonte:** 10/06/2026 (Habitissimo); CYPE: base atual do gerador, consultada 30/11/2026 (data da base não indicada na página)
- **confiança:** média
- **notas:** Mín 8 = Habitissimo 'mão de obra especializada desde 8'; justo 10 ≈ mediana (Habitissimo mão de obra média 10; CYPE RAG014 derivado 5,12+5,00 = 10,12 €/m²); prem 13 = Habitissimo 'aplicação azulejo ~13'. Pode ser conservador: parede custa em geral mais que chão (fórum indica até 17). Fornecer+assentar: Habitissimo 50 €/m²; Vintage 85 s/ IVA.

### Betonilha / regularização de pavimento

- **chave:** `betonilha_regularizacao`  |  **categoria:** Pavimentos  |  **unidade:** m²
- **sinónimos:** betonilha; massame; regularização; camada de regularização; contrapiso (BR); argamassa de nivelamento
- **preços (€ sem IVA):** mínimo 9,50 / justo — / premium —  — **preço parcial — validar**
- **inclui material:** mão de obra (derivado de CYPE)
- **fonte(s):**
  - https://www.geradordeprecos.info/obra_nova/Coberturas/QU_Componentes_de_coberturas_incl/Formacao_de_pendentes/QUG100_Camada_de_argamassa_de_cimento__par.html
  - https://vintageobras.pt/tabela-precos-construcao/
- **data da fonte:** CYPE: base atual do gerador, consultada 30/11/2026 (data da base não indicada na página); Vintage Obras sem data
- **confiança:** baixa — parcial
- **notas:** SÓ MÍNIMO, derivado de CYPE QUG100 (camada de argamassa 1:6 de 3 cm, em vertente de cobertura — proxy, não é betonilha de pavimento): mão de obra 4,12+5,38 = 9,50 €/m² (total com material 11,36). Vintage Obras indica 35 €/m² (sem IVA, trabalho acabado, mão de obra+material, não discriminado) — salto grande, sem terceira fonte. Justo/premium: sem fonte — validar.

### Impermeabilização de terraço

- **chave:** `impermeabilizacao_terraco`  |  **categoria:** Impermeabilização  |  **unidade:** m²
- **sinónimos:** impermeabilizar; tela asfáltica; membrana; telas; isolamento de terraço; manta (BR)
- **preços (€ sem IVA):** mínimo 35 / justo 52,50 / premium 70
- **inclui material:** com material
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/impermeabilizacao-de-terracos
  - https://www.habitissimo.pt/orcamentos/impermeabilizacoes
  - https://www.geradordeprecos.info/reabilitacao/Coberturas/Planas/Substituicoes/QAW060_Substituicao_de_camada_de_impermeab.html
- **data da fonte:** 10/06/2026/2026 (Habitissimo); CYPE: base atual do gerador, consultada 30/11/2026 (data da base não indicada na página)
- **confiança:** média
- **notas:** Habitissimo terraços: média 52,50 €/m² (45–60); página geral 35–70 €/m² com mão de obra. Mín 35 / prem 70 = extremos dessas páginas. CYPE QAW060 (substituição de lâmina asfáltica SBS 3,5 mm): total 18,09 €/m², mão de obra derivada 6,93+3,39 = 10,32 €/m² (material 7,42). Habitissimo edifícios: mão de obra tela asfáltica 4–12 €/m². Diferença grande entre 'só a tela' (CYPE) e 'sistema completo' (Habitissimo).

### Demolição de parede de tijolo

- **chave:** `demolicao_parede_tijolo`  |  **categoria:** Demolições  |  **unidade:** m²
- **sinónimos:** demolir parede; deitar abaixo parede; picar parede; derrube de parede; demolição de alvenaria
- **preços (€ sem IVA):** mínimo 25 / justo 41 / premium 60
- **inclui material:** misto (Vintage inclui remoção de entulho)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/pedreiros
  - https://vintageobras.pt/tabela-precos-construcao/
  - https://portaldoprofissional.pt/guias-precos/pedreiro
- **data da fonte:** 10/06/2026 (Habitissimo); Vintage Obras sem data; Portal do Profissional 2026
- **confiança:** média
- **notas:** Mín 25 = Habitissimo (250 € por 10 m²) e limite inferior Portal do Profissional (demolição ligeira não estrutural 25–60); justo 41 = Vintage Obras (sem IVA, inclui transporte de entulho); prem 60 = topo Portal. Parede de gesso cartonado: Vintage 25 €/m².

### Remoção de azulejo de parede

- **chave:** `remocao_azulejo`  |  **categoria:** Demolições  |  **unidade:** m²
- **sinónimos:** picar azulejo; tirar azulejo; remover revestimento; demolição de azulejo; picagem
- **preços (€ sem IVA):** mínimo 11 / justo 16 / premium 21
- **inclui material:** misto (Vintage inclui transporte e deposição)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/ladrilhadores
  - https://vintageobras.pt/tabela-precos-construcao/
- **data da fonte:** 10/06/2026 (Habitissimo); Vintage Obras sem data
- **confiança:** baixa
- **notas:** Mín 11 = Habitissimo (remoção de azulejos ~11 €/m²); prem 21 = Vintage Obras (sem IVA, inclui transporte e deposição licenciada). Justo 16 = ponto médio das duas fontes (DERIVADO — só há 2 pontos). Remoção de pavimento cerâmico: Vintage 18 €/m². CYPE picagem de reboco/estuque interior: 8,87 €/m² (referência de ordem de grandeza).

### Levantar parede de tijolo (11 cm)

- **chave:** `levantar_parede_tijolo_11`  |  **categoria:** Alvenarias  |  **unidade:** m²
- **sinónimos:** alvenaria; erguer parede; construir parede; fazer parede; parede de tijolo furado; tabique de tijolo
- **preços (€ sem IVA):** mínimo 20 / justo 32,50 / premium 45
- **inclui material:** misto (algumas fontes com material)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/pedreiros
  - https://portaldoprofissional.pt/guias-precos/pedreiro
  - https://nino.pt/guias/quanto-custa-um-pedreiro
- **data da fonte:** 10/06/2026 (Habitissimo); Portal do Profissional 2026; Nino 25/09/2026 (cita Habitissimo)
- **confiança:** baixa
- **notas:** Mín 20 e prem 45 = Portal do Profissional (assentamento de tijolo/bloco 20–45 €/m²); Habitissimo 350 € por 10 m² (35 €/m²) e '30 €/m² com materiais incluídos'. Justo 32,50 = ponto médio do intervalo Portal (DERIVADO; Habitissimo 30–35 confirma). Nenhuma fonte especifica tijolo de 11 cm; material pode estar incluído nalgumas. Validar.

### Isolamento ETICS / capoto

- **chave:** `etics_capoto`  |  **categoria:** Isolamento  |  **unidade:** m²
- **sinónimos:** capoto; ETICS; isolamento térmico pelo exterior; sistema de isolamento de fachada; EPS exterior; reboco isolante
- **preços (€ sem IVA):** mínimo 40 / justo 65 / premium 80
- **inclui material:** com material (sistema completo)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/aplicacao-de-capoto
  - https://www.habitissimo.pt/orcamentos/fazer-isolamento-termico-parede
  - https://www.geradordeprecos.info/reabilitacao/Reabilitacao_energetica/ZF_Paramentos_verticais__adicao_d/ZFF_Sistemas_ETICS_de_isolamento_e/ZFF002_Sistema_ETICS_de_isolamento_termico.html
  - https://cume.pt/blog/quanto-custa-isolamento-termico/
  - https://betac-expertise.pt/2026/06/17/lista-de-custos-de-isolamento-em-portugal-guia-2026/
  - https://www.energyease.pt/info/quanto-custa-isolamento-termico-portugal
- **data da fonte:** 10/06/2026/2026 (Habitissimo); CYPE: base atual do gerador, consultada 30/11/2026 (data da base não indicada na página); Cume, Betac (06/2026), Energyease 2026
- **confiança:** média
- **notas:** Valores de SISTEMA COMPLETO (material+aplicação). Habitissimo: média 50 (base 40, mín 35), parede 67,50 (45–90), edifício 72,50 (45–100); CYPE ZFF002 71,36; Cume 55–75 (Grande Lisboa); Betac 40–80; Energyease 70–100 COM IVA (≈57–81 sem IVA, normalizado ÷1,23). Mín 40 / justo 65 (mediana das fontes) / prem 80. Mão de obra derivada da CYPE ZFF002 = 3,06+2,90+17,90+17,47 = 41,33 €/m² (60 mm EPS). Andaimes +10–20% (Habitissimo).

### Pavimento flutuante (colocação)

- **chave:** `pavimento_flutuante`  |  **categoria:** Pavimentos  |  **unidade:** m²
- **sinónimos:** soalho flutuante; laminado; piso laminado; piso vinílico (BR); click; pavimento laminado
- **preços (€ sem IVA):** mínimo 8 / justo 10 / premium 15
- **inclui material:** mão de obra (fornecimento à parte)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/pavimento-flutuante
  - https://vintageobras.pt/tabela-precos-construcao/
- **data da fonte:** 10/06/2026/2026 (Habitissimo); Vintage Obras sem data
- **confiança:** média
- **notas:** Habitissimo: mão de obra ~8 €/m² (600 € por 70 m² = 8,6), aplicação ~10 €/m²; colocação em substituição de pavimento 10 €/m². Prem 15 = limite inferior de 15–30 (página remodelação, instalação, material por vezes incluído) — fraco. Total com material: Habitissimo 43 (25–60); Vintage 45 s/ IVA. Não inclui rodapés nem remoção do pavimento antigo (Vintage 12 €/m²).

### Rodapé (colocação)

- **chave:** `rodape`  |  **categoria:** Pavimentos  |  **unidade:** m
- **sinónimos:** rodapé; roda-pé; rodapés; rodapé de MDF; rodapé cerâmico; guarnição (BR)
- **preços (€ sem IVA):** mínimo 7,15 / justo 16 / premium 23
- **inclui material:** com material
- **fonte(s):**
  - https://www.geradordeprecos.info/obra_nova/Revestimentos/Pavimentos/Laminados/Rodape_laminado.html
  - https://vintageobras.pt/tabela-precos-construcao/
- **data da fonte:** CYPE: base atual do gerador, consultada 30/11/2026 (data da base não indicada na página); Vintage Obras sem data
- **confiança:** baixa
- **notas:** Mín 7,15 = CYPE RSL020 (laminado 58x12, cravado; mão de obra derivada = 3,30 €/m); justo 16 = Vintage Obras (MDF lacado 7 cm, sem IVA, material+aplicação); prem 23 = Vintage Obras (cerâmico). Madeira natural: Vintage 50 €/m (excluído do premium). Se a app for só mão de obra: ~3,30 €/m (CYPE, laminado).

### Substituição de loiça sanitária (sanita, bidé) — instalação

- **chave:** `substituicao_loica_sanitaria`  |  **categoria:** Canalização e sanitários  |  **unidade:** un
- **sinónimos:** sanita; retrete; bacia; bidé; lavatório; louça sanitária (BR); trocar sanita; instalação de sanita
- **preços (€ sem IVA):** mínimo 35 / justo 60 / premium 215
- **inclui material:** mão de obra (aparelho à parte)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria
  - https://vintageobras.pt/tabela-precos-construcao/
- **data da fonte:** 10/06/2026/2026 (Habitissimo); Vintage Obras sem data
- **confiança:** média
- **notas:** Mín 35 = Habitissimo (instalar sanita, só mão de obra); justo 60 = Vintage Obras (sanita simples, aplicação, sem IVA); prem 215 = Vintage (sanita suspensa, com estrutura). Habitissimo: lavatório 30, bidé 30; pack WC completo ~200. Substituição com material ~250 € por sanita (Habitissimo via Fixo.pt). Remoção da loiça antiga: Vintage 163 €/WC completo.

### Instalação de base de duche

- **chave:** `base_duche`  |  **categoria:** Canalização e sanitários  |  **unidade:** un
- **sinónimos:** prato de duche; base de duche; poliban (BR, legado); box; instalação de duche; resguardo (acessório)
- **preços (€ sem IVA):** mínimo 100 / justo 220 / premium 400
- **inclui material:** mão de obra; premium pode incluir material
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria
  - https://vintageobras.pt/tabela-precos-construcao/
  - https://www.habitissimo.pt/orcamentos/instalar-base-de-duche
- **data da fonte:** 10/06/2026/2026 (Habitissimo); Vintage Obras sem data
- **confiança:** baixa
- **notas:** Mín 100 = Habitissimo (instalar base de duche, só mão de obra); justo 220 = Vintage Obras (base de duche e rampa, aplicação, sem IVA); prem 400 = Habitissimo 'preço médio por unidade' da página de instalação (a mesma página cita 750 € de montagem, contraditório; pode incluir a base). Resguardo: Vintage 160 €.

### Ponto de água (abertura de roço + canalização)

- **chave:** `ponto_agua`  |  **categoria:** Canalização e sanitários  |  **unidade:** un
- **sinónimos:** ponto de água; ponto de canalização; ponto de esgoto; ligação de água; tubagem
- **preços (€ sem IVA):** mínimo — / justo — / premium —  — **sem fonte — validar**
- **inclui material:** sem fonte
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/instalacao-de-canalizacao
  - https://vintageobras.pt/tabela-precos-construcao/
  - https://blog.fixo.pt/quanto-custa-canalizador-portugal-tabela-precos
- **data da fonte:** —
- **confiança:** sem fonte — validar
- **notas:** SEM FONTE — validar. Nenhuma fonte pública consultada dá preço por ponto de água. Proxies não equivalentes: Habitissimo 'instalar águas e esgotos numa casa de banho' 450 € e ~250 € por divisão; Vintage Obras rede de águas e esgotos de WC 887 € (vg), cozinha 789 €, T2 1.971 € (sem IVA, com material); canalizador ~20–40 €/h (Habitissimo/Zaask). Não derivado.

### Ponto de luz / tomada

- **chave:** `ponto_luz_tomada`  |  **categoria:** Eletricidade  |  **unidade:** un
- **sinónimos:** ponto de luz; ponto elétrico; tomada; interruptor; ficha (BR: tomada = tomada); instalar tomada
- **preços (€ sem IVA):** mínimo 15 / justo 35 / premium 60
- **inclui material:** misto / não especificado
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/eletricistas
  - https://www.habitissimo.pt/orcamentos/instalar-tomada-eletrica
- **data da fonte:** 10/06/2026/2026 (Habitissimo)
- **confiança:** baixa
- **notas:** Habitissimo: novo ponto de luz numa instalação existente ~15 €; tomada nova ou substituição ~35 € (média 42,50; 25–60); só mão de obra para substituir tomada 'desde 10 €'. Mín 15 (ponto de luz); justo 35; prem 60 (tomada, topo). Cobre dois serviços — a app pode querer separar. Não inclui roços/abertura em casa antiga.

### Quadro elétrico (instalação / substituição)

- **chave:** `quadro_eletrico`  |  **categoria:** Eletricidade  |  **unidade:** un
- **sinónimos:** quadro; quadro de distribuição; quadro de disjuntores; caixa de fusíveis; padrão (BR, medidor); substituir quadro
- **preços (€ sem IVA):** mínimo 125 / justo 212,50 / premium 300
- **inclui material:** misto (provável material incluído)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/reparar-quadro-eletrico
  - https://www.habitissimo.pt/orcamentos/eletricistas
  - https://www.habitissimo.pt/orcamentos/instalar-tomada-eletrica
- **data da fonte:** 10/06/2026/2026 (Habitissimo)
- **confiança:** baixa
- **notas:** Habitissimo: instalar quadro 125–300 €, média 212,50; substituição completa ~300 €. Outras linhas: ~70 € (aparentemente só mão de obra), T5 ~500 €, moradia T4 de 2 pisos 800 €, moradia 200 m² ~550 €. Mín/prem = extremos do intervalo; moradias maiores saem do intervalo. Projeto elétrico só acima de 10,35 kVA (~750 €).

### Substituição de janela (mão de obra de instalação)

- **chave:** `substituicao_janela`  |  **categoria:** Caixilharia  |  **unidade:** un
- **sinónimos:** trocar janela; colocar janela; montagem de janela; instalação de caixilho; esquadria (BR)
- **preços (€ sem IVA):** mínimo 75 / justo 90 / premium 150
- **inclui material:** mão de obra
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/instalacao-de-janela
  - https://www.habitissimo.pt/orcamentos/caixilharia-aluminio
- **data da fonte:** 10/06/2026/2026 (Habitissimo; página janelas ~2026)
- **confiança:** baixa
- **notas:** Habitissimo: mão de obra ~80 €/janela; alumínio mínimo ~100 €; madeira ~150 €; serralharia 75 € (construir+instalar, sem janela). Mín 75 / justo 90 (mediana das 4 linhas, derivado) / prem 150. Mão de obra = 25–35% do total da janela (Habitissimo). Não inclui acabamentos, remoção da janela antiga nem andaimes.

### Limpeza final de obra

- **chave:** `limpeza_final_obra`  |  **categoria:** Limpeza e resíduos  |  **unidade:** m²
- **sinónimos:** limpeza pós-obra; limpeza de obra; limpeza final; faxina pós-obra (BR); limpeza técnica
- **preços (€ sem IVA):** mínimo 3,33 / justo 4 / premium 5
- **inclui material:** mão de obra
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/limpeza-pos-obra
- **data da fonte:** 10/06/2026/2026 (Habitissimo, página ~173 dias)
- **confiança:** baixa
- **notas:** Habitissimo: 300 € por 90 m² com retirada de entulho (3,33 €/m²); 400 € por 100 m² (4 €/m²). Prem 5 = limite inferior do guia geral de limpeza (5–20 €/m², média 12,50) — fraco. Média por trabalho: 675 € (450–900). Referência por dia: 50 €. Apartamento 60 m² a 80 € é um outlier baixo (excluído).

### Remoção de entulho — contentor 5–6 m³ (vg)

- **chave:** `remocao_entulho`  |  **categoria:** Limpeza e resíduos  |  **unidade:** vg
- **sinónimos:** entulho; contentor; caçamba (BR); recolha de entulho; resíduos de obras; RCD
- **preços (€ sem IVA):** mínimo 120 / justo 150 / premium 200
- **inclui material:** aluguer+transporte+tratamento (não é mão de obra)
- **fonte(s):**
  - https://www.recolhaentulho.pt/aluguer-contentores-entulho
  - https://dividireseparar.pt/service/aluguer-contentores-obras/
  - https://clyon.pt/precos/recolha-de-entulho
- **data da fonte:** 2026 (preços listados nos sites, sem data de atualização)
- **confiança:** média
- **notas:** Preço do CONTENTOR, não de mão de obra. recolhaentulho.pt: desde 150 € s/ IVA (6 m³, entulho limpo), desde 200 € para entulho sujo/misto; clyon.pt: 120 € s/ IVA por m³ (recolha manual); Dividir&Separar 190,80 € c/ IVA 6% (=180 € sem IVA, 6 m³, Lisboa). Mín 120 / justo 150 / prem 200. Entulho de telhado ou misto pode chegar a 350–450 €. Taxas e prazos variam por concelho.

### Mão de obra — pedreiro (hora)

- **chave:** `mao_obra_pedreiro_hora`  |  **categoria:** Mão de obra  |  **unidade:** hora
- **sinónimos:** oficial; pedreiro; trolha; hora de trabalho; mestre de obras (BR: pedreiro/oficial)
- **preços (€ sem IVA):** mínimo 7 / justo 10 / premium 15
- **inclui material:** mão de obra
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/pedreiros
  - https://nino.pt/guias/quanto-custa-um-pedreiro
  - https://2-work.pt/wp-content/uploads/2026/01/Precario-2Work.pdf
- **data da fonte:** 10/06/2026 (Habitissimo); Nino 25/09/2026; 2Work 01/2026
- **confiança:** média
- **notas:** Habitissimo: 7–15 €/h, FAQ 8 €/h (mão de obra profissional). Justo 10 ≈ mediana das fontes (7, 8, 11,74, 15) arredondada (DERIVADO). 2Work (trabalho temporário, Lisboa, faturação sem IVA): pedreiro de 2ª 11,74 €/h, marteleiro 12,15 €/h. Habitissimo: 80 €/dia ≈ 10 €/h. O Habitissimo também escreve '7–15 € por dia' numa FAQ (erro de unidade).

### Mão de obra — oficial (dia)

- **chave:** `mao_obra_dia`  |  **categoria:** Mão de obra  |  **unidade:** dia
- **sinónimos:** jorna; dia de trabalho; diária; dia de oficial; diária de pedreiro (BR: diária)
- **preços (€ sem IVA):** mínimo 80 / justo 150 / premium 180
- **inclui material:** mão de obra (não especificado)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/pedreiros
  - https://portaldoprofissional.pt/guias-precos/pedreiro
  - https://nino.pt/guias/quanto-custa-um-pedreiro
- **data da fonte:** 10/06/2026 (Habitissimo); Portal do Profissional 2026
- **confiança:** baixa
- **notas:** Habitissimo: ~80 €/dia. Portal do Profissional: dia de oficial 120–180 €. Justo 150 = ponto médio do intervalo Portal (DERIVADO); gap de 80 para 120 sugere duas realidades (trabalhador por conta de outrem vs. subempreiteiro com encargos/ferramentas). Prummo (anúncio) fala em 150–400 €/dia para prestadores — não usado. Lisboa/Porto +10–20%.

### Serventia / servente de pedreiro (dia)

- **chave:** `serventia_dia`  |  **categoria:** Mão de obra  |  **unidade:** dia
- **sinónimos:** servente; ajudante; auxiliar de pedreiro; peão; ajudante de obra; servente (BR: servente)
- **preços (€ sem IVA):** mínimo — / justo — / premium —  — **sem fonte — validar**
- **inclui material:** sem fonte
- **fonte(s):**
  - https://pt.indeed.com/career/auxiliar-de-pedreiro/salaries
  - https://2-work.pt/wp-content/uploads/2026/01/Precario-2Work.pdf
- **data da fonte:** —
- **confiança:** sem fonte — validar
- **notas:** SEM FONTE de preço cobrado — validar. Só há salários/anúncios (NÃO são preços de serviço): Indeed ~1.178 €/mês (auxiliar de pedreiro); anúncios 920–1.200 €/mês; um anúncio em Lisboa 60 €/dia; 2Work tem tabela de faturação em PDF mas o valor do servente não foi legível. Não derivado.

### Caixilharia (fornecimento e instalação)

- **chave:** `caixilharia`  |  **categoria:** Caixilharia  |  **unidade:** m²
- **sinónimos:** caixilho; janela; esquadria (BR); alumínio; PVC; janelas; vãos; porta-janela
- **preços (€ sem IVA):** mínimo 120 / justo 160 / premium 235
- **inclui material:** com material (fornecimento e instalação)
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/instalacao-de-janela
  - https://www.habitissimo.pt/orcamentos/caixilharia-aluminio
  - https://www.habitissimo.pt/orcamentos/caixilharia-pvc
- **data da fonte:** 10/06/2026/2026 (Habitissimo)
- **confiança:** média
- **notas:** Habitissimo: troca de janelas 120–200 €/m² (mão de obra 25–35% do total); alumínio média 145 €/m²; PVC média 235 €/m². Mín 120 / justo 160 (ponto médio 120–200; DERIVADO) / prem 235 (PVC). Para só mão de obra usar 'substituição_janela'.

### Remodelação completa de casa de banho (vg, só mão de obra)

- **chave:** `remodelacao_casa_banho_completa`  |  **categoria:** Remodelação  |  **unidade:** vg
- **sinónimos:** remodelar WC; reforma de banheiro (BR); casa de banho chave na mão; obra de WC
- **preços (€ sem IVA):** mínimo — / justo — / premium —  — **sem fonte — validar**
- **inclui material:** sem fonte de mão de obra isolada
- **fonte(s):**
  - https://www.habitissimo.pt/orcamentos/remodelacao-casa-de-banho
  - https://vintageobras.pt/tabela-precos-construcao/
- **data da fonte:** —
- **confiança:** sem fonte — validar
- **notas:** SEM FONTE de mão de obra isolada — validar. Só há totais com material: Habitissimo 950–1.500 €/m² (média 1.225; Lisboa 600–3.000, Porto 500–3.000 em exemplos); Vintage Obras 5.500–11.000 € + IVA para 4–6 m². Não se deriva mão de obra. Alternativa na app: somar as linhas (demolição, loiça, base de duche, azulejo, pavimento, canalização, elétrica).
