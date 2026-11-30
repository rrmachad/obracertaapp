# 2.ª ronda: acabamentos (mão de obra, sem IVA, Portugal, 30/11/2026)

Serviços: `barramento_parede`, `pintura_teto`, `pintura_fachada`, `estuque_projetado`, `gesso_cartonado_parede`, `pavimento_flutuante`, `rodape`, `impermeabilizacao_terraco`, `etics_capoto`.
Pontos novos: `r2-pontos-acabamentos.csv` (41 linhas; a coluna `notas` diz USADO ou NÃO USADO no cálculo).
Regras seguidas: 1 a 6 de `lacunas-v1.md`. Regra 7 (pedido direto) não aplicada: ninguém contactado, nenhum formulário, nenhum login.

## Resumo

| chave | fontes novas válidas | v1 (mín/justo/premium) | proposta r2 (mín/justo/premium) | «alta»? |
|---|---|---|---|---|
| `pavimento_flutuante` | 9 (3 empresas + 6 anúncios) | 7 / 9 / 10,50 | **7 / 8 / 10** | **Sim** |
| `gesso_cartonado_parede` (simples) | 1 anunciante novo com «mão de obra» explícita | 10 / 14 / 19 | **10 / 12 / 14** (simples) | **Sim**, só para «simples» (ver abaixo) |
| `gesso_cartonado_parede` (isolamento/hidrófugo) | 0 | — | 17 / 18 / 19 | Não (só CYPE) |
| `rodape` (MDF/laminado) | 2 | 4,50 / 10 / 15 | **2 / 3 / 3,50** | Não (3 fontes, média) |
| `rodape` (cerâmico) | 0 | — | sem proposta nova | Não |
| `barramento_parede` | 0 válidas | 3 / 5,50 / 8 | manter | Não (baixa) |
| `pintura_teto` | 0 válidas | 7 / 8 / 14,50 | manter | Não |
| `pintura_fachada` | 1 (CYPE base atual) | 6 / 7 / 11 | manter; CYPE 9,76 confirma o topo | Não |
| `estuque_projetado` | 0 | 8,50 / 10 / 14,50 | manter | Não |
| `impermeabilizacao_terraco` | 0 (e sai 1 ponto v1) | 6,50 / 9 / 12 | **6,50 / 7,50 / 12** | Não (baixa) |
| `etics_capoto` | 0 | 21 / 28 / 35 | manter | Não |

Conclusão: a web portuguesa de preços está saturada. Quase tudo o que aparece é um dos sites já usados ou um guia com material incluído. As únicas fontes novas com preço de mão de obra utilizável vieram de anúncios OLX com valor fixo e de três tabelas de empresas (Leroy Merlin, Remo Santos, Senhor Faz Tudo), todas de pavimentos. Para os outros sete serviços, só o pedido direto (regra 7, não feito) ou um contrato público com preços preenchidos pode fechar a lacuna.

## Achados que mexem na v1

1. **CYPE QAW060 (impermeabilização, 10,32 €/m²) deve sair.** A decomposição usa 19,19 / 18,74 €/h, base antiga: fica fora pela regra 5. Em `impermeabilizacao_terraco` sobram CYPE NLG070 6,48, Obras em Casa Porto 7,75 e Habitissimo 4 / 12.
2. **CYPE rodapé cerâmico (2,56 / 2,95 €/m)** usa 16,85 €/h: fora. O ponto 2,76 (madeira) e 3,30 (laminado) do v1 usam 27,28 €/h e ficam.
3. **CYPE ZFF002 (ETICS)** reaberto: decomposição 3,06 + 2,90 + 17,90 + 17,47 = 41,33 com 28,05 / 27,28 / 26,63 €/h. A base é a atual; a dúvida do rascunho fica resolvida. O valor continua um outlier (1,31 h de rebocador+ajudante por m²).
4. **CYPE RFP010 (fachada):** a variante «sobre paramento exterior» tem MO 4,94 + 4,82 = **9,76 €/m²** a 27,28 €/h. A variante «de paramentos exteriores» (4,26 total) usa 16,85 €/h e fica fora.
5. **CYPE gesso projetado:** oficial 5,18 + ajudante 3,09 = **8,27**; com a máquina 9,98. O v1 usou 9,73, que não consegui reproduzir a partir da ficha. Rever.
6. **CYPE FBY022 (pladur hidrófugo):** decomposição lida por inteiro, 9,79 + 9,29 = 19,08 (28,05 / 26,63 €/h). O ajudante deixa de ser «assumido». FBY100 (lã mineral) 8,64 + 8,20 = 16,84 confirmado.
7. O calculador de variantes da CYPE (`calculaprecio.asp`, usado para a variante horizontal/teto) exige verificação anti-robô. Não foi contornado; por isso não há preço CYPE de teto.

