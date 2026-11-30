# Tabela de referência v1 — Obra Certa · Orçamentos por Voz (Portugal)

**Data de referência:** 30/11/2026 · **Ficheiro de dados:** `tabela-referencia-v1.csv` (87 serviços, 30 de lançamento)
**Âmbito:** só **mão de obra**, em **€ sem IVA**, **sem material**. O PDF do orçamento diz «não inclui material»; por isso nenhum preço desta tabela inclui materiais, andaimes ou contentores (o contentor é uma linha à parte, marcada como «não é mão de obra»).

---

## 1. Método (resumo)

Fonte dos dados: os quatro CSV de pontos da varredura (`pesquisa/pontos-*.csv`, 891 valores) e o `pesquisa/METODO.md`. **Recalculei tudo a partir dos pontos**, com regras únicas para os quatro ofícios. Não copiei as propostas dos investigadores; onde o resultado difere, a razão está na secção 9 (auditoria).

1. **Pontos válidos:** só mão de obra, sem IVA, datados de 2023 em diante. Páginas sem data entram (é o caso de várias tabelas de empresa, Zaask e tópicos do Fórum) e ficam assinaladas em `lacunas-v1.md`; tudo o que tem data anterior a 2023 sai (a mão de obra subiu 7–8% ao ano, segundo o ICCHN). Cada extremo de um intervalo publicado conta como um ponto (regra do `METODO.md`).
2. **Material «desconhecido»:** entra só quando a fonte apresenta o valor como preço do serviço e o material é pequeno ou fornecido à parte (pintura, montagens, instalação de loiça, desentupimentos, limpeza). Fica **fora** quando o material pesa e a fonte não o separa (rebocos, alvenaria, impermeabilização, capoto, coberturas). Esta regra é a mesma nos quatro ofícios; antes, o pedreiro excluía estes pontos e a pintura usava-os.
3. **IVA (regra única):** divido por 1,23 **só quando a própria fonte diz que o preço tem IVA** (página de loiça sanitária do Habitissimo; Loja do Gás, Pichelaria Antas, Venser, empresa de Trás-os-Montes) **e** nos preços de retalho ao consumidor (Worten Resolve, Leroy Merlin), que por lei são afixados com IVA. As restantes páginas do Habitissimo não falam de IVA (confirmei na página de pintura, 30/11/2026) e ficam como sem IVA, tal como nos outros ofícios. Consequência: o investigador de instalações tinha razão na página de loiça; o rascunho estava errado (sanita 35 € passa a 28,46 € sem IVA). Se se vier a provar que **todos** os guias do Habitissimo têm IVA, os pontos desse site descem 19%.
4. **CYPE (Gerador de Preços):** entra como **uma fonte**. Quando há variantes, contam o menor e o maior valor, como um intervalo publicado. As fichas com a **taxa horária antiga** (cerca de 16–20 €/h, contra 27 €/h na base atual) ficam **fora** do cálculo porque saem cerca de 40% abaixo; são citadas em nota. Os custos horários da CYPE (com encargos) nunca entram como preço cobrado à hora.
5. **Percentis:** mínimo = P20, justo = mediana, premium = P80 (interpolação linear). Arredondamento: a 0,50 € abaixo de 20 €, a 1 € entre 20 e 100 €, a 5 € acima de 100 €.
6. **Casos-limite (regras fixas, não opinião):**
   - com só **2 pontos**, mínimo e premium são os próprios pontos (a interpolação daria um intervalo falsamente estreito);
   - se, depois de arredondar, P20 ou P80 coincidem com a mediana, uso o menor ou o maior ponto observado;
   - um único desvio de juízo: `barramento_parede` (ver secção 9).
7. **Fontes independentes:** conto por grupo e não por página. Obras em Casa Porto e Lisboa = 1 fonte; Fixo.pt que cita a Fixando = Fixando; chamaovizinho conta à parte só quando os valores diferem da Prummo (no canalizador à hora e na tomada é cópia e sai).
8. **Confiança:** **alta** = 4+ fontes independentes de 2+ tipos e P20 ≥ 0,7 × mediana e P80 ≤ 1,3 × mediana (o «±30%» do método); **média** = 3+ fontes (ou 4+ com dispersão maior); **baixa** = 2 fontes, valores derivados ou pontos de âmbito aproximado; **sem fonte** = menos de 2 fontes válidas, e então **os preços ficam vazios** (a app mostra «sem referência, defina o seu preço»). Apliquei o critério de dispersão de forma estrita nos quatro ofícios; por isso há menos «alta» do que nas propostas dos investigadores.
9. **Mão de obra à hora e ao dia (dois mercados):** juntei trabalhador por conta própria, trabalho temporário e tabelas de empresa na mesma distribuição. O P20 fica no preço do independente e o P80 no da empresa; a `nota_curta` explica isso ao utilizador.
10. **Unidades:** as que o profissional usa ao telefone (m², m, un, hora, dia, vg). Retirei tubagem por metro e cabos por metro (o mercado não quota assim; só a CYPE tinha valor), bancada por m² (1 fonte), carga manual de entulho por m³ (só proxies CYPE) e «caixilharia» por m² do rascunho (era com material).

---

## 2. Tabela (€ sem IVA, só mão de obra)

L = lançamento (top 30). Fontes = fontes independentes. Os valores com cêntimos usam vírgula; no CSV usam ponto.

