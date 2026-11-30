# Instalações (canalização, eletricidade, loiças, caixilharia e montagens) — varredura de preços, Portugal, 30/11/2026

Preços de **mão de obra, sem IVA, sem material**, por serviço. Dados em bruto: `pontos-instalacoes.csv` (267 linhas, 32 serviços; linhas com `NU:` nas notas foram lidas mas não entram no cálculo).
Método: `METODO.md`. Mínimo = percentil 20, justo = mediana, premium = percentil 80 dos pontos usados, arredondados. Cada extremo de um intervalo publicado conta como um ponto. Linhas com material incluído, preços de retalho de aparelho e valores contraditórios ficaram de fora (`NU`).

## Avisos importantes antes de usar

1. **IVA.** Quase nenhuma fonte diz se o preço leva IVA. Tratei-as como sem IVA (como o rascunho). Só converti (÷1,23) onde a fonte o diz: Habitissimo na página de loiça («valores incluem IVA, só mão de obra»), Loja do Gás, Pichelaria Antas, Venser, uma empresa de Trás-os-Montes. Isto **contradiz o rascunho**, que tratou o Habitissimo como sem IVA (sanita 35 passa a 28,5 sem IVA). Validar.
2. **CYPE.** As linhas CYPE são horas de oficial + ajudante a 28,05 e 26,58 €/h (custo da empresa com encargos, base atual). Algumas fichas usam taxas antigas (17,4 a 20,7 €/h) e estão assinaladas. A CYPE exclui roço, caixa de embutir, espelho e pedreiro. É o piso técnico, não o preço de mercado: está sistematicamente abaixo dos valores de marketplace (CYPE sanita 42 vs mediana de mercado 70).
3. **Muitas fontes são resumos de pesquisa.** Páginas abertas e lidas na íntegra: CYPE (todas as fichas citadas), Habitissimo (canalização, eletricistas, louça sanitária, banheira/duche, base de duche, termoacumulador, janela, porta, bancada, lavatório), Fixando (sanita, lavatório e torneira), Zaask (eletricistas, sanita, remodelar WC, montar cozinha IKEA, móveis de cozinha, janelas de alumínio), Prummo (canalizador, eletricista), chamaovizinho (canalização, eletricidade), Bluepeak, picheleiro-braga, prontosolucoes (Porto), eletricistalisboa24h, eletricista-norte-reparos (preços/hora), Bricovitor, OLX (anúncio Lisboa), Fórum da Casa (2 tópicos), remodel.pt, Fixo.pt. As restantes (Fixando Lisboa/Porto/esquentador/tomadas, Coimbra Serviços, Donizo, Loja do Gás, Venser, Leroy Merlin, Clasf, idealista, Cantinho do Emprego, boasreparacoes, fixhome, Sardos, Quina) vêm de resumos de pesquisa e estão marcadas assim no CSV. Confiança menor.
4. **Fontes não independentes.** Prummo e chamaovizinho publicam o mesmo intervalo de canalizador (35 a 80 €/h) e de tomada/interruptor (50 a 120 €): provável cópia. O Fixo.pt cita Fixando, Zaask, Habitissimo e Desentopica. Duas páginas do mesmo site contam como uma fonte (contei por domínio).
5. **Habitissimo tem contradições internas** (base de duche 400 vs 750; banheira/duche 50 vs 525 de média; bancada 50 €/m² vs 150–400 €/m²). Usei só as linhas que se leem como mão de obra.

## Resumo

