# 2.ª ronda · Pedreiro e regiões (30/11/2026)

Método: `METODO.md` + `lacunas-v1.md` (regras 1 a 6; regra 7 «pedido direto» não aplicada: ninguém contactado, nenhum formulário, nenhum login). Pontos novos em `r2-pontos-pedreiro.csv` (18 linhas, várias marcadas «NÃO USADO»). PDFs descarregados e lidos localmente (`pdftotext`), tratados como dados.

## Resultado em uma frase
**Nenhum dos 9 serviços chegou a «alta».** A via dos contratos públicos não deu preços: todos os mapas de quantidades abertos estão em branco ou só têm quantidades. Há um único anúncio OLX com unidade explícita e uma fonte nova (guia para expatriados) para a hora. Os valores v1 ficam como estão.

## Contratos públicos: o que foi aberto
| Documento | Entidade / ano | Preços preenchidos? |
|---|---|---|
| Mapa de quantidades, Reabilitação de Moradias do Lousal (Grândola) | Câmara de Grândola, abr/2022 | Não (só quantidades; picagem 89,49 e 81,84 m²) |
| Mapa de quantidades, Casa Cabrita | Câmara de Grândola | Não (0,00 €) |
| Mapa de quantidades, Quinta de Paramos (picagem e remoção de cerâmicos) | Câmara de Espinho, 2025 | Não (só quantidades; coluna «Preço Base» vazia nestes artigos) |
| Lista de preços unitários, Escola Junqueira | Câmara de Vila do Conde | Não nos artigos de demolição (as colunas P. Unit só estão preenchidas na cobertura) |
| Lista de preços unitários, reparação | Junta de Alvalade | Não (vazia) |
| Mapa de trabalhos, Cave da Rua Conde Arnoso (picagem de azulejo em IS, demolição de tijolo) | Junta de Alvalade | Não (0,00 €) |
| Mapa de quantidades, Alteração de Edifício, Torrão (14/01/2025) | ADT Torrão | Não (0,00 €); o «21,00» ao lado da parede de tijolo é a quantidade, não preço |
| Habitações municipais de Palmela (processo 8269/2025: picagem de reboco de laje, demolição de azulejo e de tijolo) | Câmara de Palmela | Não (só quantidades) |
| Proposta orçamental, Azeitão (Setúbal) | Junta de Freguesia, **maio de 2020** | Sim, mas **fora de data** (regra: 2023+). Guardada só como contexto no CSV |

Conclusão prática: os preços de propostas adjudicadas ficam em plataformas (Vortal, AnoGov) e raramente se publicam preenchidos nas peças do procedimento. O base.gov.pt só indexa o contrato, não o mapa. Para fechar esta lacuna é preciso pedir o «mapa de preços da proposta vencedora» à entidade (fora do âmbito desta ronda).

**Aviso sobre uma pesquisa anterior:** um resumo de pesquisa web indicava «tijolo 30x20x11 a 21 €/m² num concurso Vortal de jan/2025». Abri o PDF: o 21,00 é a quantidade. Não foi usado.

## Por serviço
Fontes novas = grupos novos com valor válido (2023+, só mão de obra ou separável). CYPE conta como grupo já usado.