| chave | serviço | un | mínimo | justo | premium | confiança | fontes | L |
|---|---|---|---:|---:|---:|---|---:|---|
| **Pintura** | | | | | | | | |
| `pintura_interior_paredes` | Pintura interior de paredes (2 demãos) | m² | 5 | 7 | 8,5 | alta | 10 | **sim** |
| `pintura_teto` | Pintura de tetos | m² | 7 | 8 | 14,5 | média | 5 | **sim** |
| `pintura_fachada` | Pintura exterior de fachada / muros | m² | 6 | 7 | 11 | média | 3 | **sim** |
| `barramento_parede` | Preparação e barramento de paredes | m² | 3 | 5,5 | 8 | baixa | 3 | **sim** |
| `pintura_porta` | Pintura de porta interior (2 faces) | un | 40 | 60 | 115 | média | 4 | não |
| `pintura_janela` | Pintura de janela / caixilho | un | 40 | 48 | 72 | baixa | 2 | não |
| `envernizamento_madeira` | Envernizamento de madeira (portas, janelas) | m² | 9,5 | 10 | 12 | baixa | 2 | não |
| `pintura_grades_ferro` | Pintura de grades / portões de ferro | m² |  |  |  | sem fonte | 1 | não |
| `tratamento_humidades` | Tratamento de bolor / humidade antes de pintar | m² |  |  |  | sem fonte | 1 | não |
| `reparacao_fissuras` | Reparação de fissuras | m |  |  |  | sem fonte | 1 | não |
| **Estuques e gesso cartonado** | | | | | | | | |
| `estuque_projetado` | Estuque / gesso projetado | m² | 8,5 | 10 | 14,5 | média | 3 | **sim** |
| `estuque_tradicional` | Estuque tradicional (cal, escaiola, decorativo) | m² | 15 | 20 | 27 | baixa | 2 | não |
| `gesso_cartonado_parede` | Parede / divisória de pladur (só montagem) | m² | 10 | 14 | 19 | média | 7 | **sim** |
| `gesso_cartonado_teto` | Teto falso de pladur (só montagem) | m² | 10 | 12 | 14 | alta | 5 | **sim** |
| `sanca_gesso` | Sanca / moldura de gesso | m | 8,5 | 15 | 24 | baixa | 2 | não |
| **Alvenaria e rebocos** | | | | | | | | |
| `reboco_interior` | Reboco interior | m² | 9,5 | 13,5 | 15 | média | 4 | **sim** |
| `reboco_exterior` | Reboco exterior / fachada | m² | 12 | 13,5 | 15 | média | 3 | **sim** |
| `chapisco` | Chapisco | m² |  |  |  | sem fonte | 0 | não |
| `levantar_parede_tijolo_11` | Levantar parede de tijolo de 11 cm | m² | 14 | 17,5 | 22 | média | 3 | **sim** |
| `levantar_parede_tijolo_15` | Levantar parede de tijolo de 15 cm | m² | 17 | 21 | 27 | baixa | 0 | não |
| `parede_bloco` | Levantar parede de bloco de cimento | m² | 20 | 25 | 32 | baixa | 0 | não |
| `abertura_rocos` | Abertura de roços | m | 7,5 | 10 | 13 | baixa | 2 | **sim** |
| `abertura_vao_parede` | Abertura de vão em parede não estrutural | un |  |  |  | sem fonte | 1 | não |
| `betonilha_regularizacao` | Betonilha / regularização de pavimento | m² |  |  |  | sem fonte | 1 | não |
| `massame_betao` | Massame de betão | m² |  |  |  | sem fonte | 0 | não |
| `muro_vedacao` | Muro de vedação em blocos (só levantar) | m² | 14,5 | 15 | 15 | baixa | 2 | não |
| **Demolições** | | | | | | | | |
| `picagem_reboco` | Picar reboco | m² | 9,5 | 12 | 16,5 | média | 3 | **sim** |
| `demolicao_parede_tijolo` | Demolição de parede de tijolo (não estrutural) | m² | 15,5 | 20 | 33 | média | 5 | **sim** |
| `remocao_azulejo` | Remoção de azulejo / mosaico | m² | 12 | 13 | 13 | baixa | 2 | **sim** |
| `remocao_pavimento_ceramico` | Remoção de pavimento cerâmico | m² | 10 | 14,5 | 15,5 | baixa | 2 | não |
| `remocao_betonilha` | Remoção de betonilha | m² |  |  |  | sem fonte | 1 | não |
| **Revestimentos e pavimentos** | | | | | | | | |
| `ceramico_pavimento` | Assentamento de cerâmico em pavimento | m² | 10 | 14 | 15,5 | alta | 5 | **sim** |
| `ceramico_grande_formato` | Assentamento de cerâmico de grande formato (60×120 ou maior) | m² | 12,5 | 16 | 20 | baixa | 2 | não |
| `azulejo_parede` | Assentamento de azulejo em parede | m² | 10,5 | 13 | 14 | alta | 5 | **sim** |
| `mosaico_hidraulico` | Assentamento de mosaico hidráulico | m² |  |  |  | sem fonte | 0 | não |
| `rejuntamento` | Rejuntamento / refazer juntas | m² |  |  |  | sem fonte | 0 | não |
| `pavimento_flutuante` | Colocação de pavimento flutuante / laminado | m² | 7 | 9 | 10,5 | média | 3 | **sim** |
| `vinilico_colocacao` | Colocação de pavimento vinílico (click) | m² | 7,5 | 10 | 15,5 | baixa | 2 | não |
| `rodape` | Colocação de rodapé | m | 4,5 | 10 | 15 | média | 6 | **sim** |
| `soalho_afagar_envernizar` | Afagamento e envernizamento de soalho | m² | 16 | 17,5 | 28 | média | 7 | não |
| `microcimento` | Aplicação de microcimento | m² |  |  |  | sem fonte | 1 | não |
| **Impermeabilização e coberturas** | | | | | | | | |
| `impermeabilizacao_terraco` | Impermeabilização de terraço / varanda | m² | 6,5 | 9 | 12 | média | 3 | **sim** |
| `impermeabilizacao_casa_banho` | Impermeabilização de casa de banho (antes do revestimento) | m² |  |  |  | sem fonte | 1 | não |
| `telhado_substituicao_telhas` | Telhado: substituição de telha | m² | 27 | 30 | 44 | média | 3 | não |
| `reparacao_telhado` | Telhado: reparação pontual (até ~20 telhas) | vg | 120 | 150 | 380 | média | 4 | não |
| `telhado_revisao_geral` | Telhado: revisão geral com impermeabilização | m² | 18 | 22 | 27 | baixa | 3 | não |
| `telhado_limpeza` | Telhado: limpeza | m² | 4 | 7,5 | 10 | média | 5 | não |
| `caleira_instalacao` | Caleiras: instalação / substituição | m |  |  |  | sem fonte | 1 | não |
| `caleira_limpeza` | Caleiras: limpeza | m | 5,5 | 6,5 | 7 | baixa | 2 | não |
| **Isolamento** | | | | | | | | |
| `etics_capoto` | ETICS / capoto (só aplicação) | m² | 21 | 28 | 35 | média | 3 | **sim** |
| `isolamento_cobertura` | Isolamento de cobertura / sótão | m² | 7,5 | 15 | 21 | baixa | 2 | não |
| **Canalização** | | | | | | | | |
| `ponto_agua` | Ponto de água ou esgoto | un | 96 | 98 | 100 | baixa | 2 | **sim** |
| `reparacao_fuga` | Reparação de fuga / autoclismo | vg |  |  |  | sem fonte | 0 | não |
| `desentupimento` | Desentupimento simples (lavatório, pia, ralo, sifão) | un | 50 | 90 | 125 | média | 8 | não |
| `desentupimento_sanita` | Desentupimento de sanita | un | 56 | 80 | 150 | média | 4 | não |
| `desentupimento_coluna` | Desentupimento de coluna de prédio | un | 150 | 250 | 370 | baixa | 2 | não |
| `substituicao_loica_sanitaria` | Instalação / substituição de sanita | un | 41 | 65 | 115 | média | 8 | **sim** |
| `instalacao_lavatorio` | Instalação de lavatório | un | 35 | 50 | 72 | média | 5 | **sim** |
| `instalacao_bide` | Instalação de bidé | un | 27 | 31 | 42 | média | 3 | não |
| `base_duche` | Instalação de base de duche | un | 68 | 81 | 99 | média | 3 | **sim** |
| `instalacao_banheira` | Instalação de banheira | un | 38 | 44 | 50 | baixa | 2 | não |
| `movel_casa_banho` | Montagem de móvel de casa de banho | un | 36 | 49 | 62 | média | 3 | não |
| `torneira_misturadora` | Instalação de torneira / misturadora | un | 26 | 40 | 68 | média | 7 | não |
| `esquentador_instalacao` | Instalação de esquentador | un | 80 | 150 | 175 | média | 8 | não |
| `termoacumulador_instalacao` | Instalação de termoacumulador (até ~120 L) | un | 63 | 100 | 125 | média | 6 | não |
| `cilindro_instalacao` | Instalação de cilindro (acima de 120 L) | un | 140 | 175 | 240 | média | 3 | não |
| **Eletricidade** | | | | | | | | |
| `ponto_luz` | Ponto de luz | un | 24 | 35 | 43 | média | 4 | **sim** |
| `tomada` | Tomada ou interruptor (ponto novo ou substituição) | un | 35 | 45 | 60 | média | 6 | **sim** |
| `quadro_eletrico` | Substituição de quadro elétrico | un | 68 | 200 | 255 | média | 3 | **sim** |
| `candeeiro` | Instalação de candeeiro / luminária | un | 22 | 40 | 44 | média | 4 | não |
| `certificacao_eletrica` | Certificação / inspeção elétrica (T1/T2) | un | 98 | 150 | 225 | média | 4 | não |
| **Caixilharia e montagens** | | | | | | | | |
| `substituicao_janela` | Montagem / substituição de janela | un | 66 | 100 | 130 | média | 3 | **sim** |
| `porta_interior` | Montagem de porta interior (batente) | un |  |  |  | sem fonte | 1 | não |
| `cozinha_montagem` | Montagem de cozinha (por metro linear) | m | 51 | 65 | 69 | média | 3 | não |
| `bancada_colocacao` | Colocação de bancada de cozinha (~3,5 m) | un | 215 | 245 | 275 | baixa | 2 | não |
| **Mão de obra à hora e ao dia** | | | | | | | | |
| `pintor_hora` | Pintor à hora | hora | 11 | 15 | 15 | baixa | 2 | não |
| `pintor_dia` | Pintor ao dia (jorna) | dia | 84 | 90 | 115 | baixa | 2 | não |
| `mao_obra_pedreiro_hora` | Pedreiro / trolha à hora | hora | 12,5 | 15 | 29 | média | 6 | **sim** |
| `mao_obra_dia` | Pedreiro / trolha ao dia (jorna) | dia | 100 | 150 | 220 | média | 5 | **sim** |
| `servente_hora` | Servente / ajudante à hora | hora | 13,5 | 17,5 | 20 | média | 3 | não |
| `serventia_dia` | Servente / ajudante ao dia | dia | 100 | 120 | 145 | média | 3 | não |
| `ladrilhador_hora` | Ladrilhador à hora | hora | 9,5 | 13,5 | 15,5 | baixa | 2 | não |
| `canalizador_hora` | Canalizador / picheleiro à hora | hora | 19 | 23 | 51 | média | 6 | não |
| `eletricista_hora` | Eletricista à hora | hora | 22 | 30 | 46 | média | 8 | não |
| **Geral** | | | | | | | | |
| `limpeza_final_obra` | Limpeza final de obra | m² | 3 | 4,5 | 6,5 | média | 7 | não |
| `deslocacao` | Deslocação / visita | un | 25 | 40 | 50 | média | 9 | não |
| **Outros custos (não é mão de obra)** | | | | | | | | |
| `remocao_entulho` | Contentor de entulho (NÃO é mão de obra) | vg | 170 | 190 | 220 | média | 3 | não |