## Por serviço

### `pavimento_flutuante` (€/m²): alta atingida
Fontes novas (2023+, só colocação):
- Empresas: Leroy Merlin 9,49 (loja, tratado com IVA: 7,72; página 403, valor via resumo de pesquisa, mínimo 106 € até 8 m²), Remo Santos (Porto) 8 / 7 / 6 por escalão de área (mínimo 10 m², isolamento acústico incluído, rodapé excluído), Senhor Faz Tudo (Sintra, nov. 2026) 11,50 (IVA não indicado, usado tal qual).
- Anúncios OLX com preço fixo: Mafamude/Gaia 5, Santarém 7 (com rodapé), Barreiro 8, Pinhal Novo 10 (com rodapé), Espinho 10, Moita 10 (2023). Ignorados por serem «desde / a partir de»: Cacém 10, Coimbra 6.
- Cálculo com os 9 valores, uma linha por fonte: P20 7,43 / mediana 8,00 / P80 10,00 (razões 0,93 e 1,25, dentro de ±30%). Juntando os pontos do v1 (Habitissimo 8 e 10, CYPE 4,89, Obras em Casa Porto 11) dá P20 7,29 / 8,00 / 10,00.
- Tipos: `empresa_tabela` e `anuncio` (mais `cype` e `marketplace_guia` do v1). Critério «alta» cumprido.
- Proposta: **mín 7 / justo 8 / premium 10**. O justo desce de 9 para 8. Sem fator regional claro: Porto 5–10, Lisboa e margem sul 8–11,50.
- Chave a manter separada: preço «com rodapé» (7 e 10 nos anúncios) vs só flutuante; a diferença não se vê nos dados.

### `gesso_cartonado_parede`: split recomendado
- **Parede simples** (sem isolamento nem hidrófugo): casaslsf 8–14, Quina 8–20, Homify 10–20, Habitissimo 12, Rivocalc 14 (Lisboa/Porto), OLX 10 (v1) e **OLX Porto/Braga/Matosinhos 9,50–10 «da mão de obra»** (novo; o anunciante tem 3 anúncios, conta como 1 fonte). Com um valor por fonte (ponto médio das faixas): 11 / 14 / 15 / 12 / 14 / 10 / 9,5, dá P20 10,2 / mediana 12,0 / P80 14,0 (razões 0,85 e 1,17). Proposta **10 / 12 / 14**. Cumpre «alta» (7 fontes, 3 tipos), mas só uma é nova.
- **Com isolamento (lã mineral) ou hidrófugo:** só CYPE (FBY100 16,84; FBY022 19,08). Proposta provisória **17 / 18 / 19**, confiança baixa (1 fonte). Explica a dispersão do v1 (P20 10 vs justo 14): os 17–19 eram misturados com os 8–14 de parede simples.
- «Desde» (não usados no cálculo): Évora (DSR360) 11 tetos e paredes, 14 divisórias, «mão de obra desde 20 com pintura incluída»; Benfica 10. Corroboram o Alentejo sem desvio visível.
- Contexto de contrato público (com material, não usado): Univ. de Aveiro 2025, W622 18,73 €/m² (placa 15 mm sobre perfis) e W115 parede dupla com lã mineral 72,92 €/m². Servem para mostrar quanto o material pesa.

### `rodape`: split MDF/laminado vs cerâmico
- Pontos novos para **MDF/laminado**: Leroy Merlin 1,99 €/ml (÷1,23 = 1,62; inclui deslocação até 30 km; página 403, valor via resumo) e OLX Mafamude 3 €/ml. Com CYPE madeira 2,76 e laminado 3,30 (27,28 €/h, v1): P20 2,30 / mediana 2,88 / P80 3,12.
- Proposta **rodape_mdf: 2 / 3 / 3,50**, confiança média (3 fontes independentes: loja, CYPE, anúncio).
- Os 10–20 €/m do v1 (Habitissimo 20, Vintageobras 16, Zaask 10, Quina 10, casaslsf 10) não batem com isto: provavelmente incluem material, pintura ou rodapé de madeira maciça/cerâmico. O justo atual de 10 parece alto para MDF.
- **Cerâmico:** nenhum ponto novo válido (CYPE com 16,85 €/h fora). Os pontos já existentes apontam para 4–7 €/m (Habitissimo ≈ 4,3 em 30 m; Obras em Casa Porto 6,75), mas são do v1, não desta ronda.
- Anúncios antigos ignorados (antes de 2023): Maia 3,50 (2021), Canelas 2 (2018).

