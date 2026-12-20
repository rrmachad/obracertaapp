-- Pacote 2 do front · IVA a 6% com material (verba 2.27 da Lista I do CIVA):
-- o material acima de 20% do valor global paga 23%. Guarda-se o valor do material incluído.
-- Compatível: coluna nova e opcional; os orçamentos que já existem ficam iguais.
-- Correr no SQL Editor do projeto pkqizjqrvwwdpjhtkocd ANTES de publicar o pacote 2. Pode correr-se mais de uma vez.

alter table public.orcamentos
  add column if not exists valor_material numeric(10, 2);

alter table public.orcamentos drop constraint if exists orcamentos_valor_material_positivo;
alter table public.orcamentos
  add constraint orcamentos_valor_material_positivo check (valor_material is null or valor_material >= 0);

-- Verificar (1 linha):
--   select column_name from information_schema.columns
--    where table_schema = 'public' and table_name = 'orcamentos' and column_name = 'valor_material';
-- Reverter:
--   alter table public.orcamentos drop column if exists valor_material;