| chave | serviço | un | mínimo | justo | premium | confiança | fontes (domínios) |
|---|---|---|---:|---:|---:|---|---:|
| `ponto_agua` | Ponto de água (abastecimento) | un | 75* | 95* | 115* | baixa | 2 |
| `ponto_esgoto` | Ponto de esgoto | un | 80* | 100* | 120* | baixa | 1 |
| `tubagem_substituicao_m` | Substituição de tubagem, por metro | m | — | — | — | baixa (sem preço de mercado) | 1 |
| `desentupimento_simples` | Desentupimento (lavatório, pia, ralo, sifão) | un | 50 | 90 | 125 | alta | 8 |
| `desentupimento_sanita` | Desentupimento de sanita | un | 55 | 80 | 150 | média | 4 |
| `desentupimento_coluna` | Desentupimento de coluna de prédio | un | 150 | 250 | 370 | baixa | 2 |
| `instalacao_sanita` | Instalação de sanita | un | 40 | 70 | 115 | média | 8 |
| `instalacao_lavatorio` | Instalação de lavatório | un | 35 | 50 | 70 | alta | 5 |
| `instalacao_bide` | Instalação de bidé | un | 27 | 30 | 45 | média | 3 |
| `instalacao_base_duche` | Instalação de base de duche | un | 75 | 80 | 130 | média | 3 |
| `instalacao_banheira` | Instalação de banheira | un | 40 | 50 | 65 | baixa | 2 |
| `movel_casa_banho` | Montagem de móvel de casa de banho | un | 40 | 60 | 70 | média | 3 |
| `torneira_misturadora` | Torneira / misturadora (instalação) | un | 25 | 40 | 70 | média | 7 |
| `esquentador_instalacao` | Instalação de esquentador | un | 80 | 150 | 175 | alta | 8 |
| `termoacumulador_instalacao` | Instalação de termoacumulador (até ~120 L) | un | 60 | 100 | 120 | alta | 7 |
| `cilindro_instalacao` | Instalação de cilindro (acima de 75 L) | un | 120 | 165 | 200 | média | 4 |
| `ponto_luz` | Ponto de luz | un | 20 | 30 | 50 | média | 6 |
| `tomada` | Tomada (nova ou substituição) | un | 22 | 45 | 60 | alta | 9 |
| `interruptor` | Interruptor | un | 10 | 45 | 50 | média | 6 |
| `quadro_eletrico` | Substituição de quadro elétrico | un | 70 | 200 | 260 | baixa | 3 |
| `cabos_m` | Passagem de cabos, por metro | m | — | 0,60* | — | baixa | 1 |
| `candeeiro` | Instalação de candeeiro / luminária | un | 25 | 40 | 50 | alta | 5 |
| `certificacao_eletrica` | Certificação / inspeção elétrica (T1/T2) | un | 100 | 150 | 225 | alta | 4 |
| `canalizador_hora` | Canalizador, por hora | h | 20 | 25 | 50 | média | 8 |
| `eletricista_hora` | Eletricista, por hora | h | 22 | 30 | 45 | alta | 8 |
| `deslocacao` | Deslocação / visita de diagnóstico | un | 25 | 40 | 50 | alta | 7 |
| `janela_montagem` | Montagem de janela | un | 65 | 100 | 130 | média | 3 |
| `porta_interior_montagem` | Montagem de porta interior (batente) | un | 100 | 200 | 320 | baixa | 2 |
| `cozinha_montagem_ml` | Montagem de cozinha (metro linear) | ml | 45 | 60 | 70 | média | 3 |
| `bancada_colocacao` | Colocação de bancada de cozinha (≈3,5 m) | un | 215 | 275 | 280 | baixa | 3 |
| `bancada_colocacao_m2` | Colocação de bancada (por m², sem pedra) | m² | 20 | 30 | 40 | baixa | 1 |

`*` = proposta provisória sem base estatística (ver notas). `—` = sem preço de mercado utilizável.
Confiança: alta = 4+ domínios de 2+ tipos e p20–p80 dentro de cerca de 85% da mediana; média = 3 fontes ou dispersão maior; baixa = menos de 3 fontes, dados contraditórios ou só CYPE.
**Totais: 9 alta, 12 média, 11 baixa** (32 serviços). Mais um dado de contexto (`canalizacao_por_divisao`, só material incluído) e um conjunto de apoio (`canalizacao_wc_completa`, sem proposta).

## Detalhe por serviço

### Canalização