**Totais:** 87 serviços (inclui 1 linha que não é mão de obra: contentor). Confiança: 4 alta · 45 média · 23 baixa · 15 sem fonte.
**Lançamento (30):** 4 alta · 22 média · 4 baixa · 0 sem fonte.

---

## 3. Conjunto de lançamento (30 serviços)

Parti do top 30 do `catalogo-regioes-vocabulario.md` (secção 1.3) e mudei três lugares:

| catálogo | decisão | porquê |
|---|---|---|
| `reparacao_fuga` | **fora** do lançamento, fica na tabela «sem fonte» | nenhum preço publicado; o mercado cobra à hora + deslocação. Os sinónimos («fuga», «autoclismo») ficam mapeados para a app sugerir `canalizador_hora` |
| `betonilha_regularizacao` | **fora**, «sem fonte» | só um proxy CYPE de cobertura; os preços de mercado (15–35 €/m²) não separam material |
| `mao_obra_dia` / `mao_obra_pedreiro_hora` | contam como **dois** lugares | são o recurso quando o profissional diz «à jorna» ou «à hora» |
| (novo) `instalacao_lavatorio` | **entra** | alta procura em remodelação de casa de banho e 5 fontes |
| `substituicao_loica_sanitaria` | mantém a chave do rascunho, mas o preço passa a ser **por sanita** | as fontes dão preços diferentes para sanita, lavatório e bidé |
| `ponto_luz_tomada` (rascunho) | separado em `ponto_luz` e `tomada` (esta inclui interruptor) | as fontes dão o mesmo preço a tomada e interruptor, mas não a ponto de luz |
| `ponto_agua` | inclui **ponto de esgoto** | a única fonte de esgoto (Zaask) dá o mesmo valor «cada» para os dois |

