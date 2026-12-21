-- SQL único dos extras (order bumps): Kit Clientes Diretos e Calculadora de Materiais.
-- Correr no SQL Editor do Supabase (pkqizjqrvwwdpjhtkocd) só com o ok do dono, ANTES de publicar o ramo
-- front/bump-materiais. Pode correr-se mais de uma vez.
-- Junta: 20261225000000_orcamentos_extras_bumps.sql + os dois produtos da Hotmart.
-- A Calculadora não precisa de tabela: as fórmulas e as fontes estão no código.

-- Order bumps do front (P-0058): ficheiros dos extras numa pasta privada do Storage.
-- Cada extra fica numa pasta com o nome do direito: extras/clientes/..., extras/materiais/...
-- Só descarrega quem tem esse direito ativo (has_entitlement); o reembolso tira o direito e, com ele, o acesso.
-- Compatível: não muda tabelas; correr mais de uma vez não faz mal.
--
-- Os produtos da Hotmart (Kit 9351778 → clientes; Calculadora 9351863 → materiais) mapeiam-se em
-- supabase/aplicar_extras.sql, que junta esta migração e essas linhas num só ficheiro.

insert into storage.buckets (id, name, public)
values ('extras', 'extras', false)
on conflict (id) do update set public = false;

drop policy if exists "extras_ler_com_direito" on storage.objects;
create policy "extras_ler_com_direito"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'extras'
    and public.has_entitlement(auth.uid(), (storage.foldername(name))[1])
  );
-- Sem políticas de escrita: os ficheiros sobem-se pelo painel do Supabase (Storage → extras).

-- Produtos da Hotmart → direito que dão (nenhum dá acesso aos Orçamentos).
insert into public.checkout_products (platform, external_product_id, product_key)
values
  ('hotmart', '9351778', 'clientes'),
  ('hotmart', '9351863', 'materiais')
on conflict (platform, external_product_id) do update set product_key = excluded.product_key;