**Ponto de água** (`ponto_agua`, un) — 75* / 95* / 115*, baixa.
Dois pontos: CYPE derivado 95,6 (382,47 € de mão de obra da rede de abastecimento de uma casa de banho com sanita, lavatório, banheira e bidé, dividido por 4 aparelhos; a CYPE não diz quantos pontos são) e Zaask 100 («esgotos e abastecimento de águas 100 € cada», página antiga, sem dizer se é por ponto). Mínimo e premium são convenção de ±20% em torno do justo, **sem fonte**. Nenhuma fonte portuguesa publica preço por ponto; canalizadores quotam por obra ou por hora (Fórum da Casa: «alguns canalizadores cobram por ponto de água e esgoto», sem valor). Referência cruzada, casa de banho completa: só a mão de obra de canalização varia de 382 (CYPE, só abastecimento) a 450 (Habitissimo, água e esgotos), 500 a 1.800 (Coimbra) e 800 a 2.000 (Braga).
**Ponto de esgoto** — 80* / 100* / 120*, baixa. Um único ponto (Zaask, ambíguo). Mesma convenção.

**Substituição de tubagem por metro** (`tubagem_substituicao_m`) — sem proposta. Só a CYPE dá mão de obra por metro de tubo PE-X 16 mm encastrado: 1,64 €/m (0,03 h oficial + 0,03 h ajudante), sem roço, sem pedreiro, sem esgoto. Não serve como preço de orçamento. O mercado quota por divisão ou casa de banho. Sugestão: na app usar ponto de água/esgoto ou divisão.

**Desentupimento** — simples 50 / 90 / 125 (alta); sanita 55 / 80 / 150 (média); coluna 150 / 250 / 370 (baixa).
Pontos: Desentopica (via Fixo.pt), Habitissimo, Prummo, chamaovizinho, Bluepeak, OLX Lisboa («desde» 30 a 50), Braga, Porto, boasreparacoes. Lisboa quase dobra: sanita 150 a 375, pia 130 a 295 (resumo de pesquisa). Máquina e hidrojato: 80 a 300 (não proposto).

**Sanita** (`instalacao_sanita`) 40 / 70 / 115, média. 10 pontos de 8 domínios: Habitissimo 35 (28,5 sem IVA), Zaask 105 (média; intervalo 80 a 250), Fixando 95, Worten Resolve 59,99, Coimbra 80 a 150, Prummo 150 a 400 (a parte alta ficou fora), OLX 50, CYPE 38 e 42. Dispersão grande: Habitissimo e CYPE ao nível de 30 a 40, marketplaces de serviço em 90 a 120. O «justo» 70 é o compromisso.
**Lavatório** 35 / 50 / 70, alta (Habitissimo 30 e 50, Fixando 75 com torneira, CYPE 31, OLX 50, Porto 60 a 120).
**Bidé** 27 / 30 / 45, média (Habitissimo 30, CYPE 31 derivado, OLX 50 junto com sanita).
**Base de duche** 75 / 80 / 130, média (Habitissimo 100 e 50, Zaask 125, OLX 80 de cabine, Habitissimo 150 de duche completo). O 400 do Habitissimo ficou fora (a mesma página diz também 750).
**Banheira** 40 / 50 / 65, baixa (CYPE 38, Habitissimo 50 e 75 de hidromassagem).
**Móvel de casa de banho** 40 / 60 / 70, média (Leroy Merlin 69,99 com lavatório e torneira, desde 50 só o móvel; Zaask 70; CYPE 28).
**Torneira / misturadora** 25 / 40 / 70, média (CYPE 14; Habitissimo 25; OLX 30; Braga 40 a 80; chamaovizinho 40 a 120; Porto 60 a 120). Prummo (100 a 250) e Bluepeak (50 a 120) incluem peça, ficaram fora.
**Esquentador** 80 / 150 / 175, alta (Bricovitor 80 a 160 + IVA; Braga 120 a 250; Fixando média 78; Loja do Gás 56 sem IVA; chamaovizinho, Bluepeak e Porto 150 a 300; Cantinho do Emprego 80 a 180 sem IVA). O aparelho e o kit de exaustão (25 a 65) ficam à parte; instalação de aparelho a gás exige técnico credenciado e declaração.
**Termoacumulador (até ~120 L)** 60 / 100 / 120, alta (Bricovitor 60 a 120, Habitissimo 100 e 150, OLX 60, Loja do Gás 64, Antas 80 e 100, Braga 100 a 220, CYPE 35 a 47).
**Cilindro (acima de 75 L)** 120 / 165 / 200, média (só empresas; Venser 200 derivado sem IVA; Loja do Gás 121; Porto 150 a 300). Kit de tubagem à parte (92 € no Venser).