Lista final, por ofício:
- **Pintura (4):** pintura_interior_paredes, pintura_teto, pintura_fachada, barramento_parede
- **Estuques e pladur (3):** estuque_projetado, gesso_cartonado_parede, gesso_cartonado_teto
- **Alvenaria, rebocos e demolições (7):** reboco_interior, reboco_exterior, levantar_parede_tijolo_11, abertura_rocos, picagem_reboco, demolicao_parede_tijolo, remocao_azulejo
- **Revestimentos e pavimentos (4):** ceramico_pavimento, azulejo_parede, pavimento_flutuante, rodape
- **Impermeabilização e isolamento (2):** impermeabilizacao_terraco, etics_capoto
- **Canalização (4):** ponto_agua, substituicao_loica_sanitaria, instalacao_lavatorio, base_duche
- **Eletricidade (3):** ponto_luz, tomada, quadro_eletrico
- **Caixilharia (1):** substituicao_janela
- **À hora / ao dia (2):** mao_obra_pedreiro_hora, mao_obra_dia

Para a primeira atualização (procura forte, dados já razoáveis): `reparacao_telhado`, `desentupimento`, `termoacumulador_instalacao`, `esquentador_instalacao`, `torneira_misturadora`, `canalizador_hora`, `eletricista_hora`, `deslocacao` e o contentor (`remocao_entulho`) como linha de «outros custos».

---

## 4. Notas por categoria

**Pintura.** É o ofício com mais dados: `pintura_interior_paredes` tem 10 fontes e 25 pontos (alta). O teto custa pouco mais do que a parede na mediana (8 contra 7), mas tem cauda alta (P80 14,50). A fachada exclui tinta e andaimes; «pintar o muro» foi fundido nesta linha porque só havia um ponto próprio (5,50, perto do mínimo). Portas e janelas por unidade têm dispersão muito grande e quase nunca separam material: ficam fora do lançamento. Barramento: ver secção 9.

**Estuques e gesso cartonado.** O pladur muda muito face ao rascunho porque o rascunho tinha preços **com placas e perfis**. Só montagem: parede 10 / 14 / 19 €/m², teto 10 / 12 / 14 €/m² (alta, 5 fontes). Estuque projetado 8,50 / 10 / 14,50 (média).

**Alvenaria e rebocos.** Os guias de consumo (Habitissimo, Portal do Profissional) dão reboco a 15–35 €/m² mas não separam a argamassa; ficaram fora. Com preços só de mão de obra (tabelas de empresa, Bluepeak, Fórum, CYPE) o reboco interior fica em 9,50 / 13,50 / 15. O valor da CYPE (24,33) é o custo de uma equipa de três com encargos; fica acima do P80 e não puxa o premium. Tijolo de 15 e bloco são **derivados** do tijolo de 11 com as razões dos preços Quantobra com material (×1,2 e ×1,19): confiança baixa e fora do lançamento. Chapisco não tem preço próprio em Portugal: vem incluído no reboco.

**Demolições.** Sempre **sem entulho** (o contentor é linha à parte). Demolição de parede 15,50 / 20 / 33 (5 fontes, média). Remoção de azulejo só tem 2 fontes (12 / 13 / 13): premium igual ao justo porque não há nenhum ponto acima de 13.

**Revestimentos e pavimentos.** Cerâmico no chão 10 / 14 / 15,50 e azulejo na parede 10,50 / 13 / 14 têm confiança alta. Flutuante 7 / 9 / 10,50 (média). Rodapé 4,50 / 10 / 15 €/m. Mosaico hidráulico e rejuntamento ficam sem preço (não há mão de obra isolada). Microcimento fica «sem fonte»: os três pontos dos investigadores vêm todos de uma ficha CYPE (43,92 €/m²).

**Impermeabilização, coberturas e isolamento.** O rascunho tinha impermeabilização de terraço e ETICS **com material**. Só aplicação: terraço 6,50 / 9 / 12 €/m², ETICS 21 / 28 / 35 €/m² (sem andaimes, que somam 10–20%). Telhado: reparação pontual por intervenção 120 / 150 / 380 € (a telha custa pouco, por isso os totais são quase só mão de obra). Revisão geral passa a baixa porque os valores incluem tinta impermeabilizante.

**Canalização.** Ponto de água é a lacuna mais séria: só 2 fontes (Zaask 100 €, CYPE derivado 95,62 €). Fica no lançamento com confiança baixa e aviso. Sanita 41 / 65 / 115 € (8 fontes, mas duas realidades: guias e CYPE a 30–50 €, plataformas de serviço a 95–150 €). Base de duche 68 / 81 / 99 €; o rascunho (100 / 220 / 400) usava valores contraditórios do Habitissimo que incluem material ou impermeabilização.

