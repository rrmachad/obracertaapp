-- Obra Certa · Diário de Obra · produtos da Hotmart → direito que dão.
-- NÃO APLICADO. Passo P4 da ordem de publicação, só com o ok do dono: corre-se logo DEPOIS do aplicar_diario_u4_u8.sql
-- e ANTES de submeter os dois produtos à Hotmart (registados a 20/12/2026, em rascunho), para que uma compra
-- do revisor da Hotmart já dê acesso. Não muda nada a quem já é cliente: só junta estas duas linhas.
-- Pode correr-se mais de uma vez.
--
--   9344567  Diário de Obra   29,90 €  https://pay.hotmart.com/R109081964S?off=bmn2zaue
--   9344660  Diário Essencial  9,90 €  https://pay.hotmart.com/N109082089U?off=ik9thcox

insert into public.checkout_products (platform, external_product_id, product_key)
values
  ('hotmart', '9344567', 'diario_obra'),
  ('hotmart', '9344660', 'diario_obra_lite')
on conflict (platform, external_product_id) do update set product_key = excluded.product_key;

-- Verificação: devem aparecer 5 linhas (9109377, 9351778, 9351863, 9344567, 9344660).
-- select platform, external_product_id, product_key from public.checkout_products order by external_product_id;

-- Desfazer (as compras já feitas ficam com o direito; só deixam de entrar novas):
-- delete from public.checkout_products where platform = 'hotmart' and external_product_id in ('9344567', '9344660');