### Eletricidade

**Ponto de luz** 20 / 30 / 50, média. Sem preço isolado nas grandes guias. Pontos: eletricistalisboa24h 40 («desde», ponto elétrico), Norte 35 a 55, Porto 70 a 140 (a parte alta incluía material), Fórum da Casa 18 e 20 por foco embutido (2022, só mão de obra), Habitissimo 15 (rascunho), CYPE derivado 25,8 por ponto numa rede completa de moradia (contagem de pontos não confirmada na ficha).
**Tomada** 22 / 45 / 60, alta. Fixando 64 (35 a 130), eletricistalisboa24h 40, Prummo e chamaovizinho 50 a 120, Porto 50 a 90, Donizo 30 a 70, Norte 35 a 55, Habitissimo 10 e 35, CYPE 4 e 7 (só o mecanismo, sem roço). O mínimo reflete a troca de um mecanismo.
**Interruptor** 10 / 45 / 50, média. Duas realidades: trocar o mecanismo (10 a 35) e instalar um ponto novo (40 a 90). Quase todas as fontes dão um valor único «tomada ou interruptor».
**Quadro elétrico (substituição)** 70 / 200 / 260, baixa. Mão de obra pura: Habitissimo 70 (T4) e 200 (pré-instalação), Zaask 250, e derivado 60 a 280 (2 a 4 h a 30 a 70 €/h). As fontes que dão 240 a 1.500 incluem o quadro e os disjuntores e ficaram fora.
**Passagem de cabos** (`cabos_m`) — só CYPE: 0,60 €/m (cabo H07V-U 1,5 mm² já com tubo, 2 operários); roço e tubo à parte. Nenhum site português quota passagem de cabos por metro só de mão de obra. Não recomendado como unidade na app.
**Candeeiro / luminária** 25 / 40 / 50, alta (Zaask 30 a 50, Habitissimo 40 e 45 de LED, Donizo 20 a 40, Porto 70 a 140, CYPE 14, Fórum 20).
**Certificação / inspeção (T1/T2)** 100 / 150 / 225, alta (eletricistalisboa24h 90 e 150, Porto 120 a 220, remodel.pt 150 a 400, Norte 80 a 150 e 100 a 250). T3/T4 desde 140; comércio desde 260 (eletricistalisboa24h).

### Hora e deslocação

**Canalizador por hora** 20 / 25 / 50, média. Fixando: Lisboa 35 a 90 (média 53), **Porto 15 a 20**, nacional 21 a 25; Prummo e chamaovizinho 35 a 80; Braga 50 a 70; Bluepeak 15 a 30; Zaask 20; Fórum da Casa 15 a 23. A diferença Lisboa vs resto é maior do que noutros ofícios. O 8 €/h do Habitissimo ficou fora.
**Eletricista por hora** 22 / 30 / 45, alta (Fixando 21 a 24, Habitissimo 30, Prummo 20 a 50, chamaovizinho 30 a 60, Zaask 15, Norte 25 a 40, empresa Trás-os-Montes 70 com IVA = 57).
**Deslocação / visita de diagnóstico** 25 / 40 / 50, alta (canalizador 15 a 60; eletricista 20 a 80; Lisboa 40; muitas vezes abatida ao orçamento). Fora de horas: +80 a 150 (Prummo) ou +30 a 50% (Bluepeak).

### Caixilharia e carpintaria de montagem

**Janela** 65 / 100 / 130, média: Habitissimo 70 a 100 (janela de abrir), idealista 100 a 250 (jan. 2025), CYPE 52 (janela pequena 80×50). Mão de obra = 25 a 35% do total da janela (Habitissimo). Remoção da janela antiga +25 por janela (Habitissimo).
**Porta interior (batente)** 100 / 200 / 320, baixa. Habitissimo 200 (80×200, sem fornecimento) e 400 (cassete); CYPE 31 a 35 (só fixar aro e porta). Disparidade de quase 6 vezes entre o piso CYPE e o mercado; validar com carpinteiros.
**Cozinha, por metro linear** 45 / 60 / 70, média: Zaask IKEA 49, 59, 69, 109; média Zaask 45; Clasf 40 e 65; CYPE derivado 68 por metro de módulo. METOD Premium (109) é o topo real. Desmontagem da antiga 25 €/ml à parte.
**Bancada** 215 / 275 / 280 por bancada de cerca de 3,5 m, baixa (CYPE 217 = 62 €/ml derivado; Habitissimo 275 média; Silestone 2016 280). Por m², sem a pedra: Habitissimo 12 (granito) a 50, 1 fonte.