**Eletricidade.** Ponto de luz 24 / 35 / 43 €; tomada ou interruptor 35 / 45 / 60 € (excluí os 4–10 € da CYPE e do Habitissimo, que são só troca de mecanismo; a nota avisa). Quadro elétrico 68 / 200 / 255 € (média, dispersão enorme: só mão de obra, sem quadro nem disjuntores).

**Caixilharia e montagens.** Janela 66 / 100 / 130 € por unidade de tamanho corrente. Porta interior fica «sem fonte» (só o Habitissimo, 200 €; a CYPE tem base antiga).

**À hora e ao dia.** Pedreiro à hora 12,50 / 15 / 29 € e ao dia 100 / 150 / 220 €: o mínimo é o independente e o premium a empresa. Canalizador 19 / 23 / 51 €/h, eletricista 22 / 30 / 46 €/h. **Trabalho à hora ou ao dia não é empreitada** e não enquadra o IVA a 6% (secção 6).

**Contentor de entulho.** 170 / 190 / 220 € por contentor de ~6 m³ (aluguer, transporte e deposição). **Não é mão de obra**: a app deve mostrá-lo como «outros custos», fora do total de mão de obra, ou avisar que contradiz o «não inclui material».

---

## 5. Fatores regionais — decisão

**Decisão:** a tabela é **base nacional = 1,00**. A app oferece multiplicadores **opcionais e editáveis**, desligados por defeito. O profissional liga o da sua zona ou escreve o seu.

| zona | fator sugerido | evidência (fontes independentes) | confiança |
|---|---:|---|---|
| Lisboa (Grande Lisboa) | **1,15** | Quantobra +10–15%; Prummo +20–35% (Lisboa e Porto); Pinturas Portugal +15–25%; casaslsf +10–15%; Grupo BDP +10–15% (telhados); Habitissimo telhas Lisboa/Porto +15%; Obras em Casa Lisboa/Porto +8% a +33% conforme o item | média |
| Porto (Grande Porto) | **1,05** | sinais contrários: Obras em Casa cobra menos no Porto do que em Lisboa, mas mais na pintura (5,75 contra 5,00); Fixando dá canalizador no Porto 15–20 €/h contra 35–90 em Lisboa, e ladrilhador no Porto 16–20 contra 12–15; Habitissimo pintura Porto ~10% abaixo de Lisboa | baixa |
| Algarve | **1,10** | RenovAlgarve +15–20% (empreiteiro, interessado); casaslsf +10–15%; Quantobra +10–15%; Fórum: capoto 55–60 € (subempreiteiro) | baixa |
| Interior (Norte, Centro, Alentejo) | **0,90** | Quantobra −10–15%; casaslsf −5% a −10% (Norte e interior); Habitissimo rodapé Braga/Coimbra abaixo de Lisboa | baixa |
| Norte litoral (fora do Porto), Centro litoral | **1,00** | sem diferença consistente | sem dado |
| Madeira e Açores | **1,00** + aviso «preço de referência continental» | só notícias de falta de mão de obra; nenhum preço | sem dado |

Porque não aplicar fatores por defeito: (1) não há dado oficial de mão de obra por região (o ICCHN do INE é só do Continente); (2) muitos guias copiam-se entre si (Prummo, Fixo, Pinturas Portugal); (3) os pontos de Lisboa e Porto já estão dentro da base nacional, por isso a base não é «interior». Rever com os orçamentos reais dos utilizadores ao fim de 3 meses (mediana por distrito, mínimo 30 orçamentos por zona).

---

## 6. IVA e regras fiscais que a app tem de suportar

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

## 7. Serviços de lançamento com confiança baixa

| chave | valores | o que falta |
|---|---|---|
| `ponto_agua` | 96 / 98 / 100 € | só 2 fontes (Zaask, página antiga e ambígua; CYPE derivado de uma casa de banho dividida por 4 aparelhos). Nenhum canalizador português publica preço por ponto. Falta: 3+ tabelas de canalizadores ou mapas de quantidades com «ponto de água» e «ponto de esgoto» à unidade |
| `barramento_parede` | 3 / 5,50 / 8 €/m² | os pontos são de «preparação» (lixar, tapar, remover tinta), não de barramento completo em 2 demãos. Falta: preço por m² de barramento só mão de obra |
| `abertura_rocos` | 7,50 / 10 / 13 €/m | 2 fontes (CYPE e Obras em Casa Porto). Falta: tabelas de empresas e eletricistas/canalizadores que cobrem roço por metro |
| `remocao_azulejo` | 12 / 13 / 13 €/m² | 2 fontes (Obras em Casa, Habitissimo citado no rascunho e não reaberto). Falta: 2+ fontes e um valor alto (azulejo antigo sobre argamassa grossa) |

As instruções detalhadas para fechar estas lacunas estão em `lacunas-v1.md`.

---

## 8. Diferenças face ao rascunho (`tabela-referencia-rascunho.md`)

