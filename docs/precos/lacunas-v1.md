# Lacunas da tabela v1 — tarefas para a 2.ª ronda de pesquisa

**Data:** 30/11/2026 · Base: `tabela-referencia-v1.csv` · Método: `pesquisa/METODO.md` + regras da secção 1 de `tabela-referencia-v1.md`

Objetivo: levar cada serviço de **lançamento** abaixo de «alta» até «alta», ou seja **4+ fontes independentes de 2+ tipos**, com P20 ≥ 0,7 × mediana e P80 ≤ 1,3 × mediana, só mão de obra, sem IVA, de 2023 em diante. São 26 serviços: 4 em baixa (prioridade 1) e 22 em média.

## Regras para a 2.ª ronda (valem para todas as tarefas)

1. **Registar cada valor** no CSV de pontos do ofício, com `inclui_material` e `inclui_iva` preenchidos. Se a página não disser, escrever «desconhecido» e copiar a frase exata para `citacao_curta`.
2. **Uma fonte nova só conta se for de outro grupo.** Já usados (não contam como novos): Habitissimo, Fixando/Fixo.pt, Zaask, Prummo, chamaovizinho, Homify, Portal do Profissional, Obras em Casa (Porto e Lisboa), Quantobra, Bluepeak, POM, casaslsf, Quina, Rivocalc, CYPE, Fórum da Casa, 2Work, AICCOPN.
3. **Tipos que faltam em quase todos os serviços:** `contrato_publico` (zero pontos usados em toda a tabela) e `anuncio` com preço fixo. Dar prioridade a estes dois.
4. **Contratos públicos — procedimento comum:** em base.gov.pt, pesquisar contratos de «reabilitação de fogos», «beneficiação de habitações», «empreitada de conservação» de entidades de habitação municipal: **Gebalis (Lisboa), Domus Social (Porto), IHRU, Matosinhos Habit, Gaiurb (Gaia), Habitar Braga**, e câmaras pequenas (ex.: Vila do Conde, Lamego, Grândola, já vistas sem extração). Abrir as peças do procedimento (mapa de quantidades / lista de preços unitários da proposta adjudicada). São preços **com material e sem IVA**: usar só artigos em que a mão de obra é quase todo o preço (demolições, picagens, montagens, desentupimentos) ou, nos outros, registar como «não usado» para contexto. Extrair PDFs localmente (`pdftotext -layout`).
5. **CYPE:** abrir sempre a **decomposição** da ficha e confirmar a taxa horária (oficial ≈ 27–28 €/h é a base atual). Fichas com 16–20 €/h ficam fora.
6. **Anúncios (OLX, CustoJusto, Facebook Marketplace público):** procurar anúncios de **serviço** com preço fixo por unidade (não ofertas de emprego). Registar distrito. Ignorar «desde 1 €» e «sob orçamento».
7. **Pedido direto (o mais rápido para fechar lacunas):** pedir orçamento de mão de obra a 3 profissionais por serviço, em 3 zonas (Lisboa, Porto, interior), via Fixando/Zaask/OLX, com uma descrição fixa (ex.: «WC de 4 m², trocar sanita e lavatório, material fornecido pelo cliente»). Cada resposta é um ponto `anuncio`/`empresa_tabela` com data e zona.

---

## Prioridade 1 — lançamento em «baixa»

### `ponto_agua` — 96 / 98 / 100 € · 2 fontes (Zaask página antiga; CYPE derivado)
- **Falta:** qualquer preço publicado **por ponto** de água ou de esgoto, só mão de obra.
- **Fontes a procurar:**
  - Tabelas de canalizadores com preçário público: pesquisar «preçário canalizador ponto de água», «picheleiro preço por ponto», «ponto de água preço mão de obra» em sites de empresas do Porto, Braga, Lisboa e Coimbra (picheleiro-braga.pt e prontosolucoes.pt já têm páginas de preço; ver se publicam «ponto»).
  - CYPE: fichas de **instalação interior de abastecimento por aparelho** (família IFI) e de **rede de pequena evacuação** para um aparelho (lavatório, sanita, bidé, base de duche). Somar só as linhas de oficial e ajudante, por aparelho, e registar quantos pontos a ficha cobre.
  - Contratos públicos (regra 4): artigos «ponto de água fria/quente» e «ponto de esgoto» em mapas de quantidades de reabilitação de fogos (Gebalis, Domus Social).
  - OLX: «canalizador ponto de água», «picheleiro pontos de água», «canalização casa de banho mão de obra»; anotar preço por ponto quando aparece.
  - Fórum da Casa: tópicos de 2023+ com orçamentos de canalização por ponto.