| Serviço | Fontes novas | Mín / justo / premium (v1 → agora) | Alta? | Notas |
|---|---|---|---|---|
| `remocao_azulejo` | 0 | 12 / 13 / 13 → **sem alteração** | Não | CYPE DRA010 (9,01 obra nova; 11,09 reabilitação) só mão de obra, mas com operário não qualificado a 21,45 €/h, não a base oficial 27–28: contexto, não entra. Palmela, Espinho e Alvalade têm o artigo «picagem e remoção de azulejo» em branco. OLX: nenhum anúncio com preço e unidade. Continua «baixa»: 2 fontes de preço fixas, mesmo grupo de tabelas (Obras em Casa) |
| `reboco_interior` | 0 | 9,50 / 13,50 / 15 → **sem alteração** | Não | CYPE reabilitação RPR011 = 28,61 de mão de obra, mas é cal aérea lavada, 3 profissionais: não comparável. OLX: anúncios «reboco» todos «sob orçamento» |
| `reboco_exterior` | 0 | 12 / 13,50 / 15 → **sem alteração** | Não | Só o contexto de 2020 (16 €/m², argamassa pronta incluída) |
| `picagem_reboco` | 0 | 9,50 / 12 / 16,50 → **sem alteração** | Não | CYPE DRF031 de reabilitação: 10,43 a 15,82 €/h, fora pela regra 5. Contratos: só quantidades (Grândola, Palmela, Espinho) |
| `levantar_parede_tijolo_11` | 0 | 14 / 17,50 / 22 → **sem alteração** | Não | CYPE FFI010 reabilitação: 14,46 de mão de obra à taxa atual 27,28, mas tijolo de **7 cm**; FFQ010 a 18,48 €/h fica fora. Sem ficha de 11 cm com preço próprio |
| `demolicao_parede_tijolo` (com/sem carga) | 0 | 15,50 / 20 / 33 → **sem alteração** | Não | Separação com/sem carga sem dados novos válidos: CYPE já a faz na ficha (DPT020 inclui carga manual para contentor, 5,95–9,11); os guias (Quantobra 17,5–41) amontoam o entulho no local. Setúbal 2020: 24 €/m² com transporte a vazadouro (fora de data). Sugestão: manter uma chave, descrever «sem remoção de entulho» |
| `mao_obra_pedreiro_hora` | 2 (OLX 10 €/h; Pearls of Portugal 15–25 €/h com IVA = 12,20–20,33 sem IVA) | 12,50 / 15 / 29 → **sem alteração** | Não (esperado) | Os dois pontos novos caem dentro do intervalo e dão o primeiro `anuncio` da chave. OLX é um particular de fim de semana (extremo inferior). **2Work confirmado** (ver abaixo). **AICCOPN confirmado** (ver abaixo) |
| `mao_obra_dia` | 0 | 100 / 150 / 220 → **sem alteração** | Não (esperado) | Nenhum anúncio de «pedreiro à jorna» com preço de serviço e unidade (anúncios de emprego ignorados). Fórum da Casa 2023+: nada novo com dia explícito |
| `betonilha_regularizacao` | 0 | sem fonte → **continua sem proposta** | Não | CYPE já lido (9,50 e 11,37). Único ponto novo válido em data é «desde 6,25 €/m² IVA incluído» (obrasomosnos.pt), sem dizer se inclui material: não usado. OLX: «Fazemos Betonilhas» e similares só «sob orçamento». Setúbal 2020: 25 €/m² com material. Falta um preço de empreiteiro só de mão de obra com data |

### Confirmações pedidas
- **2Work (`Precario-2Work.pdf`, atualizado 2026, Área Metropolitana de Lisboa, sem IVA, faturação de trabalho temporário com encargos e margem).** Li o PDF por coordenadas (não só por ordem de leitura): **Pedreiro 1.ª = 13,13 €/h; Pedreiro 2.ª = 11,74 €/h**. O mapeamento da tabela v1 está certo. Outros valores da mesma tabela: Servente 11,28; Ladrilhador 13,65; Pintor 12,36; Barrador 14,42. Atenção: um resumo automático trocou-os (deu 13,65 ao pedreiro). O dia (105,04 e 93,92) é 8 h × 13,13 e 8 h × 11,74.
- **AICCOPN, «Encargos incidentes sobre a mão de obra para 2025» (13/06/2025).** Por coordenadas: grupo IX **Pedreiro 1.ª** 937,00 €/mês, 5,41 €/h sem encargos, 12,61 €/h com encargos, **15,13 / 15,76 / 16,39 €/h** com encargos + administração + lucro de 20 / 25 / 30 %. Pedreiro 2.ª (grupo X): 14,62 / 15,22 / 15,83. A linha de 15,76 da v1 é o pedreiro 1.ª a 25 %. Confirmado.

## Regional: factores 1,15 / 1,05 / 1,10 / 0,90
**Não consegui preços do mesmo serviço específicos de cada cidade** (Braga, Coimbra, Évora, Funchal, Ponta Delgada) em fontes independentes. As páginas «por cidade» de Fixando e Bluepeak são modelo: Fixando dá «8–9 €/m²» para pintura de interiores em Lisboa, Porto, Braga, Coimbra, Faro; Bluepeak repete «4–8 €/m²» e o mesmo texto em Faro, Lisboa, Porto. São iguais em todas as cidades: **sem sinal regional**. Évora tem página 404 no Fixando. O que existe de evidência real:

