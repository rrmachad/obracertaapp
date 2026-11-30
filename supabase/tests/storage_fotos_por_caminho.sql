-- =====================================================================
-- Teste das regras de fotos por caminho (20261201000000_storage_fotos_por_caminho.sql)
--
-- RODE SÓ NUM BANCO DE TESTE (cópia/scratch) onde a migration já foi aplicada.
-- Nunca em produção. Tudo roda dentro de uma transação que termina em ROLLBACK.
--
-- Como usar:
--   1. Troque os placeholders abaixo por UUIDs novos (gen_random_uuid()):
--        <UUID_A>      dono (usuário A)
--        <UUID_B>      outro usuário, sem relação com A
--        <UUID_C>      convidado de A (será gravado em obra_access)
--        <UUID_OBRA_A> obra do usuário A
--      (use "localizar e substituir" no arquivo todo)
--   2. Rode:  psql "$URL_DO_BANCO_DE_TESTE" -v ON_ERROR_STOP=1 -f storage_fotos_por_caminho.sql
--   3. Cada checagem imprime NOTICE "OK ..." ou dá erro "FALHOU ...".
--
-- O script cria usuários mínimos em auth.users e a obra; tudo é desfeito no ROLLBACK.
-- Se a tabela auth.users do seu banco exigir mais colunas, ajuste o INSERT de preparo.
-- =====================================================================
BEGIN;

-- ---------- preparo (como superusuário) ----------
INSERT INTO auth.users (id, email, aud, role)
VALUES ('<UUID_A>', 'a@teste.local', 'authenticated', 'authenticated'),
       ('<UUID_B>', 'b@teste.local', 'authenticated', 'authenticated'),
       ('<UUID_C>', 'c@teste.local', 'authenticated', 'authenticated');

-- Se o seu schema exigir outras colunas em obras, acrescente aqui.
INSERT INTO public.obras (id, user_id, nome, endereco)
VALUES ('<UUID_OBRA_A>', '<UUID_A>', 'Obra de teste A', 'Rua de teste');

-- C é convidado de A, com acesso direto à obra de A (role comum)
INSERT INTO public.obra_access (obra_id, user_id, role, granted_by)
VALUES ('<UUID_OBRA_A>', '<UUID_C>', 'user', '<UUID_A>');

-- Objetos de A criados direto (para testar update/delete/select por outros)
INSERT INTO storage.objects (bucket_id, name, owner)
VALUES ('diario-fotos', '<UUID_OBRA_A>/existente.jpg', '<UUID_A>'),
       ('obras-fotos',  '<UUID_A>/existente.jpg',      '<UUID_A>');

-- Funções auxiliares (criadas em public só durante a transação, somem no ROLLBACK): tenta um comando como o usuário e diz se passou
CREATE OR REPLACE FUNCTION public.zz_deve_passar(p_desc text, p_sql text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  EXECUTE p_sql;
  RAISE NOTICE 'OK    %', p_desc;
EXCEPTION WHEN OTHERS THEN
  RAISE EXCEPTION 'FALHOU (devia passar): % -> %', p_desc, SQLERRM;
END $$;

CREATE OR REPLACE FUNCTION public.zz_deve_barrar(p_desc text, p_sql text) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE v_linhas bigint;
BEGIN
  EXECUTE p_sql;
  GET DIAGNOSTICS v_linhas = ROW_COUNT;
  -- UPDATE/DELETE barrados por RLS não dão erro: afetam 0 linhas
  IF v_linhas > 0 THEN
    RAISE EXCEPTION 'FALHOU (devia barrar): % (% linha(s) afetada(s))', p_desc, v_linhas;
  END IF;
  RAISE NOTICE 'OK    % (0 linhas)', p_desc;
EXCEPTION WHEN insufficient_privilege OR check_violation THEN
  RAISE NOTICE 'OK    % (barrado: %)', p_desc, SQLERRM;
END $$;

GRANT EXECUTE ON FUNCTION public.zz_deve_passar(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.zz_deve_barrar(text, text) TO authenticated;

-- ---------- A: dono ----------
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"<UUID_A>","role":"authenticated"}';

SELECT public.zz_deve_passar('A insere foto na pasta da obra dele (diario-fotos)',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('diario-fotos', '<UUID_OBRA_A>/a1.jpg', '<UUID_A>')$q$);
SELECT public.zz_deve_passar('A troca foto da obra dele (diario-fotos)',
  $q$UPDATE storage.objects SET metadata = '{"x":1}' WHERE bucket_id = 'diario-fotos' AND name = '<UUID_OBRA_A>/a1.jpg'$q$);
SELECT public.zz_deve_passar('A apaga foto da obra dele (diario-fotos)',
  $q$DELETE FROM storage.objects WHERE bucket_id = 'diario-fotos' AND name = '<UUID_OBRA_A>/a1.jpg'$q$);

SELECT public.zz_deve_passar('A insere na pasta do usuário dele (obras-fotos)',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('obras-fotos', '<UUID_A>/logo.png', '<UUID_A>')$q$);
SELECT public.zz_deve_passar('A troca na pasta do usuário dele (obras-fotos)',
  $q$UPDATE storage.objects SET metadata = '{"x":1}' WHERE bucket_id = 'obras-fotos' AND name = '<UUID_A>/logo.png'$q$);
SELECT public.zz_deve_passar('A apaga na pasta do usuário dele (obras-fotos)',
  $q$DELETE FROM storage.objects WHERE bucket_id = 'obras-fotos' AND name = '<UUID_A>/logo.png'$q$);

-- caminhos estranhos não derrubam a função (nada de erro de cast)
SELECT public.zz_deve_barrar('A: pasta que não é UUID',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('diario-fotos', 'lixo/x.jpg', '<UUID_A>')$q$);

-- ---------- B: sem relação com A ----------
RESET ROLE;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"<UUID_B>","role":"authenticated"}';

