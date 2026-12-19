-- FASE 4 (Orçamentos por voz): catálogo de preços de referência + orçamentos.
-- ⚠️  NÃO APLICADA. Aplicar no SQL Editor do Supabase (pkqizjqrvwwdpjhtkocd) só com o ok do dono.
--     Pode correr-se mais de uma vez (if not exists / on conflict).
--
-- Tabelas novas:
--   servicos_ref     catálogo de serviços (pt-PT, sinónimos, unidade, mínimo de deslocação)
--   precos_ref       três preços de referência por serviço (só mão de obra, sem IVA)
--   orcamentos       cabeçalho do orçamento (um por cliente/obra)
--   orcamento_itens  linhas do orçamento
-- Colunas novas e opcionais em user_settings: nif, email_contacto, morada, localidade,
--   iva_regime_padrao, validade_padrao_dias (nome, telefone e logótipo já existem:
--   empresa_nome, whatsapp, empresa_logo_url).
--
-- Regras de acesso:
--   catálogo  -> leitura só por quem tem o direito 'orcamento_voz' ativo (ou admin);
--                os preços só saem quando mostrar_precos = true (confiança alta ou média).
--                Escrita: só pelo SQL Editor / service_role.
--   orcamentos e itens -> cada utilizador só vê e altera os seus.
-- Carga: os 93 serviços da tabela v2 (docs/precos/tabela-referencia-v2.csv), 33 marcados
--   como lancamento. Gerada por scripts/gerar_seed_precos.py.