| Evidência | O que mostra |
|---|---|
| **Habitissimo, tabelas por cidade, todas atualizadas em 10/06/2026** (mesmo editor, mesma data) | **Azulejo/ladrilho, €/m²:** Lisboa, Porto, Aveiro 40–60 (ponto médio 50); Braga, Coimbra, Viseu, Setúbal 35–55 (45). Braga/Coimbra = 0,90 × Lisboa/Porto. **Demolição de parede:** mín. 35 em Lisboa e Porto, 30 em Setúbal, 25 em Braga, Coimbra, Leiria, Santarém, Gaia; máx. 80 igual → pontos médios 57,5 / 55 / 52,5 (interior ≈ 0,91 × Lisboa/Porto). **Gesso cartonado:** Lisboa, Porto 25–40; Faro, Braga, Vila Real, Leiria 22–40; Coimbra, Beja, Santarém, Guarda, Portalegre **e Funchal e Ponta Delgada 20–40**; média nacional 30 → Lisboa/Porto 1,08, Faro/Braga 1,03, interior e **ilhas 1,00**. **Pintura interior:** intervalos totais sem unidade: Lisboa, Porto 200–1.200; Coimbra, Braga 150–1.000; Setúbal 150–1.200 (fraco, sem €/m²). Faro, Évora e ilhas não aparecem em azulejo, demolição, pintura |
| **Obras em Casa, Lisboa vs Porto** (mesma empresa, mesma tabela, pares do CSV) | 16 serviços emparelhados: mediana Lisboa/Porto = **1,077** (reboco 1,08; picar 1,25; hora 1,20; dia 1,20; azulejo 1,00; betonilha 1,00; pintura interior 0,87). Um único grupo |
| **Quantobra** (base 10/08/2026) | «Lisboa e Algarve andam cerca de 10 a 15 % acima; o interior, 10 a 15 % abaixo.» Âmbito continente; **não** fala do Porto nem das ilhas |
| **Rivocalc** (27/07/2026) | «Em Lisboa e Porto, os custos de mão-de-obra são tipicamente 10 a 20% superiores ao resto do país»; a calculadora usa +15 % para as duas cidades. Não separa Lisboa de Porto |
| **Pearls of Portugal** (08/10/2026) | Lisboa, Cascais, Porto e Algarve «noticeably higher than inland»; interior do Porto (Tâmega e Sousa) «10–20% below those in the city». Sem ilhas |
| **Renovalgarve** (mar/2026; empresa do Algarve) | Mão de obra no Algarve «10–20% lower» que Lisboa e Porto; Porto «falls between». **Contradiz Quantobra** (Algarve +10–15 %) |

### Leitura por factor
- **Lisboa 1,15.** Suportado: Quantobra +10–15, Rivocalc +10–20 (usa 1,15). Habitissimo mostra +8 % sobre a média nacional da própria página. **Manter 1,15; faixa credível 1,08–1,15.**
- **Porto 1,05.** Evidência dividida: Obras em Casa dá Porto ≈ 7 % abaixo de Lisboa (1,15 / 1,077 = 1,07), o que cabe em 1,05–1,10; Habitissimo trata Lisboa e Porto de forma idêntica; Rivocalc também. **Sem prova para distinguir Porto de Lisboa por mais de ~7 %.** Manter 1,05 é defensável; 1,10 também.
- **Interior 0,90.** Suportado: Quantobra −10–15, Pearls −10–20, Habitissimo Braga/Coimbra = 0,90 de Lisboa/Porto em azulejo (mas Braga é cidade, não interior profundo). **Manter 0,90.** Nota: se Lisboa é 1,15, a razão interior/Lisboa nas fontes é 0,80–0,91, enquanto 0,90/1,15 = 0,78; ligeiramente abaixo mas na faixa de Quantobra (0,74–0,82).
- **Algarve 1,10.** **Fontes em conflito:** Quantobra +10–15 contra Renovalgarve −10–20 vs Lisboa (= cerca de 0,95–1,05 da média nacional se Lisboa for 1,15). Habitissimo põe Faro um degrau acima do interior em gesso (1,03). **Sem consenso; confiança baixa.** Sugestão para o dono decidir: 1,05 (meio das duas leituras) em vez de 1,10, ou manter 1,10 até haver preços algarvios.
- **Ilhas (Funchal, Ponta Delgada).** Única evidência direta: Habitissimo gesso cartonado, ambas 20–40 €/m², igual ao interior e à média nacional (1,00). Nenhuma fonte dá mão de obra nas ilhas para pedreiro, pintura ou reboco. **Proposta: 1,00, confiança baixa.** Razão: o único dado põe as ilhas ao nível da média; não há base para premium nem para desconto.

### Veredicto
O padrão **Lisboa e Porto acima, interior abaixo, ilhas ao nível da média** aparece em 3 de 3 fontes que o dizem, mas a magnitude assenta em guias de preços, não em preços de obra por cidade. Os factores atuais (1,15 / 1,05 / 0,90) ficam dentro das faixas das fontes; **Algarve 1,10 é o ponto frágil**. Para as ilhas, usar 1,00. Para fechar o teste faltam preços reais de pedreiro, pintor e ladrilhador por cidade (pedido direto, fora desta ronda).

## Fontes que não deram nada
OLX (pedreiro, trolha, reboco, picar, betonilha, jorna) e CustoJusto: dezenas de anúncios, quase todos «sob orçamento» ou preço sem unidade (8 €, 10 €, 15 €, 70 €…). Só o anúncio «Pedreiro faz trabalhos» (Almeirim) traz «10eur a hora». «Ladrilhador 10 euros M2» (Porto) é «sob orçamento» e só vale para grandes formatos e áreas grandes. Nino.pt copia a Habitissimo (não conta). Avenir-obras.pt mistura euros e francos suíços (ignorada). StarOfService, Worker.pt e Bark: sem páginas indexadas com preços.