| chave | rascunho (mín / justo / prem) | v1 (mín / justo / prem) | justo | porquê |
|---|---|---|---:|---|
| `impermeabilizacao_terraco` | 35 / 52,50 / 70 | 6,50 / 9 / 12 | −83% | o rascunho usava totais **com tela/membrana**; a v1 é só aplicação |
| `pintura_fachada` | 10 / 20 / 35 | 6 / 7 / 11 | −65% | o rascunho misturava preços com tinta e andaime (Habitissimo 20 com material) |
| `base_duche` | 100 / 220 / 400 | 68 / 81 / 99 | −63% | o rascunho usava valores contraditórios do Habitissimo (400/750) que incluem material; 100 € tinha IVA (81,30 sem IVA) |
| `gesso_cartonado_teto` | 22,47 / 28,02 / 54 | 10 / 12 / 14 | −57% | rascunho **com material**; v1 só montagem (5 fontes, alta) |
| `etics_capoto` | 40 / 65 / 80 | 21 / 28 / 35 | −57% | rascunho com sistema completo (placas, rede, argamassas) |
| `gesso_cartonado_parede` | 20 / 32 / 45 | 10 / 14 / 19 | −56% | rascunho provavelmente com material; v1 só montagem (7 fontes) |
| `demolicao_parede_tijolo` | 25 / 41 / 60 | 15,50 / 20 / 33 | −51% | o rascunho incluía entulho (Vintage) e médias do Habitissimo sem separação |
| `levantar_parede_tijolo_11` | 20 / 32,50 / 45 | 14 / 17,50 / 22 | −46% | idem: guias sem separar tijolo e argamassa ficaram fora |
| `reboco_interior` | 15 / 22 / 30 | 9,50 / 13,50 / 15 | −39% | o 22 vinha do Habitissimo, que não separa a argamassa |
| `reboco_exterior` | 18 / 22,50 / 28 | 12 / 13,50 / 15 | −40% | idem |
| `rodape` | 7,15 / 16 / 23 | 4,50 / 10 / 15 | −38% | rascunho com material |
| `pintura_teto` | 8 / 12 / 18 | 7 / 8 / 14,50 | −33% | mais fontes de só mão de obra |
| `estuque_projetado` | 10 / 12,50 / 15 | 8,50 / 10 / 14,50 | −20% | mais fontes |
| `pintura_interior_paredes` | 5 / 8 / 15 | 5 / 7 / 8,50 | −13% | 10 fontes; o 15 era o topo de uma faixa com preparação |
| `pavimento_flutuante` | 8 / 10 / 15 | 7 / 9 / 10,50 | −10% | inclui CYPE e Obras em Casa |
| `quadro_eletrico` | 125 / 212,50 / 300 | 68 / 200 / 255 | −6% | só mão de obra (fora quadro e disjuntores) |
| `ceramico_pavimento` | 8 / 12 / 17 | 10 / 14 / 15,50 | +17% | Habitissimo (8) deixou de dominar o mínimo; 5 fontes |
| `azulejo_parede` | 8 / 10 / 13 | 10,50 / 13 / 14 | +30% | mais fontes (CYPE, Obras em Casa, casaslsf, Fórum) |
| `substituicao_loica_sanitaria` | 35 / 60 / 215 | 41 / 65 / 115 | +8% | agora por sanita; o 215 do rascunho incluía outros aparelhos |
| `substituicao_janela` | 75 / 90 / 150 | 66 / 100 / 130 | +11% | 3 fontes |
| `limpeza_final_obra` | 3,33 / 4 / 5 | 3 / 4,50 / 6,50 | +13% | 7 fontes |
| `mao_obra_dia` | 80 / 150 / 180 | 100 / 150 / 220 | 0% | premium passa a refletir empresa |
| `mao_obra_pedreiro_hora` | 7 / 10 / 15 | 12,50 / 15 / 29 | +50% | o rascunho só tinha guias de consumo; a v1 junta trabalho temporário e tabelas de empresa |
| `remocao_entulho` | 120 / 150 / 200 | 170 / 190 / 220 | +27% | fontes do contentor de 6 m³ |
| `remocao_azulejo` | 11 / 16 / 21 | 12 / 13 / 13 | −19% | o 21 (Vintage) incluía transporte e é antigo |
| `ponto_luz_tomada` | 15 / 35 / 60 | separado: `ponto_luz` 24 / 35 / 43; `tomada` 35 / 45 / 60 | — | dois serviços diferentes |
| `ponto_agua` | sem preço | 96 / 98 / 100 | — | 2 fontes; baixa |
| `serventia_dia` | sem preço | 100 / 120 / 145 | — | 2Work, AICCOPN com margem, Obras em Casa |
| `betonilha_regularizacao` | 9,50 / — / — | sem fonte | — | o 9,50 era um proxy de cobertura |
| `caixilharia` (m², com material) | 120 / 160 / 235 | **retirada** | — | não é mão de obra; duplicava `substituicao_janela` |
| `remodelacao_casa_banho_completa` | sem preço | **retirada** | — | orçar somando linhas |

**Cinco maiores mudanças e a razão comum:** impermeabilização de terraço (−83%), pintura de fachada (−65%), base de duche (−63%), pladur parede e teto (−56% / −57%) e ETICS (−57%). Em todos os casos o rascunho usava **preços com material** (ou com andaime/entulho) num orçamento que diz «não inclui material». Em sentido contrário, o **pedreiro à hora sobe 50%** porque o rascunho só via o preço do trabalhador e não o da empresa.

---

## 9. Auditoria: pontos usados, ajustes e exclusões por serviço

Valores em € sem IVA. «Fora» lista os pontos lidos mas não usados (o motivo completo está no CSV de pontos). Onde a minha proposta difere da do investigador, a razão é uma das regras da secção 1 (IVA, CYPE de base antiga, data anterior a 2023, contagem de fontes, material desconhecido, casos-limite).

**Desvios de juízo face à regra P20/mediana/P80:**
- `barramento_parede`: a mediana dos 5 pontos é 3 € porque três são limites inferiores iguais; uso como justo o ponto médio das faixas 3–8 publicadas por duas fontes (5,50) e baixo a confiança para «baixa» (os pontos são de preparação, não de barramento).
- `telhado_revisao_geral`: 3 fontes, mas os valores incluem tinta impermeabilizante: confiança baixa.