-- ---------------------------------------------------------------------------
-- Perfil do profissional (user_settings)
-- ---------------------------------------------------------------------------
alter table public.user_settings
  add column if not exists nif text,
  add column if not exists email_contacto text,
  add column if not exists morada text,
  add column if not exists localidade text,
  add column if not exists iva_regime_padrao text not null default '23',
  add column if not exists validade_padrao_dias integer not null default 30;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'user_settings_iva_regime_padrao_check') then
    alter table public.user_settings
      add constraint user_settings_iva_regime_padrao_check
      check (iva_regime_padrao in ('23', '6', 'isento'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'user_settings_validade_padrao_dias_check') then
    alter table public.user_settings
      add constraint user_settings_validade_padrao_dias_check
      check (validade_padrao_dias between 1 and 365);
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- servicos_ref
-- ---------------------------------------------------------------------------
create table if not exists public.servicos_ref (
  id uuid primary key default gen_random_uuid(),
  chave text not null unique,
  nome text not null,
  sinonimos text[] not null default '{}',
  categoria text not null,
  unidade_padrao text not null check (unidade_padrao in ('m²', 'm', 'un', 'hora', 'dia', 'vg')),
  pais text not null default 'PT',
  lancamento boolean not null default false,
  ativo boolean not null default true,
  ordem integer not null default 0,
  nota text,
  preco_minimo_deslocacao numeric(10, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.servicos_ref enable row level security;

drop policy if exists "servicos_ref_select_com_acesso" on public.servicos_ref;
create policy "servicos_ref_select_com_acesso"
  on public.servicos_ref for select
  to authenticated
  using (
    public.has_entitlement(auth.uid(), 'orcamento_voz')
    or public.has_role(auth.uid(), 'admin')
  );

revoke insert, update, delete on public.servicos_ref from anon, authenticated;
revoke select on public.servicos_ref from anon;

drop trigger if exists update_servicos_ref_updated_at on public.servicos_ref;
create trigger update_servicos_ref_updated_at
  before update on public.servicos_ref
  for each row execute function public.update_updated_at_column();

-- ---------------------------------------------------------------------------
-- precos_ref (uma linha vigente por serviço e região)
-- ---------------------------------------------------------------------------
create table if not exists public.precos_ref (
  id uuid primary key default gen_random_uuid(),
  servico_id uuid not null references public.servicos_ref(id) on delete cascade,
  regiao text not null default 'PT',
  preco_min numeric(10, 2),
  preco_justo numeric(10, 2),
  preco_premium numeric(10, 2),
  moeda text not null default 'EUR',
  confianca text not null check (confianca in ('alta', 'media', 'baixa', 'sem fonte')),
  mostrar_precos boolean not null default false,
  n_fontes integer,
  fontes text,
  data_referencia date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint precos_ref_servico_regiao_unico unique (servico_id, regiao),
  constraint precos_ref_ordem check (
    preco_min is null or preco_justo is null or preco_premium is null
    or (preco_min <= preco_justo and preco_justo <= preco_premium)
  ),
  -- Só se mostram preços quando os três existem.
  constraint precos_ref_mostrar_exige_precos check (
    not mostrar_precos
    or (preco_min is not null and preco_justo is not null and preco_premium is not null)
  )
);

alter table public.precos_ref enable row level security;

drop policy if exists "precos_ref_select_com_acesso" on public.precos_ref;
create policy "precos_ref_select_com_acesso"
  on public.precos_ref for select
  to authenticated
  using (
    (mostrar_precos and public.has_entitlement(auth.uid(), 'orcamento_voz'))
    or public.has_role(auth.uid(), 'admin')
  );

revoke insert, update, delete on public.precos_ref from anon, authenticated;
revoke select on public.precos_ref from anon;

drop trigger if exists update_precos_ref_updated_at on public.precos_ref;
create trigger update_precos_ref_updated_at
  before update on public.precos_ref
  for each row execute function public.update_updated_at_column();

-- ---------------------------------------------------------------------------
-- orcamentos
-- ---------------------------------------------------------------------------
create table if not exists public.orcamentos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  numero integer not null,
  cliente_nome text not null default '',
  cliente_telefone text,
  cliente_email text,
  local_obra text,
  estado text not null default 'rascunho'
    check (estado in ('rascunho', 'enviado', 'aprovado', 'recusado')),
  validade_dias integer not null default 30 check (validade_dias between 1 and 365),
  valido_ate date,
  inclui_material boolean not null default false,
  iva_regime text not null default '23' check (iva_regime in ('23', '6', 'isento')),
  iva_taxa numeric(5, 2) not null default 23,
  iva_mencao text,
  subtotal numeric(12, 2) not null default 0,
  iva_valor numeric(12, 2) not null default 0,
  total numeric(12, 2) not null default 0,
  moeda text not null default 'EUR',
  observacoes text,
  snapshot_profissional jsonb,
  enviado_em timestamptz,
  decidido_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orcamentos_numero_unico unique (user_id, numero)
);

create index if not exists orcamentos_user_id_idx on public.orcamentos (user_id, created_at desc);

-- Número sequencial por utilizador (1, 2, 3…), atribuído no servidor.
create or replace function public.orcamentos_atribuir_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.numero is null or new.numero <= 0 then
    perform pg_advisory_xact_lock(hashtext('orcamentos_numero:' || new.user_id::text));
    select coalesce(max(numero), 0) + 1 into new.numero
    from public.orcamentos
    where user_id = new.user_id;
  end if;
  return new;
end;
$$;

revoke execute on function public.orcamentos_atribuir_numero() from public, anon, authenticated;

drop trigger if exists orcamentos_numero on public.orcamentos;
create trigger orcamentos_numero
  before insert on public.orcamentos
  for each row execute function public.orcamentos_atribuir_numero();

drop trigger if exists update_orcamentos_updated_at on public.orcamentos;
create trigger update_orcamentos_updated_at
  before update on public.orcamentos
  for each row execute function public.update_updated_at_column();

alter table public.orcamentos enable row level security;

drop policy if exists "orcamentos_select_own" on public.orcamentos;
create policy "orcamentos_select_own"
  on public.orcamentos for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "orcamentos_insert_own" on public.orcamentos;
create policy "orcamentos_insert_own"
  on public.orcamentos for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "orcamentos_update_own" on public.orcamentos;
create policy "orcamentos_update_own"
  on public.orcamentos for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "orcamentos_delete_own" on public.orcamentos;
create policy "orcamentos_delete_own"
  on public.orcamentos for delete to authenticated
  using (user_id = auth.uid());

revoke all on public.orcamentos from anon;

-- ---------------------------------------------------------------------------
-- orcamento_itens
-- ---------------------------------------------------------------------------
create table if not exists public.orcamento_itens (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid not null references public.orcamentos(id) on delete cascade,
  ordem integer not null default 0,
  servico_id uuid references public.servicos_ref(id) on delete set null,
  servico_chave text,
  descricao text not null,
  quantidade numeric(12, 3) not null default 1 check (quantidade >= 0),
  unidade text not null default 'un',
  preco_unitario numeric(10, 2) not null default 0 check (preco_unitario >= 0),
  nivel_preco text not null default 'proprio'
    check (nivel_preco in ('minimo', 'justo', 'premium', 'proprio')),
  preco_min_ref numeric(10, 2),
  preco_justo_ref numeric(10, 2),
  preco_premium_ref numeric(10, 2),
  total_linha numeric(12, 2) not null default 0,
  origem text not null default 'manual' check (origem in ('manual', 'voz')),
  transcricao_original text,
  created_at timestamptz not null default now()
);

create index if not exists orcamento_itens_orcamento_idx on public.orcamento_itens (orcamento_id, ordem);

alter table public.orcamento_itens enable row level security;

drop policy if exists "orcamento_itens_own" on public.orcamento_itens;
create policy "orcamento_itens_own"
  on public.orcamento_itens for all to authenticated
  using (exists (
    select 1 from public.orcamentos o
    where o.id = orcamento_id and o.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.orcamentos o
    where o.id = orcamento_id and o.user_id = auth.uid()
  ));

revoke all on public.orcamento_itens from anon;

grant select, insert, update, delete on public.orcamentos to authenticated;
grant select, insert, update, delete on public.orcamento_itens to authenticated;
grant select on public.servicos_ref, public.precos_ref to authenticated;

-- ---------------------------------------------------------------------------
-- Carga da tabela v2 (gerada; não editar à mão: alterar o CSV e voltar a gerar)
-- ---------------------------------------------------------------------------
-- 93 serviços, 33 de lançamento.
insert into public.servicos_ref
  (chave, nome, sinonimos, categoria, unidade_padrao, lancamento, ordem, nota, preco_minimo_deslocacao)
values
  ('pintura_interior_paredes', 'Pintura interior de paredes (2 demãos)', array['pintar paredes', 'pintar a casa', 'pintura de interior', 'pintura plástica', 'dar tinta', 'dar duas demãos', 'pintar divisões', 'pintar o apartamento', 'pintar o T2', 'pintar parede', 'pintura látex', 'rolar a parede']::text[], 'Pintura', 'm²', true, 1, 'Não inclui tinta. Paredes com fissuras ou buracos: somar preparação/barramento.', null),
  ('pintura_teto', 'Pintura de tetos', array['pintar o teto', 'pintar o tecto', 'pintura de tetos', 'pintar o teto da sala', 'pintar o forro', 'pintura de laje']::text[], 'Pintura', 'm²', true, 2, 'Não inclui tinta. Teto costuma custar 25–35% mais do que parede.', null),
  ('pintura_fachada', 'Pintura exterior de fachada / muros', array['pintar a fachada', 'pintura exterior', 'pintar o exterior', 'pintar a empena', 'pintar a frente da casa', 'pintar o muro', 'pintar a vedação', 'caiar', 'caiação', 'pintura externa', 'pintar fachada']::text[], 'Pintura', 'm²', true, 3, 'Não inclui tinta nem andaimes (andaime soma 4–10 €/m²). Muros sem andaime: perto do mínimo.', null),
  ('barramento_parede', 'Preparação e barramento de paredes', array['barrar', 'barramento', 'dar massa', 'emassar', 'betumar', 'estucar para pintar', 'lixar e barrar', 'preparar a parede', 'lixar', 'raspar tinta', 'tirar tinta velha', 'tirar papel de parede', 'massa corrida', 'passar massa', 'massa fina']::text[], 'Pintura', 'm²', true, 4, 'Faltam preços de barramento completo (2 demãos + lixagem). Escreva o seu preço por m².', null),
  ('pintura_porta', 'Pintura de porta interior (2 faces)', array['pintar a porta', 'esmaltar a porta', 'lacar a porta', 'lacagem', 'esmaltagem', 'pintar portas interiores', 'pintar aros e guarnições', 'pintar porta']::text[], 'Pintura', 'un', false, 5, 'Esmaltar. Lacar custa 2 a 3 vezes mais. As fontes raramente separam o material.', null),
  ('pintura_janela', 'Pintura de janela / caixilho', array['pintar a janela', 'pintar o caixilho', 'pintar as portadas', 'pintar as persianas', 'pintar o aro', 'pintar a esquadria']::text[], 'Pintura', 'un', false, 6, 'Varia muito com o tamanho e o estado. As fontes não separam o material.', null),
  ('envernizamento_madeira', 'Envernizamento de madeira (portas, janelas)', array['envernizar', 'dar verniz', 'vernizar', 'lixar e envernizar', 'lasur', 'velatura', 'passar verniz']::text[], 'Pintura', 'm²', false, 7, 'Por m² de superfície. Soalho: usar afagamento e envernizamento.', null),
  ('pintura_grades_ferro', 'Pintura de grades / portões de ferro', array['pintar o portão', 'pintar as grades', 'pintar o gradeamento', 'pintar ferro', 'pintar corrimão', 'antiferrugem', 'esmalte no ferro', 'pintar grade', 'pintar portão']::text[], 'Pintura', 'm²', false, 8, 'Sem preço de mercado só de mão de obra (CYPE: 19,16 €/m² com primário). Defina o seu preço.', null),
  ('tratamento_humidades', 'Tratamento de bolor / humidade antes de pintar', array['tratar o bolor', 'tirar o bolor', 'tratar humidade', 'humidades', 'tinta anti-fungos', 'anti-humidade', 'tratar salitre', 'tratar mofo', 'tirar mofo', 'infiltração']::text[], 'Pintura', 'm²', false, 9, 'Sem fonte só de mão de obra. Infiltração ou capilaridade exige diagnóstico: orçar à parte.', null),
  ('reparacao_fissuras', 'Reparação de fissuras', array['tapar fissuras', 'tratar fissuras', 'tapar rachas', 'tapar fendas', 'selar fissuras', 'rede nas juntas', 'corrigir trincas', 'tapar trinca', 'rachadura']::text[], 'Pintura', 'm', false, 10, 'Sem preço de mercado por metro (CYPE 5,36 €/m, base antiga; Habitissimo 4–7 € por fissura).', null),
  ('estuque_projetado', 'Estuque / gesso projetado', array['estuque', 'estucar', 'gesso projetado', 'gesso projectado', 'projetar gesso', 'estuque liso', 'gesso corrido', 'rebocar com gesso', 'gesso liso', 'reboco de gesso']::text[], 'Estuques e gesso cartonado', 'm²', true, 11, 'Não inclui gesso. Pé-direito alto ou paredes muito irregulares sobem o preço.', null),
  ('estuque_tradicional', 'Estuque tradicional (cal, escaiola, decorativo)', array['estuque de cal', 'estuque tradicional', 'escaiola', 'estuque decorativo', 'estuque veneziano', 'estuque à moda antiga', 'massa de cal']::text[], 'Estuques e gesso cartonado', 'm²', false, 12, 'Trabalho de especialista; preço muito variável. Validar com o profissional.', null),
  ('gesso_cartonado_parede_simples', 'Parede / divisória de pladur simples (só montagem)', array['pladur', 'parede de pladur', 'gesso cartonado', 'gesso acartonado', 'divisória', 'tabique', 'parede leve', 'forrar a parede com pladur', 'trasdosado', 'drywall', 'parede de gesso', 'parede seca']::text[], 'Estuques e gesso cartonado', 'm²', true, 13, 'Placa normal, sem isolamento nem hidrófugo. Não inclui placas nem perfis. Recortes sobem o preço.', null),
  ('gesso_cartonado_parede_isolamento_hidrofugo', 'Parede de pladur com lã mineral ou placa hidrófuga (só montagem)', array['pladur hidrófugo', 'placa verde', 'pladur com lã', 'parede de pladur com isolamento', 'pladur acústico', 'lã de rocha', 'drywall resistente à umidade', 'drywall com lã']::text[], 'Estuques e gesso cartonado', 'm²', false, 14, 'Só a CYPE dá preço (16,84–19,08 €/m²). Sem preço de mercado. Defina o seu preço.', null),
  ('gesso_cartonado_teto', 'Teto falso de pladur (só montagem)', array['teto falso', 'tecto falso', 'teto de pladur', 'rebaixar o teto', 'teto rebaixado', 'forro de gesso', 'forro de drywall', 'forro falso']::text[], 'Estuques e gesso cartonado', 'm²', true, 15, 'Não inclui placas nem perfis. Focos embutidos e sancas à parte.', null),
  ('sanca_gesso', 'Sanca / moldura de gesso', array['sanca', 'sanca de gesso', 'moldura de gesso', 'roda-teto', 'cortineiro', 'cimalha', 'cornija', 'sanca de luz indireta']::text[], 'Estuques e gesso cartonado', 'm', false, 16, 'Mínimo = colar sanca pré-fabricada; sanca de luz indireta fica no premium.', null),
  ('reboco_interior', 'Reboco interior', array['reboco', 'rebocar', 'reboco por dentro', 'reboco areado', 'areado', 'massa grossa', 'dar reboco', 'trolha (Norte)', 'emboço', 'reboco interno']::text[], 'Alvenaria e rebocos', 'm²', true, 17, 'Não inclui argamassa. Chapisco normalmente incluído.', null),
  ('reboco_exterior', 'Reboco exterior / fachada', array['reboco exterior', 'reboco de fachada', 'rebocar por fora', 'reboco areado', 'salpico', 'trolha (Norte)', 'emboço externo', 'reboco externo']::text[], 'Alvenaria e rebocos', 'm²', true, 18, 'Não inclui argamassa nem andaimes (acima de 2 pisos pesam muito).', null),
  ('chapisco', 'Chapisco', array['chapisco', 'salpico', 'crespido', 'aderência']::text[], 'Alvenaria e rebocos', 'm²', false, 19, 'Normalmente incluído no preço do reboco. Sem preço próprio em Portugal.', null),
  ('levantar_parede_tijolo_11', 'Levantar parede de tijolo de 11 cm', array['levantar parede', 'fazer uma parede', 'erguer parede', 'assentar tijolo', 'meter tijolo', 'alvenaria', 'tijolo de 11', 'tijolo furado', 'tabique', 'subir parede', 'levantar alvenaria']::text[], 'Alvenaria e rebocos', 'm²', true, 20, 'Não inclui tijolo nem argamassa. Reboco à parte.', null),
  ('levantar_parede_tijolo_15', 'Levantar parede de tijolo de 15 cm', array['parede de tijolo de 15', 'tijolo de 15', 'levantar parede de 15', 'parede exterior de tijolo', 'alvenaria de 15']::text[], 'Alvenaria e rebocos', 'm²', false, 21, 'Derivado do tijolo de 11 (×1,2), sem fonte direta. Não inclui material.', null),
  ('parede_bloco', 'Levantar parede de bloco de cimento', array['parede de bloco', 'bloco', 'bloco de cimento', 'bloco de betão', 'tijolo de cimento', 'bloco térmico', 'bloco de concreto']::text[], 'Alvenaria e rebocos', 'm²', false, 22, 'Derivado, sem fonte direta. Não inclui blocos nem argamassa.', null),
  ('abertura_rocos', 'Abertura de roços', array['roços', 'abrir roços', 'roçar', 'fazer regos', 'regos (Norte)', 'rasgar a parede', 'canal para tubo', 'rasgo', 'abrir canaleta', 'fazer a rasga']::text[], 'Alvenaria e rebocos', 'm', true, 23, 'Só 2 fontes. Diga se inclui tapar o roço. Em betão custa bastante mais. Escreva o seu preço.', null),
  ('abertura_vao_parede', 'Abertura de vão em parede não estrutural', array['abrir vão', 'abrir porta na parede', 'abrir janela', 'abrir passagem', 'rasgar vão', 'verga', 'abrir porta']::text[], 'Alvenaria e rebocos', 'un', false, 24, 'Só «a partir de 200 €» (1 empresa). Parede estrutural exige projeto: orçar caso a caso.', null),
  ('betonilha_regularizacao', 'Betonilha / regularização de pavimento', array['betonilha', 'regularizar o chão', 'nivelar o chão', 'camada de regularização', 'autonivelante', 'contrapiso', 'fazer o contrapiso', 'argamassa de nivelamento']::text[], 'Alvenaria e rebocos', 'm²', false, 25, 'Sem preço de mercado só de mão de obra (referências mistas 9,50–22,50 €/m²). Defina o seu preço.', null),
  ('massame_betao', 'Massame de betão', array['massame', 'lajeta de betão', 'piso de betão', 'base de betão', 'laje de piso', 'contrapiso de concreto']::text[], 'Alvenaria e rebocos', 'm²', false, 26, 'Sem preço de mercado só de mão de obra. Defina o seu preço.', null),
  ('muro_vedacao', 'Muro de vedação em blocos (só levantar)', array['muro', 'muro de vedação', 'muro de bloco', 'murete', 'vedação', 'muro de cerca', 'muro de divisa']::text[], 'Alvenaria e rebocos', 'm²', false, 27, 'Sem fundação, reboco nem pintura. Perto do preço de parede de tijolo; validar.', null),
  ('picagem_reboco', 'Picar reboco', array['picar', 'picar o reboco', 'picar a parede', 'picagem', 'tirar o reboco', 'rasgar o reboco', 'picar parede', 'remover reboco', 'descascar reboco']::text[], 'Demolições', 'm²', true, 28, 'Até ao tijolo. Entulho à parte (contentor).', null),
  ('demolicao_parede_tijolo', 'Demolição de parede de tijolo (não estrutural)', array['deitar abaixo a parede', 'partir a parede', 'demolir parede', 'tirar a parede', 'rebentar a parede', 'derrubar parede', 'quebrar parede', 'demolição']::text[], 'Demolições', 'm²', true, 29, 'Sem entulho (contentor à parte). Parede estrutural exige projeto: não usar este preço.', null),
  ('remocao_azulejo', 'Remoção de azulejo / mosaico', array['picar azulejo', 'tirar azulejo', 'arrancar o azulejo', 'remover azulejo', 'tirar o mosaico', 'quebrar revestimento', 'tirar cerâmica']::text[], 'Demolições', 'm²', true, 30, 'Sem entulho. Só 2 fontes (a mesma tabela em Porto e Lisboa + 1 guia). Escreva o seu preço.', null),
  ('remocao_pavimento_ceramico', 'Remoção de pavimento cerâmico', array['levantar o chão', 'tirar o piso', 'levantar o mosaico', 'picar o chão', 'tirar a tijoleira', 'remover ladrilho', 'quebrar piso']::text[], 'Demolições', 'm²', false, 31, 'Sem entulho. Com betonilha por baixo: somar remoção de betonilha.', null),
  ('remocao_betonilha', 'Remoção de betonilha', array['tirar a betonilha', 'picar a betonilha', 'levantar a betonilha', 'tirar o contrapiso', 'quebrar contrapiso']::text[], 'Demolições', 'm²', false, 32, 'Só 1 empresa publica (Porto 15, Lisboa 20 €/m²). Defina o seu preço.', null),
  ('ceramico_pavimento', 'Assentamento de cerâmico em pavimento', array['ladrilhar o chão', 'assentar ladrilho', 'pôr o chão', 'pôr mosaico no chão', 'tijoleira', 'cerâmico no chão', 'pavimento cerâmico', 'assentar piso', 'colocar piso', 'porcelanato']::text[], 'Revestimentos e pavimentos', 'm²', true, 33, 'Não inclui cerâmico nem cola. Grande formato, diagonal ou espinha sobem o preço.', null),
  ('ceramico_grande_formato', 'Assentamento de cerâmico de grande formato (60×120 ou maior)', array['grande formato', 'placa grande', '60 por 120', '120 por 60', 'grés porcelânico grande', 'porcelanato grande', 'lajota grande']::text[], 'Revestimentos e pavimentos', 'm²', false, 34, 'Só 2 fontes. Exige mais tempo e muitas vezes 2 pessoas; validar.', null),
  ('azulejo_parede', 'Assentamento de azulejo em parede', array['azulejar', 'assentar azulejo', 'pôr azulejo', 'ladrilhar a parede', 'revestimento de parede', 'assentar revestimento', 'revestir parede', 'colocar cerâmica na parede']::text[], 'Revestimentos e pavimentos', 'm²', true, 35, 'Não inclui azulejo nem cola. Formatos pequenos, mosaico e recortes sobem o preço.', null),
  ('mosaico_hidraulico', 'Assentamento de mosaico hidráulico', array['mosaico hidráulico', 'ladrilho hidráulico', 'mosaico antigo', 'ladrilho de cimento']::text[], 'Revestimentos e pavimentos', 'm²', false, 36, 'Sem fonte só de mão de obra (instalado com material: 100–250 €/m²). Defina o seu preço.', null),
  ('rejuntamento', 'Rejuntamento / refazer juntas', array['refazer juntas', 'betumar juntas', 'fechar juntas', 'enchimento de juntas', 'rejuntar', 'rejunte']::text[], 'Revestimentos e pavimentos', 'm²', false, 37, 'Normalmente incluído no assentamento. Sem preço próprio.', null),
  ('pavimento_flutuante', 'Colocação de pavimento flutuante / laminado', array['flutuante', 'chão flutuante', 'soalho flutuante', 'laminado', 'piso de encaixe', 'click', 'pôr o chão', 'piso laminado', 'assentar piso laminado']::text[], 'Revestimentos e pavimentos', 'm²', true, 38, 'Não inclui pavimento nem base. Rodapé e remoção do antigo à parte. Lojas cobram mínimo de 8–10 m².', null),
  ('vinilico_colocacao', 'Colocação de pavimento vinílico (click)', array['vinílico', 'vinil', 'chão de vinil', 'SPC', 'LVT', 'pavimento vinílico', 'piso vinílico', 'piso de vinil']::text[], 'Revestimentos e pavimentos', 'm²', false, 39, 'Vinílico colado ou em rolo custa mais. Fontes fracas: validar.', null),
  ('rodape_mdf', 'Colocação de rodapé de MDF / laminado', array['rodapé', 'rodapés', 'roda-pé', 'pôr rodapés', 'rodapé de MDF', 'rodapé lacado', 'rodapé laminado', 'rodapé do flutuante', 'guarnição']::text[], 'Revestimentos e pavimentos', 'm', true, 40, 'Rodapé de MDF ou laminado, com o pavimento. Não inclui o rodapé. Muitos cantos e recortes sobem o preço.', null),
  ('rodape', 'Colocação de rodapé (tipo não indicado pelas fontes)', array['rodapé de madeira', 'rodapé cerâmico', 'rodapé de pedra', 'roda-pé']::text[], 'Revestimentos e pavimentos', 'm', false, 41, 'As fontes não dizem o tipo; MDF/laminado ver rodape_mdf. Rodapé cerâmico sem preço próprio.', null),
  ('soalho_afagar_envernizar', 'Afagamento e envernizamento de soalho', array['afagar o soalho', 'afagamento', 'afagar e envernizar', 'lixar o chão', 'envernizar o soalho', 'restaurar tacos', 'polir tacos', 'sinteco', 'raspar e sintecar']::text[], 'Revestimentos e pavimentos', 'm²', false, 42, 'O verniz é parcela pequena (2–8 €/m²) e costuma vir incluído. Escadas cobram-se por degrau.', null),
  ('microcimento', 'Aplicação de microcimento', array['microcimento', 'cimento afagado fino', 'revestimento contínuo', 'cimento queimado']::text[], 'Revestimentos e pavimentos', 'm²', false, 43, 'Só CYPE separa a mão de obra (43,92 €/m²). Aplicadores especializados cobram mais. Defina o seu preço.', null),
  ('impermeabilizacao_terraco', 'Impermeabilização de terraço / varanda', array['impermeabilizar o terraço', 'impermeabilizar a varanda', 'tela', 'telas', 'tela asfáltica', 'pôr tela', 'membrana líquida', 'cobertura plana', 'manta asfáltica', 'impermeabilizar laje', 'passar manta']::text[], 'Impermeabilização e coberturas', 'm²', true, 44, 'Só aplicação, sem tela nem membrana. Fontes fracas: escreva o seu preço por m².', null),
  ('impermeabilizacao_casa_banho', 'Impermeabilização de casa de banho (antes do revestimento)', array['impermeabilizar a casa de banho', 'impermeabilizar o WC', 'impermeabilizar o duche', 'antes do azulejo', 'impermeabilizar banheiro', 'impermeabilizar box']::text[], 'Impermeabilização e coberturas', 'm²', false, 45, 'Sem fonte só de mão de obra. Muitos ladrilhadores incluem-na no m² de assentamento.', null),
  ('telhado_substituicao_telhas', 'Telhado: substituição de telha', array['trocar telhas', 'retelhar', 'refazer o telhado', 'mudar o telhado', 'substituir a cobertura', 'trocar telhado', 'destelhar e retelhar']::text[], 'Impermeabilização e coberturas', 'm²', false, 46, 'Não inclui telha, ripado nem andaime. Remover a telha antiga pesa 15–20%.', null),
  ('reparacao_telhado', 'Telhado: reparação pontual (até ~20 telhas)', array['arranjar o telhado', 'reparar o telhado', 'telhas partidas', 'trocar umas telhas', 'goteira', 'infiltração no telhado', 'consertar telhado', 'trocar telha quebrada']::text[], 'Impermeabilização e coberturas', 'vg', false, 47, 'Preço por intervenção. A telha custa pouco; acesso difícil ou andaime sobem muito.', null),
  ('telhado_revisao_geral', 'Telhado: revisão geral com impermeabilização', array['revisão do telhado', 'rever o telhado', 'manutenção do telhado', 'impermeabilizar as telhas', 'tratar o telhado', 'revisão de telhado', 'manutenção de telhado']::text[], 'Impermeabilização e coberturas', 'm²', false, 48, 'Valores incluem algum material (tinta impermeabilizante). Validar.', null),
  ('telhado_limpeza', 'Telhado: limpeza', array['limpar o telhado', 'lavar o telhado', 'tirar o musgo', 'hidrojato', 'limpeza de telhas', 'lavar telhado', 'limpeza de telhado']::text[], 'Impermeabilização e coberturas', 'm²', false, 49, 'Hidrofugação e resíduos à parte. Acesso difícil custa mais.', null),
  ('caleira_instalacao', 'Caleiras: instalação / substituição', array['caleira', 'caleiras', 'algeroz', 'algerozes', 'tubo de queda', 'trocar caleiras', 'caleira de zinco', 'calha', 'rufo', 'condutor']::text[], 'Impermeabilização e coberturas', 'm', false, 50, 'O mercado quota caleira instalada com material (15–35 €/m). Sem preço só de mão de obra.', null),
  ('caleira_limpeza', 'Caleiras: limpeza', array['limpar caleiras', 'limpar algerozes', 'desentupir caleiras', 'limpar tubos de queda', 'limpar calhas', 'limpeza de calhas']::text[], 'Impermeabilização e coberturas', 'm', false, 51, 'Por metro. Moradia completa: 140–200 € por visita (Habitissimo, Fixando).', null),
  ('etics_capoto', 'ETICS / capoto (só aplicação)', array['capoto', 'ETICS', 'isolamento pelo exterior', 'isolamento de fachada', 'pôr capoto', 'placa de EPS na fachada', 'isolamento térmico externo', 'EIFS']::text[], 'Isolamento', 'm²', true, 52, 'Não inclui placas, rede, argamassas nem andaimes (+10–20%).', null),
  ('isolamento_cobertura', 'Isolamento de cobertura / sótão', array['isolar o sótão', 'isolar o telhado', 'lã de rocha', 'lã mineral', 'isolamento do desvão', 'isolamento de forro', 'manta térmica']::text[], 'Isolamento', 'm²', false, 53, 'Âmbito muito variável: rolo simples (mínimo) a sótão com piso transitável (premium).', null),
  ('ponto_agua', 'Ponto de água ou esgoto', array['ponto de água', 'ponto de canalização', 'ponto de água quente', 'ponto de água fria', 'ponto de esgoto', 'ligação ao esgoto', 'ponto de picheleiro (Norte)', 'ponto hidráulico']::text[], 'Canalização', 'un', true, 54, 'Só 2 fontes. Muitos canalizadores orçam por WC ou à hora. Escreva o seu preço. Sem roço nem tapamento.', null),
  ('reparacao_fuga', 'Reparação de fuga / autoclismo', array['fuga de água', 'reparar fuga', 'arranjar fuga', 'autoclismo a pingar', 'arranjar o autoclismo', 'picheleiro (Norte)', 'vazamento', 'consertar vazamento', 'caixa acoplada']::text[], 'Canalização', 'vg', false, 55, 'Só 2 fontes (Braga, Coimbra). Preço por intervenção, sem peças. Escreva o seu preço ou cobre à hora.', null),
  ('desentupimento', 'Desentupimento simples (lavatório, pia, ralo, sifão)', array['desentupir', 'desentupimento', 'cano entupido', 'ralo entupido', 'pia entupida', 'limpar o sifão', 'desentupir pia', 'desentupidora']::text[], 'Canalização', 'un', false, 56, 'Já com deslocação na maior parte das fontes. Máquina ou hidrojato à parte. Lisboa mais caro.', null),
  ('desentupimento_sanita', 'Desentupimento de sanita', array['desentupir a sanita', 'sanita entupida', 'retrete entupida', 'desentupir vaso', 'vaso entupido', 'privada entupida']::text[], 'Canalização', 'un', false, 57, 'Com deslocação. Em Lisboa pode chegar a 150–375 €.', null),
  ('desentupimento_coluna', 'Desentupimento de coluna de prédio', array['desentupir a coluna', 'coluna entupida', 'esgoto do prédio entupido', 'desentupir prumada', 'coluna de esgoto']::text[], 'Canalização', 'un', false, 58, 'Camião de jato à parte (250–600 €).', null),
  ('troca_sanita_simples', 'Troca de sanita (mesmo sítio, sem remover a antiga)', array['trocar a sanita', 'pôr a sanita', 'montar a sanita', 'retrete', 'loiça sanitária', 'sanita com tanque', 'picheleiro (Norte)', 'trocar o vaso', 'vaso sanitário', 'bacia']::text[], 'Canalização', 'un', true, 59, 'Sanita de pousar ou com tanque, ligações existentes. Não inclui a sanita. Remover a antiga: ver linha própria.', null),
  ('substituicao_sanita_com_remocao', 'Substituição de sanita com remoção da antiga', array['tirar a sanita velha e pôr a nova', 'arrancar a sanita', 'substituir a sanita', 'trocar a loiça', 'tirar o vaso velho', 'trocar o vaso', 'privada']::text[], 'Canalização', 'un', true, 60, 'Retirar a sanita antiga e ligar a nova. Não inclui a sanita nem o entulho.', null),
  ('sanita_suspensa', 'Instalação de sanita suspensa', array['sanita suspensa', 'sanita de parede', 'autoclismo embutido', 'estrutura de sanita suspensa', 'geberit', 'vaso suspenso', 'caixa acoplada embutida']::text[], 'Canalização', 'un', true, 61, 'Sem preço de mercado (só CYPE, só a loiça, sem estrutura nem autoclismo embutido). Escreva o seu preço.', null),
  ('instalacao_lavatorio', 'Instalação de lavatório', array['lavatório', 'pôr o lavatório', 'trocar o lavatório', 'lavabo', 'pia do banheiro', 'cuba']::text[], 'Canalização', 'un', true, 62, 'Não inclui lavatório nem torneira. Com móvel: ver montagem de móvel de casa de banho.', null),
  ('instalacao_bide', 'Instalação de bidé', array['bidé', 'bidet', 'pôr o bidé', 'bidê']::text[], 'Canalização', 'un', false, 63, 'Não inclui o bidé nem a torneira.', null),
  ('base_duche', 'Instalação de base de duche', array['base de duche', 'prato de duche', 'poliban', 'pôr o duche', 'trocar a base de duche', 'box', 'base do chuveiro', 'colocar o box']::text[], 'Canalização', 'un', true, 64, 'Troca de base, sem base, resguardo nem impermeabilização. Trocar banheira por duche: ver linha própria.', null),
  ('troca_banheira_por_duche', 'Trocar banheira por base de duche', array['trocar a banheira por duche', 'tirar a banheira', 'pôr base de duche no lugar da banheira', 'trocar banheira por box']::text[], 'Canalização', 'un', false, 65, 'Inclui retirar a banheira e assentar a base. Canalização, azulejo e entulho à parte. Escreva o seu preço.', null),
  ('instalacao_banheira', 'Instalação de banheira', array['banheira', 'pôr a banheira', 'trocar a banheira', 'tina']::text[], 'Canalização', 'un', false, 66, 'Só 2 fontes. Remover a antiga e remates de azulejo à parte.', null),
  ('movel_casa_banho', 'Montagem de móvel de casa de banho', array['móvel do lavatório', 'móvel de casa de banho', 'móvel de WC', 'armário da casa de banho', 'gabinete', 'armário de banheiro']::text[], 'Canalização', 'un', false, 67, 'Com lavatório e torneira na maior parte das fontes. Armários altos à parte.', null),
  ('torneira_misturadora', 'Instalação de torneira / misturadora', array['torneira', 'misturadora', 'monocomando', 'trocar a torneira', 'bica', 'termostática', 'misturador']::text[], 'Canalização', 'un', false, 68, 'Não inclui a torneira. Termostática ou encastrada custa mais.', null),
  ('esquentador_instalacao', 'Instalação de esquentador', array['esquentador', 'pôr o esquentador', 'trocar o esquentador', 'aquecedor a gás', 'aquecedor de passagem']::text[], 'Canalização', 'un', false, 69, 'Não inclui aparelho nem kit de exaustão. Gás exige técnico credenciado.', null),
  ('termoacumulador_instalacao', 'Instalação de termoacumulador (até ~120 L)', array['termoacumulador', 'termo', 'pôr o termo', 'trocar o termoacumulador', 'boiler elétrico', 'aquecedor de acumulação']::text[], 'Canalização', 'un', false, 70, 'Não inclui o aparelho. Remover o antigo pode somar.', null),
  ('cilindro_instalacao', 'Instalação de cilindro (acima de 120 L)', array['cilindro', 'depósito de água quente', 'acumulador grande', 'boiler', 'reservatório térmico']::text[], 'Canalização', 'un', false, 71, 'Não inclui cilindro nem kit de tubagem.', null),
  ('ponto_luz', 'Ponto de luz', array['ponto de luz', 'ponto elétrico', 'saída de luz', 'ponto de iluminação', 'ponto no teto', 'foco']::text[], 'Eletricidade', 'un', true, 72, 'Ponto novo, sem material. Roço e tapamento podem ir à parte.', 25),
  ('troca_mecanismo_tomada', 'Troca de tomada ou interruptor (só o mecanismo)', array['trocar a tomada', 'mudar a tomada', 'trocar o interruptor', 'mudar o espelho', 'tomada partida', 'ficha', 'botão da luz', 'trocar tomada', 'trocar interruptor']::text[], 'Eletricidade', 'un', true, 73, 'Sem material, sem roço nem cabo. Trabalho avulso: cobre pelo menos a deslocação (mínimo).', 25),
  ('tomada_ponto_novo', 'Tomada ou interruptor novo (ponto novo com cabo)', array['tomada nova', 'pôr uma tomada', 'mais uma tomada', 'ponto de força', 'interruptor novo', 'comutador', 'puxar uma tomada', 'ponto de tomada']::text[], 'Eletricidade', 'un', true, 74, 'Sem material. Roço e tapamento podem ir à parte. Só trocar o mecanismo: ver troca de tomada.', 25),
  ('quadro_eletrico', 'Substituição de quadro elétrico', array['quadro', 'quadro elétrico', 'quadro de luz', 'quadro de disjuntores', 'caixa dos fusíveis', 'mudar o quadro', 'quadro de distribuição']::text[], 'Eletricidade', 'un', true, 75, 'Troca simples e quadro novo têm preços muito diferentes. Escreva o seu preço ou cobre à hora (2 a 4 h).', null),
  ('candeeiro', 'Instalação de candeeiro / luminária', array['candeeiro', 'pôr o candeeiro', 'lustre', 'luminária', 'plafon', 'aplique', 'spot']::text[], 'Eletricidade', 'un', false, 76, 'Com ponto de luz já existente. Lustres pesados custam mais.', null),
  ('certificacao_eletrica', 'Certificação / inspeção elétrica (T1/T2)', array['certificado elétrico', 'certificação', 'inspeção elétrica', 'vistoria', 'DGEG', 'laudo elétrico', 'vistoria elétrica']::text[], 'Eletricidade', 'un', false, 77, 'T3/T4 e comércio custam mais. Correções à instalação à parte.', null),
  ('substituicao_janela', 'Montagem / substituição de janela', array['janela', 'trocar a janela', 'pôr janela', 'caixilho', 'caixilharia', 'montar janela', 'vão', 'esquadria', 'trocar esquadria', 'instalar janela']::text[], 'Caixilharia e montagens', 'un', true, 78, 'Janela de tamanho corrente, fixada em vão preparado, sem material. Remover a antiga: cerca de +25 € por janela.', null),
  ('porta_interior', 'Montagem de porta interior (batente)', array['porta', 'pôr a porta', 'assentar a porta', 'aro', 'guarnição', 'montar porta', 'instalar porta', 'batente']::text[], 'Caixilharia e montagens', 'un', false, 79, 'Só 2 fontes muito diferentes (Leroy Merlin 53 € em lote de 5; Habitissimo 200 €). Escreva o seu preço.', null),
  ('cozinha_montagem', 'Montagem de cozinha (por metro linear)', array['montar a cozinha', 'montagem de cozinha', 'montar os móveis', 'cozinha IKEA', 'montador', 'montagem de móveis planejados', 'montar cozinha']::text[], 'Caixilharia e montagens', 'm', false, 80, 'Módulos baixos e altos. Bancada, eletrodomésticos e desmontar a antiga (~25 €/m) à parte.', null),
  ('bancada_colocacao', 'Colocação de bancada de cozinha (~3,5 m)', array['bancada', 'tampo', 'pedra da cozinha', 'colocar a bancada', 'bancada de granito', 'silestone', 'tampo de pedra']::text[], 'Caixilharia e montagens', 'un', false, 81, 'Só 2 fontes. Bancada de pedra; recortes de placa e lava à parte.', null),
  ('pintor_hora', 'Pintor à hora', array['hora de pintor', 'pintor à hora', 'por hora', 'hora do pintor']::text[], 'Mão de obra à hora e ao dia', 'hora', false, 82, 'Só preços de independentes; empresas cobram mais (ver pedreiro à hora). À hora não enquadra IVA a 6%.', null),
  ('pintor_dia', 'Pintor ao dia (jorna)', array['jorna de pintor', 'pintor ao dia', 'jornada', 'dia de pintor', 'à jorna', 'diária de pintor']::text[], 'Mão de obra à hora e ao dia', 'dia', false, 83, 'Trabalho ao dia não é empreitada: não enquadra o IVA a 6%.', null),
  ('mao_obra_pedreiro_hora', 'Pedreiro / trolha à hora', array['hora de pedreiro', 'pedreiro à hora', 'trolha à hora (Norte)', 'oficial', 'oficial de primeira', 'à hora', 'por hora', 'hora do pedreiro', 'hora de mestre de obras']::text[], 'Mão de obra à hora e ao dia', 'hora', true, 84, 'Mínimo: trabalhador por conta própria. Premium: empresa (seguros, fatura). À hora não enquadra IVA a 6%.', null),
  ('mao_obra_dia', 'Pedreiro / trolha ao dia (jorna)', array['jorna', 'à jorna', 'ao dia', 'dia de pedreiro', 'dia de trolha (Norte)', 'jornada', 'dia de trabalho', 'um dia de oficial', 'diária', 'diária de pedreiro']::text[], 'Mão de obra à hora e ao dia', 'dia', true, 85, 'Mínimo: trabalhador. Premium: empresa ou subempreiteiro. Ao dia não é empreitada: não enquadra IVA a 6%.', null),
  ('servente_hora', 'Servente / ajudante à hora', array['servente', 'ajudante', 'servente à hora', 'ajudante de pedreiro', 'auxiliar', 'ajudante de obra']::text[], 'Mão de obra à hora e ao dia', 'hora', false, 86, 'Mínimo: trabalho temporário. Premium: tabela de empresa.', null),
  ('serventia_dia', 'Servente / ajudante ao dia', array['serventia', 'servente ao dia', 'dia de servente', 'jorna de servente', 'ajudante ao dia', 'diária de servente', 'diária de ajudante']::text[], 'Mão de obra à hora e ao dia', 'dia', false, 87, 'Derivado de preço/hora × 8 h. Não há anúncio de servente à diária com preço.', null),
  ('ladrilhador_hora', 'Ladrilhador à hora', array['hora de ladrilhador', 'ladrilhador à hora', 'azulejador à hora', 'hora do azulejista']::text[], 'Mão de obra à hora e ao dia', 'hora', false, 88, 'Prefira o preço por m². Empresas cobram mais (ver pedreiro à hora).', null),
  ('canalizador_hora', 'Canalizador / picheleiro à hora', array['hora de canalizador', 'picheleiro à hora (Norte)', 'canalizador à hora', 'hora do encanador', 'encanador']::text[], 'Mão de obra à hora e ao dia', 'hora', false, 89, 'Mínimo: independente. Premium: empresa ou Lisboa. Urgências custam mais.', null),
  ('eletricista_hora', 'Eletricista à hora', array['hora de eletricista', 'eletricista à hora', 'hora do eletricista']::text[], 'Mão de obra à hora e ao dia', 'hora', false, 90, 'Mínimo: independente. Premium: empresa. Urgências e noite custam mais.', null),
  ('limpeza_final_obra', 'Limpeza final de obra', array['limpeza final', 'limpeza de obra', 'limpeza pós-obra', 'limpar a obra', 'faxina pós-obra']::text[], 'Geral', 'm²', false, 91, 'Limpeza está excluída do IVA a 6% (verba 2.27).', null),
  ('deslocacao', 'Deslocação / visita', array['deslocação', 'visita', 'taxa de deslocação', 'ida ao local', 'visita de diagnóstico', 'orçamento no local', 'visita técnica', 'taxa de visita']::text[], 'Geral', 'un', false, 92, 'Muitas vezes abatida ao orçamento se o trabalho avançar. Urgências e fins de semana custam mais.', null),
  ('remocao_entulho', 'Contentor de entulho (NÃO é mão de obra)', array['entulho', 'contentor', 'contentor de entulho', 'tirar o entulho', 'resíduos de obra', 'RCD', 'caçamba', 'caçamba de entulho', 'bota-fora']::text[], 'Outros custos (não é mão de obra)', 'vg', false, 93, 'NÃO é mão de obra: aluguer, transporte e deposição de 1 contentor (~6 m³). Linha de «outros custos».', null)
on conflict (chave) do update set
  nome = excluded.nome,
  sinonimos = excluded.sinonimos,
  categoria = excluded.categoria,
  unidade_padrao = excluded.unidade_padrao,
  lancamento = excluded.lancamento,
  ordem = excluded.ordem,
  nota = excluded.nota,
  preco_minimo_deslocacao = excluded.preco_minimo_deslocacao;

insert into public.precos_ref
  (servico_id, preco_min, preco_justo, preco_premium, confianca, mostrar_precos, n_fontes, fontes, data_referencia)
select s.id, v.pmin, v.pjus, v.pprem, v.conf, v.mostrar, v.nf, v.fontes, v.data::date
from (values
  ('pintura_interior_paredes', 5, 7, 8.5, 'alta', true, 10, 'https://pom-lda.pt/mao-de-obra-de-pintura-em-lisboa-precos-claros-diferencas-reais-e-como-calcular-o-seu-orcamento/ | https://www.habitissimo.pt/orcamentos/pintar-casa | https://www.zaask.pt/quanto-custa/pintura-de-interiores', '2026-11-30'),
  ('pintura_teto', 7, 8, 14.5, 'media', true, 5, 'https://pom-lda.pt/mao-de-obra-de-pintura-em-lisboa-precos-claros-diferencas-reais-e-como-calcular-o-seu-orcamento/ | https://prummo.app/pt/guias/quanto-custa-um-pintor | https://www.zaask.pt/quanto-custa/pintura-de-interiores', '2026-11-30'),
  ('pintura_fachada', 6, 7.5, 11, 'media', true, 4, 'https://www.obrasemcasalisboa.com/tabela-precos.html | https://pom-lda.pt/mao-de-obra-de-pintura-em-lisboa-precos-claros-diferencas-reais-e-como-calcular-o-seu-orcamento/ | https://www.habitissimo.pt/orcamentos/pintar-casa', '2026-11-30'),
  ('barramento_parede', 3, 5.5, 8, 'baixa', false, 3, 'https://fixhomeservicios.com/preco-pintura-m2/ | https://prummo.app/pt/guias/quanto-custa-um-pintor | https://pom-lda.pt/mao-de-obra-de-pintura-em-lisboa-precos-claros-diferencas-reais-e-como-calcular-o-seu-orcamento/', '2026-11-30'),
  ('pintura_porta', 40, 60, 115, 'media', true, 4, 'https://www.homify.pt/livros_de_ideias/9949531/casas-de-portugal-quanto-custa-pintar-um-t2-em-portugal | https://www.zaask.pt/quanto-custa/pintura-de-interiores | https://portaldoprofissional.pt/guias-precos/pintor', '2026-11-30'),
  ('pintura_janela', 40, 48, 72, 'baixa', false, 2, 'https://www.habitissimo.pt/orcamentos/pintar-janelas | https://portaldoprofissional.pt/guias-precos/pintor', '2026-11-30'),
  ('envernizamento_madeira', 9.5, 10, 12, 'baixa', false, 2, 'https://geradordeprecos.info/reabilitacao/Revestimentos/Pinturas_e_tratamentos_em_madeira/Vernizes/Verniz_sintetico_para_madeira.html | https://preco-m2.pt/envernizamento-pintura-madeira-preco/', '2026-11-30'),
  ('pintura_grades_ferro', null, null, null, 'sem fonte', false, 1, 'https://www.geradordeprecos.info/obra_nova/Revestimentos/Pinturas_em_metais/Tintas_especiais/RNS010_Esmalte_sobre_serralharia_de_aco__a.html', '2026-11-30'),
  ('tratamento_humidades', null, null, null, 'sem fonte', false, 1, 'https://www.habitissimo.pt/orcamentos/remocao-de-humidade-e-bolor', '2026-11-30'),
  ('reparacao_fissuras', null, null, null, 'sem fonte', false, 1, 'https://www.geradordeprecos.info/reabilitacao/Revestimentos/RY_Preparacao_e_reparacao_de_supe/Reparacao_de_paramentos/Reparacao_de_fissuras__com_massa.html', '2026-11-30'),
  ('estuque_projetado', 8, 10, 14.5, 'media', true, 3, 'https://www.habitissimo.pt/orcamentos/estucar-paredes-e-tetos | https://bluepeak.pt/blog/quanto-custa-contratar-um-estucador-para-paredes-e-tetos/ | https://geradordeprecos.info/reabilitacao/Revestimentos/Conglomerados_tradicionais/Aplicacao_de_gesso/Gesso_projectado.html', '2026-11-30'),
  ('estuque_tradicional', 15, 20, 27, 'baixa', false, 2, 'https://www.habitissimo.pt/orcamentos/estucar-paredes-e-tetos | https://geradordeprecos.info/obra_nova/Revestimentos/Conglomerados_tradicionais/Estuques/Estuque_sobre_paramento_interior.html', '2026-11-30'),
  ('gesso_cartonado_parede_simples', 9.5, 11, 15, 'media', true, 6, 'https://casaslsf.com/pladur-preco | https://quina.pt/preco-pladur-m2-instalado/ | https://www.homify.pt/livros_de_ideias/9930482/paredes-em-pladur-em-portugal-custos-instalacao-vantagens-e-tudo-o-que-precisa-de-saber', '2026-11-30'),
  ('gesso_cartonado_parede_isolamento_hidrofugo', null, null, null, 'sem fonte', false, 1, 'https://www.geradordeprecos.info/obra_nova/Fachadas__divisoes_e_proteccoes/Paredes_divisorias_de_placas/De_placas_de_gesso_laminado/FBY100_Parede_de_placas_de_gesso_laminado_.html', '2026-11-30'),
  ('gesso_cartonado_teto', 10, 12, 14, 'alta', true, 5, 'https://casaslsf.com/pladur-preco | http://www.geradordeprecos.info/obra_nova/Revestimentos/Tectos_falsos_em_interiores/RTC_Continuos__de_placas_de_gesso_/RTC016_Tecto_falso_continuo_de_placas_de_g.html | https://www.rivocalc.com/pt-pt/construcao/custo-tecto-falso', '2026-11-30'),
  ('sanca_gesso', 8.5, 15, 24, 'baixa', false, 2, 'https://bluepeak.pt/blog/quanto-custa-contratar-um-estucador-para-paredes-e-tetos/ | https://www.geradordeprecos.info/obra_nova/Revestimentos/Tectos_falsos_em_interiores/Pre-fabricados_de_escaiola/RTP040_Sanca_de_escaiola__para_decoracao_p.html', '2026-11-30'),
  ('reboco_interior', 9.5, 13.5, 15, 'media', true, 4, 'https://www.obrasemcasaporto.com/tabela-preccedilos.html | https://bluepeak.pt/blog/quanto-custa-contratar-um-estucador-para-paredes-e-tetos/ | https://www.geradordeprecos.info/obra_nova/Revestimentos/Conglomerados_tradicionais/Rebocos/Reboco_liso_sobre_paramento_interior.html', '2026-11-30'),
  ('reboco_exterior', 12, 13.5, 15, 'media', true, 3, 'https://forumdacasa.com/discussion/83737/levantamento-de-muros-ja-existentes/ | https://www.obrasemcasaporto.com/tabela-preccedilos.html | https://www.geradordeprecos.info/obra_nova/Revestimentos/Conglomerados_tradicionais/Rebocos/Reboco_liso_sobre_paramento_exterior.html', '2026-11-30'),
  ('chapisco', null, null, null, 'sem fonte', false, 0, null, '2026-11-30'),
  ('levantar_parede_tijolo_11', 14, 17.5, 22, 'media', true, 3, 'https://www.obrasemcasaporto.com/tabela-preccedilos.html | https://www.quantobra.pt/precos-construcao/alvenaria-e-gesso | https://prummo.app/pt/guias/quanto-custa-um-pedreiro', '2026-11-30'),
  ('levantar_parede_tijolo_15', 17, 21, 27, 'baixa', false, 0, 'https://www.quantobra.pt/precos-construcao/alvenaria-e-gesso', '2026-11-30'),
  ('parede_bloco', 20, 25, 32, 'baixa', false, 0, 'https://www.quantobra.pt/precos-construcao/alvenaria-e-gesso | http://www.geradordeprecos.info/obra_nova/Fundacoes/Nivelacao/Alvenaria_armada/Murete_de_blocos_de_betao.html', '2026-11-30'),
  ('abertura_rocos', 7.5, 10, 13, 'baixa', false, 2, 'https://www.geradordeprecos.info/reabilitacao/Remates_e_trabalhos_auxiliares/Trabalhos_auxiliares_de_pedreiro/Para_oficios/Abertura_de_rocos.html | https://www.obrasemcasaporto.com/tabela-preccedilos.html', '2026-11-30'),
  ('abertura_vao_parede', null, null, null, 'sem fonte', false, 1, 'https://www.obrasemcasaporto.com/tabela-preccedilos.html', '2026-11-30'),
  ('betonilha_regularizacao', null, null, null, 'sem fonte', false, 1, 'https://www.geradordeprecos.info/obra_nova/Coberturas/QU_Componentes_de_coberturas_incl/Formacao_de_pendentes/QUG100_Camada_de_argamassa_de_cimento__par.html', '2026-11-30'),
  ('massame_betao', null, null, null, 'sem fonte', false, 0, 'https://www.geradordeprecos.info/obra_nova/Acondicionamento_do_terreno/Nivelacao/Massames/Massame_em_betao.html | https://www.habitissimo.pt/orcamentos/fazer-pavimento-em-betao', '2026-11-30'),
  ('muro_vedacao', 14.5, 15, 15, 'baixa', false, 2, 'https://www.obrasemcasaporto.com/tabela-preccedilos.html | https://forumdacasa.com/discussion/83737/levantamento-de-muros-ja-existentes/', '2026-11-30'),
  ('picagem_reboco', 9.5, 12, 16.5, 'media', true, 3, 'https://www.quantobra.pt/precos-construcao/demolicoes | https://www.obrasemcasaporto.com/tabela-preccedilos.html | https://www.geradordeprecos.info/obra_nova/Demolicoes/Revestimentos/Revestimentos_continuos/Picagem_de_emboco_em_paramento_interior.html', '2026-11-30'),
  ('demolicao_parede_tijolo', 15.5, 20, 33, 'media', true, 5, 'https://www.quantobra.pt/precos-construcao/demolicoes | https://prummo.app/pt/guias/quanto-custa-um-pedreiro | https://www.obrasemcasaporto.com/tabela-preccedilos.html', '2026-11-30'),
  ('remocao_azulejo', 12, 13, 13, 'baixa', false, 2, 'https://www.obrasemcasaporto.com/tabela-preccedilos.html | https://www.habitissimo.pt/orcamentos/ladrilhadores', '2026-11-30'),
  ('remocao_pavimento_ceramico', 10, 14.5, 15.5, 'baixa', false, 2, 'http://www.geradordeprecos.info/reabilitacao/Demolicoes/Revestimentos/Pavimentos/Demolicao_de_pavimento_ceramico.html | https://www.homify.pt/livros_de_ideias/9933227/quanto-custa-mudar-o-chao-de-casa-em-portugal-guia-completo-com-materiais-mao-de-obra-e-dicas', '2026-11-30'),
  ('remocao_betonilha', null, null, null, 'sem fonte', false, 1, 'https://www.obrasemcasaporto.com/tabela-preccedilos.html', '2026-11-30'),
  ('ceramico_pavimento', 10, 14, 15.5, 'alta', true, 5, 'https://forumdacasa.com/discussion/59344/preco-mao-de-obra-ladrilhador/ | https://www.habitissimo.pt/orcamentos/colocacao-de-azulejos-e-ladrilhos | https://www.geradordeprecos.info/obra_nova/Revestimentos/Pavimentos/Ceramicos/RSG010_Pavimento_de_ladrilhos_ceramicos_co.html', '2026-11-30'),
  ('ceramico_grande_formato', 12.5, 16, 20, 'baixa', false, 2, 'https://forumdacasa.com/discussion/96364/2/assentar-azulejo-tamanhos-e-valores/ | https://www.obrasemcasaporto.com/tabela-preccedilos.html', '2026-11-30'),
  ('azulejo_parede', 10.5, 13, 14, 'alta', true, 5, 'https://www.habitissimo.pt/orcamentos/colocacao-de-azulejos-e-ladrilhos | https://www.geradordeprecos.info/obra_nova/Revestimentos/Descontinuos_ligeiros/Ceramicos/RAG011_Ladrilhamento_sobre_superficie_supo.html | https://www.obrasemcasaporto.com/tabela-preccedilos.html', '2026-11-30'),
  ('mosaico_hidraulico', null, null, null, 'sem fonte', false, 0, 'https://www.zaask.pt/quanto-custa/mosaico-hidraulico | https://www.habitissimo.pt/orcamentos/colocar-mosaico-no-chao', '2026-11-30'),
  ('rejuntamento', null, null, null, 'sem fonte', false, 0, 'https://forumdacasa.com/discussion/18232/assentamento-de-ceramica-mao-de-obra-por-m2/', '2026-11-30'),
  ('pavimento_flutuante', 7.5, 8, 10, 'alta', true, 7, 'https://www.olx.pt/d/anuncio/instalao-de-pavimento-flutuante-vinyl-spc-IDJpjix.html | https://www.habitissimo.pt/orcamentos/pavimento-flutuante | https://www.geradordeprecos.info/obra_nova/Revestimentos/Pavimentos/Laminados/Pavimento_laminado.html', '2026-11-30'),
  ('vinilico_colocacao', 7.5, 10, 15.5, 'baixa', false, 2, 'https://quina.pt/instalar-termoacumulador/ | https://www.habitissimo.pt/orcamentos/pavimento-de-vinil-e-linoleo', '2026-11-30'),
  ('rodape_mdf', 2.5, 3, 3.5, 'media', true, 3, 'https://www.geradordeprecos.info/obra_nova/Revestimentos/Pavimentos/De_madeira/Rodape_de_madeira.html | https://www.leroymerlin.pt/servicos/servicos-para-pavimentos-laminados-ou-vinilicos/instalacao-de-m2-de-pavimento-flutuante-vinilico.html | https://www.olx.pt/d/anuncio/instalao-de-pavimento-flutuante-vinyl-spc-IDJpjix.html', '2026-11-30'),
  ('rodape', 7.5, 10, 15, 'baixa', false, 5, 'https://www.idealista.pt/news/imobiliario/habitacao/2026/10/15/77572-obras-em-casa-rodapes-manter-os-antigos-ou-substituir | https://quina.pt/colocar-rodape/ | https://www.zaask.pt/quanto-custa/acabamentos-de-rodapes-de-madeira', '2026-11-30'),
  ('soalho_afagar_envernizar', 16, 17.5, 28, 'media', true, 7, 'https://cume.pt/categorias/pavimentos/ | https://pavimentoflutuante.pt/afagar-chao-preco-m2 | https://www.zaask.pt/quanto-custa/afagamento-envernizamento-de-chao', '2026-11-30'),
  ('microcimento', null, null, null, 'sem fonte', false, 1, 'https://www.geradordeprecos.info/obra_nova/Revestimentos/RB_Argamassas_industriais_para_re/Argamassas_de_microcimento/Revestimento_com_microcimento.html', '2026-11-30'),
  ('impermeabilizacao_terraco', 6, 8, 14.5, 'baixa', false, 3, 'https://www.habitissimo.pt/orcamentos/impermeabilizacoes | https://geradordeprecos.info/reabilitacao/Isolamentos_e_impermeabilizacoes/Impermeabilizacoes_liquidas/Coberturas__varandas_e_lavandarias/NLG070_Impermeabilizacao_liquida__para_rep.html | https://www.obrasemcasaporto.com/tabela-preccedilos.html', '2026-11-30'),
  ('impermeabilizacao_casa_banho', null, null, null, 'sem fonte', false, 1, 'https://prummo.app/pt/guias/quanto-custa-impermeabilizacao', '2026-11-30'),
  ('telhado_substituicao_telhas', 27, 30, 44, 'media', true, 3, 'https://prummo.app/pt/guias/quanto-custa-telhado | https://www.grupobdp.pt/reparacao-de-telhados-precos-guia-completo-de-custos-e-orcamentos-para-2026/ | https://casaslsf.com/blog/preco-da-mao-de-obra-na-construcao-civil-em-portugal-guia-completo', '2026-11-30'),
  ('reparacao_telhado', 120, 150, 380, 'media', true, 4, 'https://www.habitissimo.pt/orcamentos/reparar-telhado | https://www.grupobdp.pt/reparacao-de-telhados-precos-guia-completo-de-custos-e-orcamentos-para-2026/ | https://prummo.app/pt/guias/quanto-custa-telhado', '2026-11-30'),
  ('telhado_revisao_geral', 18, 22, 27, 'baixa', false, 3, 'https://www.grupobdp.pt/reparacao-de-telhados-precos-guia-completo-de-custos-e-orcamentos-para-2026/ | https://quina.pt/reparacao-de-telhados/ | https://www.habitissimo.pt/orcamentos/reparar-telhado', '2026-11-30'),
  ('telhado_limpeza', 4, 7.5, 10, 'media', true, 5, 'https://www.zaask.pt/quanto-custa/limpeza-de-telhado | https://www.grupobdp.pt/reparacao-de-telhados-precos-guia-completo-de-custos-e-orcamentos-para-2026/ | https://pom-lda.pt/limpeza-dos-telhados/', '2026-11-30'),
  ('caleira_instalacao', null, null, null, 'sem fonte', false, 1, 'https://www.habitissimo.pt/orcamentos/instalacao-de-caleiras', '2026-11-30'),
  ('caleira_limpeza', 5.5, 6.5, 7, 'baixa', false, 2, 'https://www.geradordeprecos.info/reabilitacao/Coberturas/Inclinadas/Preparacao_do_suporte/QTK010_Limpeza_de_caleira_em_cobertura_inc.html | https://fixhomeservicios.com/preco-caleiras-aluminio/', '2026-11-30'),
  ('etics_capoto', 21, 28, 35, 'media', true, 3, 'https://forumdacasa.com/discussion/82279/capoto/ | https://liztherm.pt/preco-capoto-m2-em-2026-com-acesso-a-calculadora/ | https://www.geradordeprecos.info/reabilitacao/Reabilitacao_energetica/ZF_Paramentos_verticais__adicao_d/ZFF_Sistemas_ETICS_de_isolamento_e/ZFF002_Sistema_ETICS_de_isolamento_termico.html', '2026-11-30'),
  ('isolamento_cobertura', 7.5, 15, 21, 'baixa', false, 2, 'https://fixlore.com/pt/isolamento/como-aplicar-isolamento-termico-sotao | https://www.geradordeprecos.info/reabilitacao/Isolamentos_e_impermeabilizacoes/Isolamentos_termicos/Coberturas/NAQ030_Isolamento_de_coberturas_inclinadas.html', '2026-11-30'),
  ('ponto_agua', 96, 98, 100, 'baixa', false, 2, 'https://www.zaask.pt/quanto-custa/remodelar-casa-banho | https://www.geradordeprecos.info/obra_nova/Instalacoes/Abastecimento_de_agua/Instalacao_interior/Instalacao_interior_para_casa_de_banho.html', '2026-11-30'),
  ('reparacao_fuga', 38, 41, 86, 'baixa', false, 2, 'https://www.marketservice.pt/blog/reparacao-de-sanita-coimbra | https://aga-home.org/canalizador-24-horas/', '2026-11-30'),
  ('desentupimento', 50, 90, 125, 'media', true, 8, 'https://blog.fixo.pt/quanto-custa-canalizador-portugal-tabela-precos | https://prummo.app/pt/guias/quanto-custa-um-canalizador | https://chamaovizinho.pt/quanto-custa/canalizacao', '2026-11-30'),
  ('desentupimento_sanita', 56, 80, 150, 'media', true, 4, 'https://blog.fixo.pt/quanto-custa-canalizador-portugal-tabela-precos | https://www.picheleiro-braga.pt/blog/canalizador-braga-precos-2026 | https://www.boasreparacoes.pt/quanto-custa-desentupimento-lisboa', '2026-11-30'),
  ('desentupimento_coluna', 150, 250, 370, 'baixa', false, 2, 'https://blog.fixo.pt/quanto-custa-canalizador-portugal-tabela-precos | https://www.picheleiro-braga.pt/blog/canalizador-braga-precos-2026', '2026-11-30'),
  ('troca_sanita_simples', 38, 45, 49, 'alta', true, 6, 'https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria | http://www.geradordeprecos.info/reabilitacao/Equipamentos_fixos_e_sinalizacao/Aparelhos_sanitarios/Sanitas/SAI010_Sanita_com_tanque_baixo__de_porcela.html | https://www.leroymerlin.pt/servicos/servicos-para-lavatorios-sanitas-e-bides/instalacao-de-pack-de-sanita-e-autoclismo.html', '2026-11-30'),
  ('substituicao_sanita_com_remocao', 80, 85, 140, 'media', true, 5, 'https://coimbraservicos.pt/blog/canalizador/quanto-custa-canalizador-coimbra/ | https://www.idealista.pt/news/decoracao/conselhos/2026/04/16/73803-obras-em-casa-trocar-as-loicas-sanitarias-por-menos-de-1-000-euros | https://www.worten.pt/servicos-worten-resolve/servicos-para-casa/canalizacao/instalacao-de-canalizacao', '2026-11-30'),
  ('sanita_suspensa', null, null, null, 'sem fonte', false, 1, 'http://www.geradordeprecos.info/obra_nova/Equipamentos_fixos_e_sinalizacao/Aparelhos_sanitarios/Sanitas/Sanita_suspensa__de_porcelana_sanitaria.html', '2026-11-30'),
  ('instalacao_lavatorio', 42, 60, 93, 'media', true, 6, 'https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria | https://prontosolucoes.pt/quanto-custa-um-canalizador-no-porto/ | https://www.idealista.pt/news/decoracao/conselhos/2026/04/16/73803-obras-em-casa-trocar-as-loicas-sanitarias-por-menos-de-1-000-euros', '2026-11-30'),
  ('instalacao_bide', 27, 31, 42, 'media', true, 3, 'https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria | http://www.geradordeprecos.info/obra_nova/Equipamentos_fixos_e_sinalizacao/Aparelhos_sanitarios/Bides/Bide__ROCA_.html | https://www.olx.pt/d/anuncio/servios-de-canalizaes-IDHyyMN.html', '2026-11-30'),
  ('base_duche', 74, 81, 125, 'media', true, 4, 'https://www.habitissimo.pt/orcamentos/instalacao-de-louca-sanitaria | https://www.zaask.pt/quanto-custa/montar-uma-casa-de-banho-ikea | https://www.olx.pt/d/anuncio/servios-de-canalizaes-IDHyyMN.html', '2026-11-30'),
  ('troca_banheira_por_duche', 315, 340, 555, 'baixa', false, 2, 'https://www.idealista.pt/news/imobiliario/habitacao/2025/04/10/68556-remodelar-a-casa-de-banho-transformar-a-banheira-em-base-de-duche | https://www.leroymerlin.pt/servicos/servicos-para-duches/', '2026-11-30'),
  ('instalacao_banheira', 38, 44, 50, 'baixa', false, 2, 'https://geradordeprecos.info/reabilitacao/Equipamentos_fixos_e_sinalizacao/Aparelhos_sanitarios/Banheiras/Banheira_acrilica.html | https://www.habitissimo.pt/orcamentos/instalacao-de-banheira-ou-duche', '2026-11-30'),
  ('movel_casa_banho', 36, 49, 62, 'media', true, 3, 'https://www.leroymerlin.pt/servicos/servicos-para-moveis-de-casa-de-banho/instalacao-de-movel-de-casa-de-banho-lavatorio-e-torneira.html | https://www.zaask.pt/quanto-custa/montar-uma-casa-de-banho-ikea | http://www.geradordeprecos.info/obra_nova/Equipamentos_fixos_e_sinalizacao/Casas_de_banho/Moveis/Movel_base_para_lavatorio.html', '2026-11-30'),
  ('torneira_misturadora', 26, 40, 68, 'media', true, 7, 'https://www.picheleiro-braga.pt/blog/canalizador-braga-precos-2026 | https://prontosolucoes.pt/quanto-custa-um-canalizador-no-porto/ | https://geradordeprecos.info/obra_nova/Equipamentos_fixos_e_sinalizacao/Torneiras/Para_banheiras/Torneira_monocomando_para_banheira.html', '2026-11-30'),
  ('esquentador_instalacao', 80, 150, 175, 'media', true, 8, 'https://bricovitor.pt/2025/05/06/quanto-custa-instalar-um-esquentador-ou-uma-caldeira/ | https://www.picheleiro-braga.pt/blog/canalizador-braga-precos-2026 | https://www.cantinhodoemprego.pt/canalizador-quanto-ganha-pedir-orcamento-lisboa-porto/', '2026-11-30'),
  ('termoacumulador_instalacao', 63, 100, 125, 'media', true, 6, 'https://bricovitor.pt/2025/05/06/quanto-custa-instalar-um-esquentador-ou-uma-caldeira/ | https://www.habitissimo.pt/orcamentos/instalacao-de-termocumulador | https://pichelariaantas.pt/blog_termoacumulador_manutencao', '2026-11-30'),
  ('cilindro_instalacao', 140, 175, 240, 'media', true, 3, 'https://prontosolucoes.pt/quanto-custa-um-canalizador-no-porto/ | https://venser.pt/product/cilindro-150-litros-em-cobre | https://www.lojadogas.pt/condicoesinstalacao.pdf', '2026-11-30'),
  ('ponto_luz', 24, 35, 43, 'media', true, 4, 'https://fixhomeservicios.com/quanto-custa-eletricista/ | https://eletricistalisboa24h.pt/precos-eletricista/ | https://www.habitissimo.pt/orcamentos/instalar-tomada-eletrica', '2026-11-30'),
  ('troca_mecanismo_tomada', 6, 10, 11, 'media', true, 4, 'https://geradordeprecos.info/obra_nova/Instalacoes/Electricas/Mecanismos/Base_de_tomada_de_corrente_encastrada_0_0_2_0_1_0_0_0_0_0_2_0_0.html | https://www.habitissimo.pt/orcamentos/instalar-tomada-eletrica | https://atualservices.pt/mao-de-obra-eletricista-preco/', '2026-11-30'),
  ('tomada_ponto_novo', 35, 40, 59, 'media', true, 7, 'https://donizo.com/pt/blog/quanto-devo-pagar-servicos-eletricista | https://fixhomeservicios.com/quanto-custa-eletricista/ | https://eletricistalisboa24h.pt/precos-eletricista/', '2026-11-30'),
  ('quadro_eletrico', 68, 200, 255, 'baixa', false, 3, 'https://www.habitissimo.pt/orcamentos/eletricistas | https://eletricista-norte-reparos.pt/blog/quanto-custa-mudar-quadro-eletrico | https://www.zaask.pt/quanto-custa/electricistas', '2026-11-30'),
  ('candeeiro', 22, 40, 44, 'media', true, 4, 'https://www.zaask.pt/quanto-custa/electricistas | https://www.habitissimo.pt/orcamentos/eletricistas | https://donizo.com/pt/blog/quanto-devo-pagar-servicos-eletricista', '2026-11-30'),
  ('certificacao_eletrica', 98, 150, 225, 'media', true, 4, 'https://eletricista-norte-reparos.pt/blog/quando-obrigatorio-chamar-eletricista-certificado | https://eletricistalisboa24h.pt/precos-eletricista/ | https://prontosolucoes.pt/quanto-custa-um-eletricista-no-porto/', '2026-11-30'),
  ('substituicao_janela', 65, 85, 100, 'alta', true, 4, 'https://www.habitissimo.pt/orcamentos/janela-de-abrir | https://www.idealista.pt/news/imobiliario/habitacao/2025/01/02/67023-remodelar-a-casa-como-trocar-portas-e-janelas-com-7-500-euros | https://www.geradordeprecos.info/obra_nova/Vaos/Caixilharias/De_aluminio/Caixilharia_exterior_de_aluminio.html', '2026-11-30'),
  ('porta_interior', 53, 125, 200, 'baixa', false, 2, 'https://www.habitissimo.pt/orcamentos/instalacao-de-porta | https://www.leroymerlin.pt/servicos/servicos-para-portas-interiores/', '2026-11-30'),
  ('cozinha_montagem', 51, 65, 69, 'media', true, 3, 'https://www.zaask.pt/quanto-custa/montar-cozinhas-ikea | https://www.clasf.pt/q/montagem-cozinhas/ | http://www.geradordeprecos.info/obra_nova/Equipamentos_fixos_e_sinalizacao/Cozinhas_galerias/Moveis/Mobiliario_completo_de_cozinha.html', '2026-11-30'),
  ('bancada_colocacao', 215, 245, 275, 'baixa', false, 2, 'https://www.geradordeprecos.info/obra_nova/Equipamentos_fixos_e_sinalizacao/Bancadas/De_pedra_natural/Bancada_de_pedra_natural.html | https://www.habitissimo.pt/orcamentos/instalacao-de-bancada-de-cozinha', '2026-11-30'),
  ('pintor_hora', 11, 15, 15, 'baixa', false, 2, 'https://www.habitissimo.pt/orcamentos/pintura-de-portas | https://www.fixando.pt/en/pintura-de-interiores/preco', '2026-11-30'),
  ('pintor_dia', 84, 90, 115, 'baixa', false, 2, 'https://bluepeak.pt/blog/quanto-custa-contratar-um-pintor-para-pintura-de-casa/ | https://www.fixando.pt/en/pintura-de-interiores/preco', '2026-11-30'),
  ('mao_obra_pedreiro_hora', 12, 15, 24, 'media', true, 9, 'https://www.fixando.pt/empreiteiros-pedreiros/preco | https://www.habitissimo.pt/orcamentos/pedreiros | https://2-work.pt/wp-content/uploads/2026/01/Precario-2Work.pdf', '2026-11-30'),
  ('mao_obra_dia', 105, 140, 210, 'media', true, 6, 'https://portaldoprofissional.pt/guias-precos/pedreiro | https://prummo.app/pt/guias/quanto-custa-um-pedreiro | https://2-work.pt/wp-content/uploads/2026/01/Precario-2Work.pdf', '2026-11-30'),
  ('servente_hora', 13.5, 17.5, 20, 'media', true, 3, 'https://www.obrasemcasaporto.com/tabela-preccedilos.html | https://2-work.pt/wp-content/uploads/2026/01/Precario-2Work.pdf | https://portalconstrua.pt/wp-content/uploads/2025/06/Atualizacao-Encargos-sobre-mao-de-obra-Documento-AICCOPN.pdf', '2026-11-30'),
  ('serventia_dia', 100, 120, 145, 'media', true, 3, 'https://2-work.pt/wp-content/uploads/2026/01/Precario-2Work.pdf | https://portalconstrua.pt/wp-content/uploads/2025/06/Atualizacao-Encargos-sobre-mao-de-obra-Documento-AICCOPN.pdf | https://www.obrasemcasaporto.com/tabela-preccedilos.html', '2026-11-30'),
  ('ladrilhador_hora', 9.5, 13.5, 15.5, 'baixa', false, 2, 'https://www.fixando.pt/ladrilhos-e-azulejos/preco | https://www.habitissimo.pt/orcamentos/instalar-pavimento-ceramica', '2026-11-30'),
  ('canalizador_hora', 19, 23, 51, 'media', true, 6, 'https://www.fixando.pt/canalizador/preco/Lisboa | https://forumdacasa.com/discussion/100051/ajuda-a-fazer-o-meu-primeiro-orcamento-na-canalizacao/ | https://prummo.app/pt/guias/quanto-custa-um-canalizador', '2026-11-30'),
  ('eletricista_hora', 22, 30, 46, 'media', true, 8, 'https://www.fixando.pt/eletricistas/preco/Lisboa/Lisboa | https://prummo.app/pt/guias/quanto-custa-um-eletricista | https://chamaovizinho.pt/quanto-custa/eletricidade', '2026-11-30'),
  ('limpeza_final_obra', 3, 4.5, 6.5, 'media', true, 7, 'https://lipclean.pt/blog/quanto-custa-limpeza-pos-obra/ | https://fixhomeservicios.com/limpeza-pos-obra-precos/ | https://prummo.app/pt/guias/quanto-custa-limpeza', '2026-11-30'),
  ('deslocacao', 25, 40, 50, 'media', true, 9, 'https://prummo.app/pt/guias/quanto-custa-um-canalizador | https://chamaovizinho.pt/quanto-custa/canalizacao | https://www.obrasemcasaporto.com/tabela-preccedilos.html', '2026-11-30'),
  ('remocao_entulho', 170, 190, 220, 'media', true, 3, 'https://www.recolhaentulho.pt/aluguer-contentores-entulho | https://dividireseparar.pt/service/aluguer-contentores-obras/ | https://www.habitissimo.pt/orcamentos/demolicao-de-parede', '2026-11-30')
) as v(chave, pmin, pjus, pprem, conf, mostrar, nf, fontes, data)
join public.servicos_ref s on s.chave = v.chave
on conflict (servico_id, regiao) do update set
  preco_min = excluded.preco_min,
  preco_justo = excluded.preco_justo,
  preco_premium = excluded.preco_premium,
  confianca = excluded.confianca,
  mostrar_precos = excluded.mostrar_precos,
  n_fontes = excluded.n_fontes,
  fontes = excluded.fontes,
  data_referencia = excluded.data_referencia;
