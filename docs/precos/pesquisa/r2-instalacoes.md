# 2.ª ronda: instalações (canalização, eletricidade, caixilharia) — 30/11/2026

Pontos novos em `r2-pontos-instalacoes.csv` (36 linhas, só pontos novos; mesmas colunas de `METODO.md`). Valores de mão de obra, sem IVA. Regra 7 (pedido direto) **não** aplicada: ninguém contactado, nenhum formulário submetido, nenhum login.

## 0. Resumo

| Serviço | Fontes novas | v1 → proposta nova (min / justo / premium) | «Alta»? |
|---|---|---|---|
| `ponto_agua` (e esgoto) | 0 | 75* / 95* / 115* (sem alteração) | Não, baixa |
| `abertura_rocos` | 0 | 7,50 / 10 / 13 (sem alteração) | Não, baixa |
| `ponto_luz` | 0 | 24 / 35 / 43 (sem alteração) | Não, média |
| `tomada` | 2 (Worten Resolve, Atual Services) | dividir em duas chaves (ver 2.4) | Só o «ponto novo» |
| `quadro_eletrico` | 1 (Atual Services) | sem proposta nova | Não |
| `substituicao_loica_sanitaria` | 3 (Leroy Merlin lido, AGA Home, idealista) | dividir em «troca simples» e «com remoção» | «Troca simples» sim (com ressalva); «com remoção» não |
| `instalacao_lavatorio` | 1 (idealista) + IKEA como contexto | 42 / 60 / 93 (dispersão ainda alta) | Não, média |
| `base_duche` | 1 (Leroy Merlin lido) | 68 / 81 / 104 | Não, média (3 fontes com data válida) |
| `substituicao_janela` | 1 (Leroy Merlin lido) | 65 / 85 / 100 | **Sim** (ressalvas em 2.9) |
| `reparacao_fuga` | 2 (AGA Home, Marketservice Coimbra) | 28 / 41 / 65 (provisório) | Não, baixa |
| `porta_interior` | 1 (Leroy Merlin lido) | justo ≈ 52; sem min/premium com fonte | Não, baixa |

Fontes novas contadas só quando o domínio não está na lista de «já usados» (regra 2) nem tinha linha para esse serviço no CSV da 1.ª ronda. **Leroy Merlin** e **Worten Resolve** já apareciam noutros serviços (sanita, móvel de WC) a partir de resumos de pesquisa; aqui a LM foi lida na página, com o IVA confirmado.

## 1. O que foi tentado e não deu pontos

