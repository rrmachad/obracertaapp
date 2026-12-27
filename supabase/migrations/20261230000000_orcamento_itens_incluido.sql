-- «O que está incluído»: passos que o profissional escolheu para cada serviço do orçamento (vão no PDF).
-- ⚠️  NÃO APLICADA. Correr no SQL Editor do projeto pkqizjqrvwwdpjhtkocd ANTES de publicar o site, só com o ok do dono.
-- Compatível: coluna nova e opcional, sem valor por omissão. Os orçamentos que já existem ficam iguais e o
-- site que está no ar continua a funcionar sem saber dela. Pode correr-se mais de uma vez.
-- As regras de acesso da tabela (cada um só vê os seus orçamentos) já cobrem a coluna nova.

alter table public.orcamento_itens
  add column if not exists incluido text[];

comment on column public.orcamento_itens.incluido is
  'Passos incluídos no serviço, escolhidos pelo profissional; aparecem no PDF. Nulo = nenhum.';

-- A API do Supabase passa a conhecer a coluna de imediato.
notify pgrst, 'reload schema';

-- Verificar (1 linha):
--   select column_name, data_type from information_schema.columns
--    where table_schema = 'public' and table_name = 'orcamento_itens' and column_name = 'incluido';
-- Reverter (apaga os passos guardados; publicar antes o site anterior):
--   alter table public.orcamento_itens drop column if exists incluido;