## Fatores regionais (dados das fontes)

- **Lisboa e Porto custam mais:** Prummo +20 a 40% (canalizador) e +20 a 30% (eletricista); etre-architect +20 a 35% vs Coimbra, Braga, Setúbal; Habitissimo mostra mínimos mais altos em Lisboa e Porto (louça 45 vs 35). Sugestão: **fator 1,2 em Lisboa; 1,1 a 1,2 no Porto; 1,0 no resto**, a validar.
- **Exceção Porto:** a Fixando mostra o canalizador no Porto a 15 a 20 €/h contra 35 a 90 em Lisboa (poucos dados). Para o eletricista, Lisboa 24 e Porto 23,5 praticamente iguais.
- **Desentupimento em Lisboa** quase duplica (sanita 150 a 375 vs 50 a 150 no resto).
- Interior: +20 a 50 € de deslocação (chamaovizinho). Sem dados de Algarve, Alentejo e ilhas.

## Sinónimos para voz (como se diz ao telemóvel)

- **Ponto de água**: ponto de água, ponto de canalização, ponto de água fria / quente, ligação de água, torneira de serviço; BR: ponto hidráulico, ponto de água.
- **Ponto de esgoto**: ponto de esgoto, ponto de esgotos, ponto de saneamento, ligação ao esgoto, tubo de queda; BR: ponto de esgoto, ralo.
- **Tubagem**: tubagem, tubos, canos, pichelaria, refazer a canalização, trocar os tubos, multicamada, PEX; BR: encanamento, tubulação.
- **Desentupimento**: desentupir, desentupimento, desentopir, entupimento, cano entupido, ralo entupido, limpar o sifão; BR: desentupir, desentupidora.
- **Sanita**: sanita, retrete, bacia, latrina, trocar a sanita, pôr a sanita; BR: vaso sanitário, privada, bacia.
- **Lavatório**: lavatório, lavabo, pia da casa de banho, pôr o lavatório; BR: pia do banheiro, lavabo, cuba.
- **Bidé**: bidé, bidet.
- **Base de duche**: base de duche, prato de duche, poliban, pôr o duche, resguardo; BR: box, chuveiro, base do chuveiro.
- **Banheira**: banheira, tina; BR: banheira.
- **Móvel de casa de banho**: móvel do lavatório, móvel de WC, armário da casa de banho, coluna; BR: gabinete, armário de banheiro.
- **Torneira / misturadora**: torneira, misturadora, monocomando, trocar a torneira, bica; BR: torneira, misturador.
- **Esquentador**: esquentador, aquecedor a gás, caldeira (por vezes); BR: aquecedor a gás, boiler.
- **Termoacumulador / cilindro**: termoacumulador, termo, cilindro, acumulador, depósito de água quente; BR: boiler, aquecedor de acumulação.
- **Ponto de luz**: ponto de luz, ponto elétrico, saída de luz, ponto de iluminação, foco, ponto de teto; BR: ponto de luz, ponto de iluminação.
- **Tomada**: tomada, ficha, tomada de parede, ponto de força, base; BR: tomada, ponto de tomada.
- **Interruptor**: interruptor, comutador, botão da luz, espelho; BR: interruptor.
- **Quadro elétrico**: quadro, quadro de luz, quadro elétrico, quadro de disjuntores, caixa dos fusíveis, mudar o quadro; BR: quadro de distribuição, disjuntores, padrão (do contador).
- **Passagem de cabos**: passar cabos, passar fios, cablagem, enfiar fio, puxar cabo; BR: passagem de fiação, enfiação.
- **Candeeiro**: candeeiro, lustre, luminária, plafon, aplique, foco; BR: luminária, lustre, spot.
- **Certificação elétrica**: certificado elétrico, inspeção elétrica, certificação da instalação, declaração de inspeção, certificação DGEG, RTIEBT.
- **Hora**: preço à hora, hora de trabalho, por hora, jorna (dia).
- **Deslocação**: deslocação, visita, taxa de deslocação, ida ao local, diagnóstico, orçamento ao local.
- **Janela**: montagem de janela, pôr janela, caixilho, trocar a janela, colocar o caixilho; BR: esquadria, instalação de janela.
- **Porta interior**: pôr a porta, colocar a porta, assentar a porta, aro, guarnição; BR: instalação de porta, batente.
- **Cozinha**: montagem de cozinha, montar a cozinha, montar os móveis, montador, cozinha IKEA; BR: montagem de móveis planejados.
- **Bancada**: bancada, tampo, pedra da cozinha, colocar a bancada, bancada de granito / silestone; BR: bancada, tampo de granito.