### `barramento_parede`: sem fonte válida nova
- CYPE RYP040: MO 3,46 €/m² (só oficial, 1 aplicação de massa até 5 mm sobre tinta texturada). Serve de indicador por camada, não de preço de 2 demãos + lixagem.
- OLX Vila do Conde: «2–5 €/m² por demão, a partir de» (2 demãos ≈ 4–10, derivado; material desconhecido). OLX Benfica: «Barramento: 12 €» (unidade e material não indicados).
- Shine Repair dá 10–20 para barramento de juntas em pladur, outro âmbito (e já estava nos pontos do v1).
- Proposta: manter 3 / 5,50 / 8, baixa. Os indicadores novos (3,46 por camada; 4–10 por 2 demãos) são compatíveis com o justo de 5,50.

### `pintura_teto`: sem fonte válida nova
- Nenhum preço de teto separado de paredes, com mão de obra explícita, fora das fontes já usadas. O OLX Porto Salvo (9 €/m², 1 passagem, grandes áreas) e os «desde 6» de Matosinhos e Cucujães não distinguem teto.
- CYPE RIP035 vertical (paredes) MO 6,97 a 27,28 €/h; a variante horizontal não foi obtida (anti-robô).
- Proposta: manter 7 / 8 / 14,50. Para fechar: preço de teto de 2–3 pintores (regra 7).

### `pintura_fachada`: CYPE atual no topo
- CYPE RFP010 MO 9,76 (base atual) substitui o RFP010 de base antiga do v1. Fica acima do justo de 7 e perto do premium de 11.
- Sem outro ponto novo (OLX «exterior desde 15», material desconhecido; Alvalade 7 com material).
- Proposta: manter 6 / 7 / 11; o CYPE 9,76 justifica não baixar o premium.

### `estuque_projetado`: sem fonte nova
- Os anúncios OLX de estucadores são «sob orçamento»; renovarcasas.pt (8,50–9,50 com material) é de 2018.
- Reler a ficha CYPE muda o ponto do v1 (9,73 → 8,27 só MO, 9,98 com máquina). Não altera a proposta de forma material.
- Proposta: manter 8,50 / 10 / 14,50, média.

### `impermeabilizacao_terraco`: baixa depois da limpeza
- Sai CYPE QAW060 (base antiga). Sobram NLG070 6,48, Obras em Casa Porto 7,75, Habitissimo 4 e 12: mediana ≈ 7,1.
- Sem fontes novas só de mão de obra: impermeabilizaportugal.pt (15–45 com material, IVA não indicado), impermeabilizar.pt (35–52 sem IVA, com material), Perspectiva e visualupworks (25–70 com material). OLX Penafiel 6,50 é de 2022 e sem unidade.
- Proposta: **6,50 / 7,50 / 12**, baixa (menos de 4 pontos válidos).

### `etics_capoto`: sem fonte nova
- CYPE ZFF002 reaberto (acima). Todos os outros resultados (idealista, Aresta, Betac, Energia da Casa, Xproject, Localdoor, Cume) são totais com material; só a Liztherm (já usada) separa os 25 €/m².
- OLX: «sob orçamento»; Baixa da Banheira (preço 20 sem unidade) e «isolamento térmico 45» não usados.
- Proposta: manter 21 / 28 / 35, média.

## Contratos públicos (regra 4)
- Abertos e lidos: Univ. de Aveiro (base.gov.pt, aditamento 108089, 2025), Câmara de Espinho (mapa de quantidades 2024 e 2025), contrato 8/2025 (29 fogos), contrato 36/2024 (Mem Martins, 48 fogos), contrato do Ministério das Finanças (2022), Vortal ADT Torrão (2025), Vila do Conde Bairro da Câmara (2015).
- Resultado: **zero pontos utilizáveis de mão de obra.** Espinho, Vortal e os contratos 8/2025 e 36/2024 só têm quantidades ou preços em branco (o preço unitário está num anexo que não é público na peça). Vila do Conde tem preços unitários mas é de 2015 (excluído por data). Aveiro 2025 tem preços da proposta, mas com material (2 pontos de contexto no CSV).
- Gebalis, Domus Social e IHRU não foram esgotados: a pesquisa web não devolveu peças de procedimento com preços unitários para estes serviços.

## Fontes tentadas sem proveito
- Leroy Merlin e Clasf: 403 ao abrir (Leroy Merlin só via resumo de pesquisa). Os anúncios Clasf de Lisboa (flutuante em escalões 20 / 15 / 10 / 8 €/m², rodapé 3 €/ml) não foram abertos e não entram no CSV; seriam uma 4.ª fonte de rodapé MDF se confirmados.
- ObraPro: 402. preco-m2.pt e Shine Repair: sem ligação. Quantobra: já usado; a página `alvenaria-e-gesso` não tem barramento nem pladur com preço.
- AKI e Bricomarché: nenhum preço de colocação de flutuante ou rodapé publicado nos resultados.
- Weber, Secil, Sto, Knauf, Placo: não publicam preço de aplicação.
- Pedidos diretos: não feitos.