**Principais diferenças face às propostas dos investigadores:**
- `pintura_teto` 7 / 8 / 14,50 (investigador 7 / 9 / 13): incluí Homify e Obras em Casa (mesmo critério de «material desconhecido» que Prummo e Zaask) e tirei Pinturas Portugal (cópia da Prummo).
- `gesso_cartonado_parede` média (investigador alta): P20 10 está abaixo de 0,7 × 14.
- `etics_capoto` 21 / 28 / 35 (investigador 15 / 25 / 32): o ponto do Fórum de 2021 (12,50) sai por ser anterior a 2023.
- `caleira_limpeza` baixa (investigador alta): o Fórum de 2021 sai; ficam 2 fontes.
- `ladrilhador_hora`, `estuque_tradicional`, `remocao_pavimento_ceramico` e outros com 2 fontes passam a baixa pela contagem de fontes independentes.
- `instalacao_sanita` 41 / 65 / 115 (investigador 40 / 70 / 115): Worten dividido por 1,23 (preço de retalho com IVA).
- `tomada` 35 / 45 / 60 (investigador 22 / 45 / 60, alta): tirei CYPE e Habitissimo «desde 10» (só mecanismo); fundi interruptor; dispersão leva a média.
- `ponto_agua` 96 / 98 / 100 (investigador 75 / 95 / 115 «sem base estatística»): não invento a faixa de ±20%; uso os dois pontos observados e confiança baixa.
- `abertura_rocos` 7,50 / 10 / 13 (investigador 6,50 / 8,50 / 12): a CYPE conta como uma fonte (menor e maior variante), não como três pontos.
- `servente_hora` 13,50 / 17,50 / 20 (investigador 11,75 / 14,85 / 20): o custo AICCOPN sem margem (11,88) não é preço cobrado.
- `porta_interior`, `microcimento`, `impermeabilizacao_casa_banho`, `remocao_betonilha`, `pintura_grades_ferro`, `tratamento_humidades`: passam a «sem fonte» (1 fonte válida; o resto eram derivações ou CYPE de base antiga).

**Pontos usados por serviço:**