SELECT public.zz_deve_barrar('B insere na pasta da obra de A (diario-fotos)',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('diario-fotos', '<UUID_OBRA_A>/b1.jpg', '<UUID_B>')$q$);
SELECT public.zz_deve_barrar('B troca foto de A (diario-fotos)',
  $q$UPDATE storage.objects SET metadata = '{"x":1}' WHERE bucket_id = 'diario-fotos' AND name = '<UUID_OBRA_A>/existente.jpg'$q$);
SELECT public.zz_deve_barrar('B apaga foto de A (diario-fotos)',
  $q$DELETE FROM storage.objects WHERE bucket_id = 'diario-fotos' AND name = '<UUID_OBRA_A>/existente.jpg'$q$);
SELECT public.zz_deve_barrar('B insere na pasta do usuário A (obras-fotos)',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('obras-fotos', '<UUID_A>/b1.png', '<UUID_B>')$q$);
SELECT public.zz_deve_barrar('B troca arquivo de A (obras-fotos)',
  $q$UPDATE storage.objects SET metadata = '{"x":1}' WHERE bucket_id = 'obras-fotos' AND name = '<UUID_A>/existente.jpg'$q$);
SELECT public.zz_deve_barrar('B apaga arquivo de A (obras-fotos)',
  $q$DELETE FROM storage.objects WHERE bucket_id = 'obras-fotos' AND name = '<UUID_A>/existente.jpg'$q$);

-- listagem: B não enxerga nada da pasta de A
DO $$
DECLARE n bigint;
BEGIN
  SELECT count(*) INTO n FROM storage.objects
   WHERE (bucket_id = 'diario-fotos' AND name LIKE '<UUID_OBRA_A>/%')
      OR (bucket_id = 'obras-fotos'  AND name LIKE '<UUID_A>/%');
  IF n <> 0 THEN RAISE EXCEPTION 'FALHOU: B listou % arquivo(s) de A', n; END IF;
  RAISE NOTICE 'OK    B lista 0 arquivos das pastas de A';
END $$;

-- B pode usar a própria pasta
SELECT public.zz_deve_passar('B insere na própria pasta (obras-fotos)',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('obras-fotos', '<UUID_B>/logo.png', '<UUID_B>')$q$);

-- cláusula transitória: raiz de obras-fotos só aceita INSERT
SELECT public.zz_deve_passar('B insere na RAIZ de obras-fotos (transitório)',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('obras-fotos', 'raiz-antiga.jpg', '<UUID_B>')$q$);
SELECT public.zz_deve_barrar('B apaga arquivo da RAIZ de obras-fotos',
  $q$DELETE FROM storage.objects WHERE bucket_id = 'obras-fotos' AND name = 'raiz-antiga.jpg'$q$);
SELECT public.zz_deve_barrar('B insere na RAIZ de diario-fotos',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('diario-fotos', 'raiz.jpg', '<UUID_B>')$q$);

-- ---------- C: convidado de A ----------
RESET ROLE;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"<UUID_C>","role":"authenticated"}';

SELECT public.zz_deve_passar('C (convidado) sobe foto do diário na pasta da obra de A',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('diario-fotos', '<UUID_OBRA_A>/c1.jpg', '<UUID_C>')$q$);
SELECT public.zz_deve_passar('C enxerga a pasta da obra de A (diario-fotos)',
  $q$SELECT 1 / (SELECT count(*) FROM storage.objects WHERE bucket_id = 'diario-fotos' AND name LIKE '<UUID_OBRA_A>/%')$q$);
-- C tem role comum, não admin: não escreve na pasta do usuário A em obras-fotos
SELECT public.zz_deve_barrar('C (não admin) insere na pasta do usuário A (obras-fotos)',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('obras-fotos', '<UUID_A>/c1.png', '<UUID_C>')$q$);
-- mas pode LISTAR (foi convidado pelo dono)
SELECT public.zz_deve_passar('C (convidado do dono) enxerga a pasta do usuário A (obras-fotos)',
  $q$SELECT 1 / (SELECT count(*) FROM storage.objects WHERE bucket_id = 'obras-fotos' AND name LIKE '<UUID_A>/%')$q$);

-- ---------- C promovido a admin da obra de A ----------
RESET ROLE;
UPDATE public.obra_access SET role = 'admin' WHERE obra_id = '<UUID_OBRA_A>' AND user_id = '<UUID_C>';
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"<UUID_C>","role":"authenticated"}';

SELECT public.zz_deve_passar('C admin sobe capa na pasta do usuário A (obras-fotos)',
  $q$INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('obras-fotos', '<UUID_A>/<UUID_OBRA_A>_capa.jpg', '<UUID_C>')$q$);

RESET ROLE;
\echo 'Todas as checagens terminaram sem FALHOU. Desfazendo tudo (ROLLBACK).'
ROLLBACK;
