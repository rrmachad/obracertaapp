-- Calculadora de Materiais (order bump «materiais», P-0058): rendimentos de cada material por trabalho.
-- Só quantidades, sem preço de material. Cada linha tem a fonte (ficha técnica do fabricante) e a data.
-- Só lê quem tem o direito «materiais» ativo. A tabela nasce vazia: os dados entram pelo seed do Espião.
-- Compatível: tabela nova; correr mais de uma vez não faz mal.
--
-- Como se calcula (lib/materiais.ts):
--   area          quantidade = área × consumo                          (ex.: placas, perfis, primário)
--   area_demao    quantidade = área × consumo × demãos                 (tintas, impermeabilizantes)
--   area_cm       quantidade = área × consumo × espessura em cm        (reboco, betonilha)
--   pecas         quantidade = área (m² de peças; caixas pelos m² por caixa indicados pelo utilizador)
--   juntas        kg/m² = (A + B) / (A × B) × junta × espessura da peça × densidade (consumo = densidade, kg/dm³)
--   quebra_pct    só com fonte; sem quebra, a app diz que a lista sai sem quebra.
--   lado_min_cm / lado_max_cm: a linha só vale para peças com o lado maior nesse intervalo (cola por formato).

create table if not exists public.materiais_ref (
  id uuid primary key default gen_random_uuid(),
  trabalho text not null,
  chave text not null,
  nome text not null,
  calculo text not null check (calculo in ('area', 'area_demao', 'area_cm', 'pecas', 'juntas')),
  consumo numeric not null check (consumo >= 0),
  unidade text not null check (unidade in ('kg', 'L', 'm²', 'm', 'un')),
  embalagem_qtd numeric check (embalagem_qtd is null or embalagem_qtd > 0),
  embalagem_nome text,
  quebra_pct numeric check (quebra_pct is null or (quebra_pct >= 0 and quebra_pct <= 50)),
  lado_min_cm numeric,
  lado_max_cm numeric,
  fonte text not null,
  fonte_url text,
  data_referencia date not null,
  nota text,
  ordem integer not null default 0,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  constraint materiais_ref_chave_unica unique (trabalho, chave)
);

create index if not exists materiais_ref_trabalho_idx on public.materiais_ref (trabalho, ordem);

alter table public.materiais_ref enable row level security;

drop policy if exists "materiais_ref_ler_com_direito" on public.materiais_ref;
create policy "materiais_ref_ler_com_direito"
  on public.materiais_ref for select
  to authenticated
  using (ativo and public.has_entitlement(auth.uid(), 'materiais'));

revoke insert, update, delete on public.materiais_ref from anon, authenticated;
revoke select on public.materiais_ref from anon;

-- Mapear o produto da Hotmart (ID real enviado pela sessão Hotmart):
--   insert into public.checkout_products (platform, external_product_id, product_key)
--   values ('hotmart', '<ID da Calculadora de Materiais>', 'materiais')
--   on conflict (platform, external_product_id) do update set product_key = excluded.product_key;
