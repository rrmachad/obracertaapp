-- Order bumps do front (P-0058): ficheiros dos extras numa pasta privada do Storage.
-- Cada extra fica numa pasta com o nome do direito: extras/clientes/..., extras/materiais/...
-- Só descarrega quem tem esse direito ativo (has_entitlement); o reembolso tira o direito e, com ele, o acesso.
-- Compatível: não muda tabelas; correr mais de uma vez não faz mal.
--
-- Mapear os produtos da Hotmart (trocar pelos IDs reais, enviados pela sessão Hotmart):
--   insert into public.checkout_products (platform, external_product_id, product_key)
--   values ('hotmart', '<ID do Kit Clientes Diretos>', 'clientes')
--   on conflict (platform, external_product_id) do update set product_key = excluded.product_key;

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