- **Fechado quando:** 4 fontes, pelo menos 1 de empresa e 1 de contrato público ou anúncio, para água e esgoto (se divergirem, separar em duas chaves).

### `barramento_parede` — 3 / 5,50 / 8 €/m² · pontos de «preparação», não de barramento
- **Falta:** preço por m² de **barramento completo (2 demãos de massa, lixagem)**, só mão de obra.
- **Fontes a procurar:**
  - Tabelas de empresas de pintura com linha própria de barramento: pesquisar «barramento preço m2 mão de obra», «barrar paredes preço m2», «estucador barramento preço».
  - CYPE: ficha de **barramento / regularização de paramento com massa** antes de pintar (pesquisar em geradordeprecos.info «barramento» e «massa de regularização»), ler a decomposição.
  - Quina e Zaask (já vistas: 12–25 e 9–16) — confirmar se incluem material; se a página separar, os valores contam.
  - OLX: «barramento paredes m2», «estucador barramento preço».
- **Fechado quando:** 4 fontes com o âmbito «2 demãos + lixagem» explícito.

### `abertura_rocos` — 7,50 / 10 / 13 €/m · 2 fontes (CYPE, Obras em Casa Porto)
- **Falta:** preços por metro linear de roço em tijolo, de empresas e eletricistas/canalizadores.
- **Fontes a procurar:**
  - Preçários de eletricistas e canalizadores que cobram roço à parte: pesquisar «roço preço metro linear», «abertura de roços preço ml», «roços eletricidade preço».
  - CYPE: fichas de **abertura de roço em alvenaria** (furado, térmico, maciço) com decomposição aberta (já lidos os totais 5,44 / 7,33 / 10,13; abrir a decomposição para confirmar a base horária).
  - Contratos públicos (regra 4): artigo «abertura e tapamento de roços» em mapas de reabilitação.
  - Pedido direto (regra 7) a 3 eletricistas: «abrir e tapar 20 m de roço em tijolo».
- **Atenção:** registar se o preço inclui **tapar** o roço.

### `remocao_azulejo` — 12 / 13 / 13 €/m² · 2 fontes (Obras em Casa; Habitissimo do rascunho, não reaberto)
- **Falta:** 2+ fontes novas e um valor de topo.
- **Fontes a procurar:**
  - Reabrir a página do Habitissimo citada no rascunho e copiar a frase exata.
  - CYPE: ficha de **demolição de revestimento cerâmico em parede** (família de demolições de revestimentos, a par de DRS020 para pavimento), decomposição.
  - Quantobra: página de demolições (já usada para paredes e picagem) — ver se tem linha de azulejo.
  - Contratos públicos (regra 4): «remoção de azulejo» / «picagem de revestimento cerâmico» — quase só mão de obra, conta diretamente.
  - OLX: «remoção de azulejos preço m2», «picar azulejos casa de banho preço».

---

## Prioridade 2 — lançamento em «média»

Para cada um: o que impede «alta» e a fonte que o resolve.