## Pesquisas feitas

WebSearch (pt-PT): preço ponto de água canalizador mão de obra 2026; tabela preços eletricista 2026 ponto de luz tomada; preço instalação sanita mão de obra canalizador; preço hora canalizador Lisboa 2026; geradordeprecos.info sanita / lavatório / base de duche / banheira / misturadora / janela / porta / bancada / mobiliário de cozinha / termoacumulador / cabo / interruptor / luminária / tubagem; fixando.pt eletricista, esquentador, desentupimento; preço montagem de cozinha por metro linear; colocação de porta interior; colocação de janela alumínio PVC; zaask.pt eletricista, sanita; forum da casa eletricista e canalizador; mapa de quantidades ponto de luz (sem resultados portugueses); certificação elétrica; quadro elétrico; desentupimento; olx.pt canalizador e eletricista; custojusto.pt eletricista (sem anúncios); bancada de cozinha; móvel de casa de banho; ponto de água por ponto; cilindro/termoacumulador; passagem de cabos por metro.
WebFetch (páginas lidas): CYPE, 17 fichas (instalação interior WC, rede elétrica de moradia, mobiliário de cozinha, caixilharia alumínio, lavatório, sanita, tomada, termoacumulador, banheira, misturadora, porta, bancada, cabo, tubagem PE-X ×2, interruptor, luminária, bidé, móvel de WC); Habitissimo ×12; Fixando ×2; Zaask ×7; Prummo ×2; chamaovizinho ×2; Fixo.pt; Bluepeak; picheleiro-braga; prontosolucoes ×2; eletricistalisboa24h; eletricista-norte-reparos; Bricovitor; OLX; Fórum da Casa ×3; remodel.pt.

## Lacunas

1. **Ponto de água e ponto de esgoto**: sem preço por ponto em nenhuma fonte portuguesa (só um valor ambíguo da Zaask e um derivado da CYPE). É a maior lacuna: validar com 3 canalizadores.
2. **Tubagem por metro** e **cabos por metro**: o mercado não quota assim; só há CYPE (piso). Recomenda-se não usar estas unidades.
3. **Contratos públicos (base.gov.pt, mapas de quantidades)**: a pesquisa não devolveu mapas portugueses com ponto de luz, ponto de água ou sanita. Zero pontos deste tipo.
4. **OLX e CustoJusto**: só um anúncio com tabela (Lisboa, «desde», já com deslocação). Os preços visíveis nas listagens são simbólicos (1 a 50 €). Zero no CustoJusto.
5. **Porta interior, banheira, quadro, janela, bancada**: 2 a 3 fontes, dispersão grande ou dados contraditórios; só CYPE como piso técnico.
6. **Regiões**: sem dados fiáveis de Algarve, Alentejo e ilhas; fatores Lisboa/Porto vêm de guias, não de pares de preços.
7. **IVA e material**: quase nenhuma fonte o diz; se for IVA incluído, todos os valores baixam 19% (÷1,23), ou 6% com taxa reduzida.
8. **Datas**: várias páginas sem data (Zaask ~2022, Coimbra 2024, Fórum 2009 a 2024); só 2026 em Habitissimo, Prummo, Fixando, Bluepeak, picheleiro-braga.