- **Contratos públicos (prioridade da ronda): zero pontos de mão de obra.** Descarreguei e extraí (`pdftotext`) cinco PDFs para `…\scratchpad\r2-instalacoes\cp2\`: Amadora 07/DHRU/2024 (mapa de quantidades, fogos ocupados), Vortal 8269/2025 («Beneficiação em Várias Habitações Municipais», com artigos como «Montagem da sanita com tanque existente»), Espinho 2025 (Quinta de Paramos), Montijo/Pegões 2025 e Leiria 974/24. Os mapas de quantidades **vêm com a coluna «Preço unitário» em branco** (preenchida só nas propostas, que não estão publicadas). Montijo e Leiria trazem estimativas de custo para escolas, com material, e o texto extraído mistura colunas. Nada utilizável.
  - Roço: aparece **incluído** em artigos compostos (tubagem multicamada, cablagem) nos mapas de Espinho, Lamego, Grândola e Vortal 2025. Nunca como artigo isolado com preço por metro.
  - **Gebalis e Lamego** publicam no anoGov, que devolve 403 a clientes automáticos. Não contornei. Domus Social, IHRU, Matosinhos Habit, Gaiurb e Habitar Braga não deram resultados indexados.
  - Vila do Conde (listas de preços unitários com preços preenchidos) é de 2017, fora do critério «de 2023 em diante».
- **OLX (anúncios com preço por unidade):** sete pesquisas de serviços (ponto de luz, quadro elétrico, tomadas, abertura de roços, ponto de água, montagem de janela, instalação de sanita). Quase todos os anúncios dizem «Sob orçamento»; os que têm preço mostram valores simbólicos de deslocação (5 a 60 €). Único com preço por unidade: «Desde 70€ por janela» (Porto), mas inclui a caixilharia PVC. Registado como contexto, não usado.
- **Worten Resolve:** as páginas têm verificação anti-bot (Cloudflare); não contornei. Os valores vêm de resumos de pesquisa e estão marcados como tal.
- **idealista news:** 403 ao fetch e ao navegador; valores via resumo de pesquisa, confiança menor.
- **Maxmat:** um resumo de pesquisa atribuía-lhe «instalação de loiça sanitária 150 €», mas a página de serviços atual não lista nenhum serviço de instalação. Descartado.
- **eletricista-credenciado.pt:** o domínio está agora a servir uma página de casino. Descartado, não registado.
- **Donizo:** a página citada num resumo (200 a 600 € de mão de obra por quadro) devolve 410. Não registado.
- **Bricomarché, AKI, Brico Depôt:** nenhum preço de serviço de instalação encontrado.
- **CYPE roços:** as fichas abertas (HYT010, 3,04 a 3,38 €/m) usam «operário não qualificado» a 15,82 €/h, base antiga, fora pela regra 5. Não registadas.
- **Fórum da Casa:** o único orçamento detalhado de canalização (23 €/h × 56 h para 2 casas de banho e cozinha, total 1.288 €) não dá pontos por aparelho. Já era fonte usada.

## 2. Por serviço

### 2.1 `ponto_agua` (e `ponto_esgoto`) — baixa, sem alteração
Nenhuma fonte nova publica preço por ponto. Procurei em preçários de canalizadores (Braga, Porto, Coimbra, Lisboa), picheleirocerto.pt (a «tabela» só tem a faixa 1.800 a 4.000 € para «instalação de canalização», sem unidade nem âmbito), guiadaobra.pt (só honorários de projeto), Habitissimo/idealista (preços por divisão ou casa de banho, 250 €/divisão com material) e OLX. Worten Resolve diz que o roço «não está incluído». Os dois pontos de v1 (Zaask ~2022, sem data, e CYPE derivado 95,62) mantêm-se; o Zaask falha o critério de data. **Mantém 75* / 95* / 115*; mínimo e premium continuam sem fonte (±20%).** Só se fecha com pedido direto (regra 7) ou com um orçamento discriminado por ponto.

### 2.2 `abertura_rocos` — baixa, sem alteração
Sem preço novo (ver secção 1). Os dois pontos de v1 (CYPE e Obras em Casa Porto) mantêm-se. Sugestão de chave: separar «abrir» (só o corte, ~3 a 10 €/m) de «abrir e tapar» (~10 a 15 €/m), e anotar que Worten Resolve e os mapas públicos tratam o roço como extra.

### 2.3 `ponto_luz` — média, sem alteração
Worten Resolve não tabela novos pontos de luz («orçamento no local»). Atual Services tem «luminárias e candeeiros 20 a 100 €/un.», que é montagem de luminária, não ponto (ficou como `luminaria_instalacao`, contexto). Sem fonte nova.

### 2.4 `tomada` — dividir em duas chaves
Fontes novas: Worten Resolve (instalar tomada ou interruptor 18,99 €, material à parte, mínimo de serviço 30 €; via resumo de pesquisa; se com IVA, 15,44 sem IVA) e Atual Services (tomadas e interruptores 10 a 40 € por ponto, 05/02/2025, IVA e material não indicados).
- **`tomada_troca_mecanismo`** (trocar o aparelho, sem roço nem cabo): CYPE 4,21 e 6,73, Habitissimo 10, Atual 10, Worten 15,44 → n=5, 4 fontes, 3 tipos, P20/mediana 0,62, P80/mediana 1,11 → **não é «alta» só pelo rácio P20** (valores absolutos pequenos). Proposta **6 / 10 / 15**. Aviso para a app: todos os profissionais impõem **deslocação ou serviço mínimo** (Worten 30 €; eletricistalisboa24h «desde 40 €»), por isso o preço de uma troca avulsa não deve ficar abaixo desse piso.
- **`tomada_ponto_novo`** (com roço e cabo): Donizo 30 e 70, Norte 35 e 55, Lisboa 40, Habitissimo 35, Fixando 64, Prummo 50 e 120, chamaovizinho 50, Atual 40 (limite superior da faixa de 10 a 40, tratado como ponto novo por convenção) → n=12, 8 fontes, 3 tipos, P20/mediana 0,72, P80/mediana 1,24 → **«alta»**. Proposta **36 / 50 / 62**. O 120 do Prummo e do Habitissimo («combinado») ficam acima do P80; o Porto 50 a 90 «substituição com deslocação» ficou fora desta lista.

### 2.5 `quadro_eletrico` — sem proposta nova
Nova fonte: Atual Services, 150 a 800 € (tamanho e complexidade, IVA e material não indicados). Não resolve a dispersão. Os pontos «só mão de obra» de v1 continuam a dividir-se em duas famílias: **troca simples** (60 a 280 €; Norte Reparos «2 a 4 horas», Habitissimo 70) e **quadro novo com reorganização de circuitos** (200 a 800 €). Com os dados atuais: troca P20/mediana 0,49 e P80/mediana 1,72; novo 0,80 e 2,14. Nenhuma das duas chaves chega a «alta». Sugestão provisória: na app, trocar quadro = horas (2 a 4) × tarifa de eletricista (30 a 70 €/h), com piso de visita de 30 €.

### 2.6 `substituicao_loica_sanitaria` — dividir por âmbito, não por tipo de sanita
Fontes novas: **Leroy Merlin** (lida na página, IVA incluído nas Condições Gerais §4.3; 49,99 € «Pack de sanita e autoclismo», 34,99 € autoclismo, 54 € remoção; preços «a partir de», variam por loja), **AGA Home** (Braga, «sanita completa desde 60 €» com IVA incluído), **idealista news** (abril de 2026, via resumo: mão de obra 80 a 150 € por trocar a sanita).
Os dados separam-se por âmbito do trabalho:
- **`sanita_troca_simples`** (sanita ao pavimento ou com tanque, mesma posição, sem remoção): Habitissimo 28,46, CYPE 38,12 e 42,08, LM 40,64, AGA 48,78, OLX 50, Worten 59,99 → n=7, 6 fontes, 4 tipos, P20/mediana 0,92, P80/mediana 1,18 → **«alta» pelos critérios**. Proposta **39 / 42 / 50**. Ressalva: LM, AGA, CYPE e Habitissimo são pisos («a partir de», «desde», custo técnico), por isso o «justo» pode ficar baixo face ao mercado; decisão do Opus final.
- **`sanita_troca_com_remocao`** (retirar a antiga e ligar a nova): Worten 85,99, Fixando 95, Coimbra 80 e 150, idealista 80 e 150, LM derivado 84,54 (40,64 + 43,90) → n=7, 5 fontes, 4 tipos, P20/mediana 0,93, **P80/mediana 1,62** → não é «alta». Mediana ≈ 86 (P20 80, P80 139). Que a LM somada (84,54) e a Worten (85,99) coincidam sustenta a divisão.
- **Sanita suspensa:** **não há nenhum preço de mão de obra** para sanita suspensa em nenhuma fonte (só equipamento: renovalgarve, etre-architect). Sem proposta; manter a chave aberta.

### 2.7 `instalacao_lavatorio` — média
Fonte nova: idealista (60 a 120 €, via resumo). Contexto: IKEA 69 € (armário + lavatório + torneira + espelho, IVA não indicado) e LM 70 € (móvel + lavatório + torneira) são pacotes com móvel e não entram. Com os 9 pontos válidos (Habitissimo 24,39 e 50, Fixando 75, CYPE 30,86, OLX 50, Porto 60 e 120, idealista 60 e 120): **42 / 60 / 93** (P20/mediana 0,71, P80/mediana 1,55). Falha pelo P80. Divisão provisória: «só lavatório» (24 a 60) vs «lavatório + torneira + sifão» (60 a 120, onde caem Fixando, Porto e idealista).

### 2.8 `base_duche` — média
Fonte nova: Leroy Merlin, 169 € «a partir de» com IVA = **137,40 sem IVA**, inclui base, silicone, válvula e sifão; exclui remoção e canalização. Fica acima do premium de v1 (99). Com Habitissimo (50 e 81,30) e OLX (80): **68 / 81 / 104** (n=4, P20/mediana 0,84, P80/mediana 1,29). Só 3 fontes com data válida (o Zaask, ~2022, falha o critério). Duas chaves sugeridas: `base_duche` (troca de base, ~70 a 140) e `troca_banheira_por_duche` (LM «a partir de» 340,65 sem IVA; idealista 300 a 700; envolve demolição e canalização). Worten Resolve só cobra 30 € de agendamento e orça no local.

### 2.9 `substituicao_janela` — **«alta» atingida**
Fonte nova: Leroy Merlin, janela standard 79,99 € com IVA = **65,03 sem IVA** (fixação a vão preparado e vedante, sem remoção da antiga). Pontos: CYPE 51,72, LM 65,03, Habitissimo 70 e 100, idealista 100 e 250 → n=6, 4 fontes, 4 tipos (cype, empresa_tabela, marketplace_guia, imprensa), P20/mediana 0,77, P80/mediana 1,18. Proposta **65 / 85 / 100** (v1: 66 / 100 / 130). Ressalvas: a LM é piso «a partir de»; a CYPE é janela pequena (80×50); o 250 do idealista é limite superior de faixa; sem o 250, P80/mediana sobe a 1,43. A remoção da janela antiga (+25 por janela, Habitissimo) continua separada. Regra de IVA: LM diz que o serviço pode levar 6% em reabilitação; a DECO (citada por janelacerta.pt) fala em 6% na mão de obra de renovação, o que apoia a divisão por 1,23 só como conversão conservadora.

### 2.10 `reparacao_fuga` — baixa, proposta provisória
Fontes novas: AGA Home (Braga; fuga visível «desde 50 €», autoclismo «desde 35 €», torneira «desde 45 €», deteção «desde 80 €»; IVA incluído, ÷1,23 → 40,65, 28,46, 36,59, 65,04) e Marketservice (Coimbra, 07/07/2026; reparação de sanita 40 a 65 simples, 65 a 170 típico, 230 a 420 complexo; IVA e material não indicados). Com os valores até «típico»: **28 / 41 / 65**, 2 fontes novas, baixa. A Cantinho do Emprego (50 a 100 € sem peça, IVA não incluído, via resumo) e Fixo.pt (39,99 € com IVA, primeira chamada) apontam na mesma ordem de grandeza, mas já eram fontes usadas.

### 2.11 `porta_interior` — baixa
Fonte nova: Leroy Merlin, 64,99 € com IVA = **52,84 sem IVA** por porta, só em lotes de 5 ou mais. Coincide com a CYPE (0,9 h oficial + 0,9 h ajudante ≈ 49 €; o CSV da 1.ª ronda tem 30,66, **discrepância a rever**, possivelmente taxa horária antiga). Os 200 € do Habitissimo («kit demora 1 h») não batem com isto. Justo provisório ≈ 52; **min/premium sem fonte**. Um tópico do Fórum da Casa (2021, ~60 €/porta) fica fora da regra de datas.

## 3. Pontos a rever pelo chefe

1. **Leroy Merlin e Worten são pisos**: «a partir de» e preços de serviço mínimo. Na sanita simples e na janela puxam o «justo» para baixo.
2. **Valores via resumo de pesquisa** (confiança menor): Worten Resolve, idealista, e as páginas AGA/Marketservice foram lidas diretamente. A correção das faixas do idealista e da Worten deve ser confirmada abrindo as páginas num navegador normal.
3. **IVA**: LM e AGA confirmam IVA incluído (÷1,23 aplicado); IKEA, Worten, idealista, Atual e Marketservice não dizem. Tratados como «desconhecido» no CSV.
4. **Contratos públicos**: a via só dará pontos com as **propostas adjudicadas** (listas de preços unitários preenchidas), que não estão nos mapas. Caminho: pedir à entidade ou ver o anexo do contrato no base.gov.pt contrato a contrato.
5. Para fechar `ponto_agua`, `abertura_rocos`, `ponto_luz` e `quadro_eletrico` é necessário **pedido direto** (regra 7), que não executei.