| chave | v1 | bloqueio | o que procurar |
|---|---|---|---|
| `pintura_teto` | 7 / 8 / 14,50 · 5 fontes | dispersão (P80 = 1,8 × mediana); só 2 fontes dizem «só mão de obra» | CYPE: variante **horizontal (teto)** das fichas RIP025/RIP035 com decomposição; tabelas de pintores com linha separada «teto»; OLX «pintura tetos m2 mão de obra» |
| `pintura_fachada` | 6 / 7 / 11 · 3 fontes | só 3 fontes; CYPE RFP010 tem base antiga | CYPE RFP010 com taxa atual (procurar versão reabilitação/obra nova recente); tabelas de pintores de exteriores com «sem andaime»; contratos públicos de pintura de fachadas de bairros municipais (Gebalis, Domus Social) — preço por m² muitas vezes com tinta, registar à parte |
| `estuque_projetado` | 8,50 / 10 / 14,50 · 3 fontes | 3 fontes; Bluepeak mistura reboco | tabelas de estucadores (pesquisar «gesso projetado preço m2 mão de obra», «estucador preço m2»); OLX «gesso projetado m2»; CYPE RPG015 decomposição reconfirmada |
| `gesso_cartonado_parede` | 10 / 14 / 19 · 7 fontes | só dispersão (P20 10 < 0,7 × 14) | separar **parede simples** de **parede com isolamento/hidrófugo**: recolher 3 preços de cada tipo (casaslsf, Quina e Rivocalc já dão faixas; pedir o tipo exato). Se a dispersão se explicar pelo tipo, criar 2 chaves |
| `reboco_interior` | 9,50 / 13,50 / 15 · 4 fontes | dispersão (CYPE 24,33 vs 8) e Bluepeak só em resumo | abrir Bluepeak e confirmar; tabelas de empreiteiros com «reboco areado, só mão de obra»; contratos públicos (artigo «reboco tradicional», com argamassa: registar e deduzir a argamassa da ficha CYPE, marcado derivado); OLX «reboco m2 mão de obra» |
| `reboco_exterior` | 12 / 13,50 / 15 · 3 fontes | 3 fontes (Fórum só em resumo) | as mesmas do interior com «fachada»/«exterior»; abrir os tópicos do Fórum da Casa e confirmar datas |
| `picagem_reboco` | 9,50 / 12 / 16,50 · 3 fontes | 3 fontes; Quantobra é estimativa | contratos públicos («picagem de rebocos» — quase só mão de obra, conta direto); CYPE picagem de emboço com decomposição e base atual; OLX «picar paredes preço m2» |
| `levantar_parede_tijolo_11` | 14 / 17,50 / 22 · 3 fontes | 3 fontes; Prummo 20–45 alarga | CYPE FFQ010 na variante **tijolo de 11** com base atual (decomposição); tabelas de empreiteiros «alvenaria de tijolo 11 só mão de obra»; pedido direto a 3 pedreiros |
| `demolicao_parede_tijolo` | 15,50 / 20 / 33 · 5 fontes | dispersão (Quantobra 41, Prummo 35) | contratos públicos («demolição de alvenaria de tijolo» — quase só mão de obra); separar «com carga para contentor» de «sem carga» |
| `ceramico_pavimento`, `azulejo_parede` | já **alta** | — | manter: rever em 6 meses |
| `pavimento_flutuante` | 7 / 9 / 10,50 · 3 fontes | 3 fontes | lojas que vendem colocação (Leroy Merlin, Bricomarché, AKI: preço de serviço de colocação por m², ÷1,23); pavimentoflutuante.pt (tabela de colocação); OLX «colocação flutuante m2» |
| `rodape` | 4,50 / 10 / 15 €/m · 6 fontes | dispersão (CYPE 2,76–3,30 vs 15) | tabelas de lojas (serviço de colocação de rodapé, ÷1,23); pedido direto; separar MDF de cerâmico |
| `impermeabilizacao_terraco` | 6,50 / 9 / 12 · 3 fontes | 3 fontes; Habitissimo 25 ambíguo; Obras em Casa derivado | CYPE NLG070 e QAW060 com decomposição; aplicadores de membrana líquida e tela (preçário «aplicação de tela asfáltica m2 mão de obra»); contratos públicos de impermeabilização de coberturas planas de escolas (mão de obra separável quando o mapa dá «fornecimento» e «aplicação» em artigos distintos) |
| `etics_capoto` | 21 / 28 / 35 · 3 fontes | 3 fontes; CYPE ZFF002 herdado do rascunho | CYPE ZFF002 reaberto (decomposição, base atual); aplicadores certificados (Weber, Secil, Sto, Liztherm: preço de aplicação «só mão de obra» por m²); Fórum da Casa 2023+; pedido direto a 3 aplicadores |
| `substituicao_loica_sanitaria` | 41 / 65 / 115 · 8 fontes | dispersão: guias e CYPE (30–50) vs serviços (95–150) | separar **troca simples** (sanita com tanque, mesma posição) de **instalação nova / suspensa**; recolher 3 preços de cada (Worten Resolve, Leroy Merlin, IKEA serviços, Fixando) e criar 2 chaves se a separação explicar a dispersão |
| `instalacao_lavatorio` | 35 / 50 / 72 · 5 fontes | dispersão (Porto 120) | lojas (Leroy Merlin, Worten Resolve: serviço de instalação de lavatório, ÷1,23); separar com/sem torneira |
| `base_duche` | 68 / 81 / 99 · 3 fontes | 3 fontes; Habitissimo contraditório | Leroy Merlin / IKEA (serviço de instalação de base de duche, ÷1,23); CYPE: pesquisar «base de duche» no gerador e ler a decomposição; pedido direto |
| `ponto_luz` | 24 / 35 / 43 · 4 fontes | dispersão; Habitissimo 15 só do rascunho | reabrir Habitissimo; preçários de eletricistas («ponto de luz preço mão de obra»); contratos públicos («ponto de luz» à unidade em remodelações de escolas/fogos); CYPE com contagem de pontos confirmada na ficha da rede de moradia |
| `tomada` | 35 / 45 / 60 · 6 fontes | dispersão (Donizo 30–70) | separar **troca de mecanismo** (hoje só CYPE 4–7 € e Habitissimo «desde 10») de **ponto novo com roço** em 2 chaves; recolher 3 preços de cada em preçários de eletricistas |
| `quadro_eletrico` | 68 / 200 / 255 · 3 fontes | dispersão enorme; só 3 fontes | preçários de eletricistas com «substituição de quadro, só mão de obra» por número de circuitos (ex.: até 8 circuitos); separar **troca de quadro** de **quadro novo com reorganização de circuitos** |
| `substituicao_janela` | 66 / 100 / 130 · 3 fontes | 3 fontes; idealista é de jan. 2025 | caixilharias que publicam preço de montagem por janela (pesquisar «montagem de janela preço mão de obra», «colocação de caixilharia preço por vão»); CYPE LCL060 na janela de 1,20 × 1,20 (decomposição); separar com/sem remoção da antiga |
| `mao_obra_pedreiro_hora` | 12,50 / 15 / 29 · 6 fontes | dispersão estrutural (dois mercados) — **não vai chegar a «alta» e não precisa**; o mínimo e o premium representam os dois mercados | confirmar o mapeamento 2Work no PDF (valores por ordem de leitura); confirmar a linha AICCOPN do pedreiro de 1.ª; 3 anúncios OLX de subempreiteiros com preço à hora |
| `mao_obra_dia` | 100 / 150 / 220 · 5 fontes | idem (dois mercados) | 3 anúncios OLX/CustoJusto de «pedreiro à jorna» com preço de serviço (não salário); Fórum da Casa 2023+ |