- `pintura_interior_paredes`: pontos [5, 3, 8, 5, 15, 4, 16, 7, 4, 8, 5, 8, 6, 9, 7, 8, 8, 8,75, 8,5, 5, 5,75, 9, 6, 5,77, 6,97]; fora: POM 9–12 (inclui reparações); Fórum 2019 (antigo); Santander, Bluepeak, Portal, Fixhome (material não indicado ou só resumo).
- `pintura_teto`: pontos [7, 10, 8, 18, 8, 14, 7, 15, 5,75]; fora: Pinturas Portugal 8–18 (replica a Prummo, não independente); totais com tinta.
- `pintura_fachada`: pontos [7, 7,25, 5,5, 8, 14, 12, 5]; fora: CYPE RFP010 3,40 (base horária antiga); Prummo/Portal 12–35, Bluepeak e Juntos por Portugal (incluem andaime ou tinta).
- `barramento_parede`: pontos [3, 8, 3, 3, 8]; ajuste: justo: mediana (3) puxada por limites inferiores repetidos; justo = ponto médio das faixas 3–8 de duas fontes; fora: Zaask 9–16, Quina 12–25 e Vintage (material incluído ou não indicado); Habitissimo 7 €/h (outra unidade).
- `pintura_porta`: pontos [60, 60, 120, 60, 150, 40, 90]; ajuste: P20 = mediana: mínimo = menor ponto; fora: Fórum (sem data); totais com material (Vintage, Obras em Casa, Habitissimo 210).
- `pintura_janela`: pontos [47,5, 35, 60, 75, 40, 40, 90]; fora: RenovAlgarve (com material).
- `envernizamento_madeira`: pontos [9,56, 9,86, 10, 15]; fora: Fórum (soalho, sem data); preços por porta com material.
- `pintura_grades_ferro`: pontos [19,16]; fora: Fórum 2012; Obras em Casa 9 e Habitissimo (provável com material).
- `tratamento_humidades`: pontos [8,3, 7]; fora: Fixhome 10–28 (inclui produto); Habitissimo 25 (página contraditória); CYPE RLT005 (reabilitação profunda, base antiga).
- `reparacao_fissuras`: pontos [5,36]; fora: Habitissimo por fissura (outra unidade).
- `estuque_projetado`: pontos [8, 12, 10, 15, 9,73, 8, 20]; fora: Vintage 14 (com material).
- `estuque_tradicional`: pontos [20, 25, 15, 15, 33,53]; fora: Zaask escaiola e Habitissimo 9–16 (com material); Bluepeak (mistura reboco).
- `gesso_cartonado_parede`: pontos [8, 14, 8, 20, 10, 20, 12, 14, 16,84, 19,08, 10]; fora: LinkedIn 10,50 (antigo); Shinerepair 10–45 (página não abriu); totais com material.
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
- `pavimento_flutuante`: pontos [8, 10, 4,89, 11]
- `vinilico_colocacao`: pontos [6, 10, 18, 8, 15]; fora: obrapro 35 (inclui preparação); Lisboa 25 (fator regional); totais com material.
- `rodape`: pontos [5, 10, 15, 10, 10, 6,75, 10, 2,76, 3,3]; ajuste: P80 = mediana: premium = maior ponto; fora: Habitissimo 20 (página incoerente); totais com material.
- `soalho_afagar_envernizar`: pontos [28, 28, 36, 15, 15, 17,5, 17,5, 17,18]; fora: Parquet Lisboa 20 (só afagar); fóruns antigos.
- `microcimento`: pontos [43,92, 46,33, 53,83]
- `impermeabilizacao_terraco`: pontos [6,48, 10,32, 25, 4, 12, 7,75]; fora: Totais com material (Prummo, Zaask, Habitissimo 52,50, fórum).
- `impermeabilizacao_casa_banho`: pontos [7,5, 27,5]
- `telhado_substituicao_telhas`: pontos [30, 60, 15, 40, 30]; fora: CYPE 67,26 (cobertura completa); totais 70–190.
- `reparacao_telhado`: pontos [50, 130, 150, 150, 300, 300, 700, 100, 500]
- `telhado_revisao_geral`: pontos [15, 30, 25, 20]
- `telhado_limpeza`: pontos [4, 10, 5, 10, 4, 10, 3,9, 15]
- `caleira_instalacao`: pontos [20]
- `caleira_limpeza`: pontos [7,21, 4,86, 6, 7]; fora: Fórum 2021 (antigo).
- `etics_capoto`: pontos [25, 15, 30, 41,33]; fora: Fórum 2017 e 2021 (antigos); Habitissimo 8 (unidade incoerente); totais 40–105.
- `isolamento_cobertura`: pontos [2,82, 15, 25]
- `ponto_agua`: pontos [100, 95,62]; ajuste: 2 pontos: mínimo e premium = os próprios pontos
- `reparacao_fuga`: pontos []
- `desentupimento`: pontos [50, 100, 60, 120, 125, 80, 180, 60, 150, 40, 90, 35, 30, 60, 100, 50, 90, 130, 295]
- `desentupimento_sanita`: pontos [80, 150, 20, 60, 50, 70, 150, 150, 375]
- `desentupimento_coluna`: pontos [150, 400, 150, 350]
- `substituicao_loica_sanitaria`: pontos [28,46, 105, 95, 48,77, 80, 150, 150, 50, 38,12, 42,08]; fora: Prummo 400 (pode incluir aparelho); Worten 85,99 (inclui remoção); totais com material.
- `instalacao_lavatorio`: pontos [24,39, 50, 75, 30,86, 50, 60, 120]
- `instalacao_bide`: pontos [24,39, 30,97, 50]
- `base_duche`: pontos [81,3, 50, 125, 80]; fora: Habitissimo 400/750 (página contraditória); Habitissimo 150 (duche completo, outro âmbito).
- `instalacao_banheira`: pontos [38,12, 50]; ajuste: 2 pontos: mínimo e premium = os próprios pontos; fora: Habitissimo 75 (hidromassagem).
- `movel_casa_banho`: pontos [56,9, 40,65, 70, 27,83]
- `torneira_misturadora`: pontos [14,03, 40, 80, 30, 20,33, 60, 120, 40, 40]; fora: Prummo 100–250 e Bluepeak 50–120 (incluem peça).
- `esquentador_instalacao`: pontos [80, 160, 120, 250, 78, 80, 180, 56,1, 150, 150, 150, 300]; fora: Bluepeak e chamaovizinho 400 (incluem caldeira ou material).
- `termoacumulador_instalacao`: pontos [60, 120, 100, 150, 60, 64,23, 80, 100, 100, 220]; fora: CYPE 34,67 (base horária antiga); Quina (com material).
- `cilindro_instalacao`: pontos [199,63, 121,14, 150, 300]; fora: Cantinho do Emprego (genérico esquentador/termoacumulador).
- `ponto_luz`: pontos [40, 35, 55, 15, 25,78]; fora: Porto 70–140 (inclui material); Fórum 2022 (antigo).
- `tomada`: pontos [40, 64, 50, 30, 70, 35, 55, 35]; fora: CYPE 4–7 e Habitissimo «desde 10» (só troca de mecanismo); Porto (inclui material); Prummo 120; chamaovizinho (cópia).
- `quadro_eletrico`: pontos [70, 200, 250, 60, 280]; fora: Valores 240–1500 com quadro e disjuntores incluídos.
- `candeeiro`: pontos [30, 50, 40, 45, 20, 40, 13,66]; fora: Porto 70–140 (com material e deslocação).
- `certificacao_eletrica`: pontos [150, 90, 120, 220, 150, 400, 80, 150, 100, 250]
- `substituicao_janela`: pontos [70, 100, 100, 250, 51,72]
- `porta_interior`: pontos [200]; fora: CYPE 30,66 (base antiga, só fixar aro e porta); Habitissimo 400 (porta de correr).
- `cozinha_montagem`: pontos [49, 59, 69, 109, 40, 65, 67,88]; fora: Zaask 45 (empreitada multiofício).
- `bancada_colocacao`: pontos [216,78, 275]; ajuste: 2 pontos: mínimo e premium = os próprios pontos; fora: Silestone 2016 (antigo); Habitissimo 150 (com material).
- `pintor_hora`: pontos [15, 15, 8]
- `pintor_dia`: pontos [80, 130, 90]
- `mao_obra_pedreiro_hora`: pontos [7, 15, 15, 13,75, 12, 13,13, 11,74, 25,5, 30,5, 18,75, 35, 18,4, 31,4]; fora: CYPE 27,28 (custo com encargos); AICCOPN (mapeamento incerto); Fórum 2011; MPK.
- `mao_obra_dia`: pontos [80, 120, 180, 150, 280, 105,04, 93,92, 204, 244]; fora: CYPE 218 (custo); anúncio de emprego 60 (salário); Fórum 2011; Bluepeak (estucador).
- `servente_hora`: pontos [11,28, 14,85, 20, 20]; fora: AICCOPN 11,88 (custo sem margem); CYPE 26,63 (custo); salários de anúncios; MPK; Fórum 2011.
- `serventia_dia`: pontos [90,24, 118,8, 160]; fora: AICCOPN 95 (custo sem margem); salários (OLX 60, Indeed 53); MPK; Fórum 2011.
- `ladrilhador_hora`: pontos [8, 10, 15, 13,5, 18]; fora: CYPE 22,68 (custo com encargos).
- `canalizador_hora`: pontos [53, 21, 15, 20, 25, 20, 35, 80, 15, 30, 50, 70, 15, 20, 23]; fora: chamaovizinho (cópia da Prummo); Habitissimo 8 (inconsistente); urgências 65–70.
- `eletricista_hora`: pontos [24, 23,5, 21, 30, 20, 50, 30, 60, 15, 56,91, 25, 40, 35]; fora: eletricista-urgente 70 (urgência).
- `limpeza_final_obra`: pontos [2,5, 5, 4, 6, 5, 12, 3, 6, 4, 9, 2, 7, 3,33, 4]
- `deslocacao`: pontos [40, 45, 25, 15, 50, 40, 80, 30, 60, 30, 60, 25, 50, 20, 30, 40, 24,39, 40,64]; fora: Mínimo de visita dos pintores (50–80, outro conceito); Fixo.pt 39,99 (inclui reparação); MPK.
- `remocao_entulho`: pontos [150, 200, 180, 250]; fora: Carga de camião 2,5 m³ com mão de obra (outro serviço); clyon €/m³.
