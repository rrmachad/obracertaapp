-- ⚠️ DADOS DE TESTE: NÃO CORRER EM PRODUÇÃO. Valores redondos para testar a Calculadora de Materiais
-- enquanto a tabela do Espião (fichas técnicas com fonte e data) não chega. Fonte marcada «DADOS DE TESTE».
insert into public.materiais_ref (trabalho, chave, nome, calculo, consumo, unidade, embalagem_qtd, embalagem_nome, quebra_pct, lado_min_cm, lado_max_cm, fonte, data_referencia, ordem) values
  ('pintura_interior', 'primario', 'Primário', 'area', 0.1, 'L', 15, 'lata de 15 L', null, null, null, 'DADOS DE TESTE', '2026-12-20', 1),
  ('pintura_interior', 'tinta', 'Tinta plástica', 'area_demao', 0.1, 'L', 15, 'lata de 15 L', 5, null, null, 'DADOS DE TESTE', '2026-12-20', 2),
  ('pintura_exterior', 'primario', 'Primário de exterior', 'area', 0.12, 'L', 15, 'lata de 15 L', null, null, null, 'DADOS DE TESTE', '2026-12-20', 1),
  ('pintura_exterior', 'tinta', 'Tinta de exterior', 'area_demao', 0.12, 'L', 15, 'lata de 15 L', 5, null, null, 'DADOS DE TESTE', '2026-12-20', 2),
  ('reboco', 'argamassa', 'Argamassa de reboco', 'area_cm', 14, 'kg', 25, 'saco de 25 kg', 5, null, null, 'DADOS DE TESTE', '2026-12-20', 1),
  ('betonilha', 'argamassa', 'Argamassa de betonilha', 'area_cm', 20, 'kg', 25, 'saco de 25 kg', 5, null, null, 'DADOS DE TESTE', '2026-12-20', 1),
  ('ceramica_pavimento', 'pecas', 'Peças cerâmicas', 'pecas', 1, 'm²', null, 'caixa', 10, null, null, 'DADOS DE TESTE', '2026-12-20', 1),
  ('ceramica_pavimento', 'cola_pequena', 'Cola cimentícia', 'area', 4, 'kg', 25, 'saco de 25 kg', null, 0, 30, 'DADOS DE TESTE', '2026-12-20', 2),
  ('ceramica_pavimento', 'cola_grande', 'Cola cimentícia flexível', 'area', 6, 'kg', 25, 'saco de 25 kg', null, 30.01, 999, 'DADOS DE TESTE', '2026-12-20', 3),
  ('ceramica_pavimento', 'juntas', 'Argamassa de juntas', 'juntas', 1.6, 'kg', 5, 'saco de 5 kg', null, null, null, 'DADOS DE TESTE', '2026-12-20', 4),
  ('ceramica_parede', 'pecas', 'Azulejos', 'pecas', 1, 'm²', null, 'caixa', 10, null, null, 'DADOS DE TESTE', '2026-12-20', 1),
  ('ceramica_parede', 'cola', 'Cola cimentícia', 'area', 3.5, 'kg', 25, 'saco de 25 kg', null, null, null, 'DADOS DE TESTE', '2026-12-20', 2),
  ('ceramica_parede', 'juntas', 'Argamassa de juntas', 'juntas', 1.6, 'kg', 5, 'saco de 5 kg', null, null, null, 'DADOS DE TESTE', '2026-12-20', 3),
  ('pladur', 'placas', 'Placas de gesso cartonado (1,20 × 2,50 m)', 'area', 2.1, 'm²', 3, 'placa de 3 m²', 5, null, null, 'DADOS DE TESTE', '2026-12-20', 1),
  ('pladur', 'montantes', 'Montantes', 'area', 2, 'm', 3, 'perfil de 3 m', null, null, null, 'DADOS DE TESTE', '2026-12-20', 2),
  ('pladur', 'canais', 'Canais', 'area', 0.8, 'm', 3, 'perfil de 3 m', null, null, null, 'DADOS DE TESTE', '2026-12-20', 3),
  ('pladur', 'parafusos', 'Parafusos', 'area', 30, 'un', 1000, 'caixa de 1000', null, null, null, 'DADOS DE TESTE', '2026-12-20', 4),
  ('pladur', 'massa', 'Massa de juntas', 'area', 0.5, 'kg', 20, 'saco de 20 kg', null, null, null, 'DADOS DE TESTE', '2026-12-20', 5),
  ('impermeabilizacao', 'membrana', 'Membrana líquida', 'area_demao', 1, 'kg', 20, 'balde de 20 kg', null, null, null, 'DADOS DE TESTE', '2026-12-20', 1),
  ('impermeabilizacao', 'rede', 'Rede de reforço', 'area', 1.1, 'm²', 50, 'rolo de 50 m²', null, null, null, 'DADOS DE TESTE', '2026-12-20', 2)
on conflict (trabalho, chave) do nothing;