---

## Outros pontos a fechar (fora do lançamento, mas pedidos na app)

- **Sem fonte com procura alta:** `reparacao_fuga` (preço fechado de reparação de autoclismo/torneira em preçários de canalizadores), `betonilha_regularizacao` (CYPE de **betonilha de pavimento** com decomposição; tabelas de empreiteiros que separem material), `porta_interior` (carpinteiros: «montagem de porta interior preço só mão de obra»; CYPE LPM010 com base atual), `tratamento_humidades` (empresas de tratamento de humidades com preço de aplicação sem produto).
- **IVA do Habitissimo:** confirmar, numa página por ofício, se há nota de IVA (só a página de loiça sanitária diz «IVA incluído»). Se todas o disserem, rever todos os pontos Habitissimo (÷1,23).
- **Datas:** Obras em Casa, Zaask e várias páginas sem data. Pedir/confirmar ano (WebArchive mostra a data da primeira captura com estes valores).
- **Regiões:** recolher 3 preços do mesmo serviço (pintura interior, cerâmico, reboco) em Lisboa, Porto, Algarve, Braga, Coimbra, Évora e Funchal/Ponta Delgada para testar os fatores 1,15 / 1,05 / 1,10 / 0,90 e dar fator às ilhas.
- **Fiscal (contabilista, não pesquisa web):** ver secção 6 de `tabela-referencia-v1.md`.
