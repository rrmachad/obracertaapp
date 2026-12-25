-- Obra Certa · Diário · consulta ANTES do P4. SÓ LEITURA: não muda nada. Colar inteira no SQL Editor e correr uma vez.
-- Devolve só números e somas de verificação, sem dados de clientes. Mandar o resultado ao Dev.

-- 1) Contas de Orçamentos (escopo 'orcamentos') que já têm linhas em obras ou diario_log.
--    Com o aplicar_diario_u4_u8.sql, as que não compraram o Diário deixariam de as ver. Esperado: 0. Se não for 0, parar.
-- 2) As duas funções das fotos em produção: o md5 do corpo tem de ser um destes (LF ou CRLF):
--    pode_mexer_na_pasta  318f7d2a6aa39a36f3204e02bbb0ab60 (1094) ou 6c95d341539b6f0d135717730f2611a7 (1135)
--    pode_ver_pasta       47130136589666a18e1a9e709178918a (563)  ou aaba5db355c00ac09f6c564682f52ad8 (586)
with orc as (
  select id from auth.users where coalesce(raw_app_meta_data ->> 'escopo', '') = 'orcamentos'
)
select 'contas_orcamentos_com_obras_ou_diario' as verificacao,
       (select count(distinct u) from (
          select o.user_id as u from public.obras o join orc on orc.id = o.user_id
          union
          select o.user_id from public.diario_log d join public.obras o on o.id = d.obra_id join orc on orc.id = o.user_id
        ) x)::text as valor
union all
select 'funcao_' || p.proname, md5(p.prosrc) || ' (' || length(p.prosrc) || ')'
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('pode_mexer_na_pasta', 'pode_ver_pasta');
