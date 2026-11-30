-- =====================================================================
-- Fotos (buckets diario-fotos e obras-fotos): regras por caminho
--
-- ⚠️  NÃO APLICADA. Revise e rode primeiro num banco de teste
--     (supabase/tests/storage_fotos_por_caminho.sql).
--
-- Problema: as 8 policies criadas em 20260128195411 só checam bucket_id.
-- Qualquer usuário logado pode gravar, trocar ou apagar arquivo de qualquer
-- pessoa e listar tudo.
--
-- Regra nova: a PRIMEIRA PASTA do caminho diz de quem é o arquivo.
--   diario-fotos : <obra_id>/arquivo.jpg
--       -> quem tem acesso à obra (has_obra_access: dono, convidado direto
--          ou convidado do dono) pode gravar/ler/trocar/apagar.
--   obras-fotos  : <user_id>/arquivo
--       -> o próprio usuário (logo da empresa e capas);
--       -> admin de obra do dono (obra_access.role = 'admin'), que sobe a capa
--          em EditarObraDialog dentro da pasta do dono;
--       -> para LER (listar), também quem foi convidado pelo dono.
--   Pasta que não é UUID, ou arquivo na raiz: sem acesso (exceto a cláusula
--   transitória abaixo).
--
-- Os buckets continuam PÚBLICOS: as URLs absolutas gravadas nas tabelas, o
-- get_portal_data (portal do cliente) e o carregador de imagens do PDF usam
-- a URL pública, que não passa por estas policies. As policies de SELECT só
-- valem para a API autenticada (listar, baixar por caminho).
--
-- Também define limite de 5 MB e tipos jpeg/png/webp nos dois buckets.
-- Riscos: veja os avisos no fim do arquivo.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Funções auxiliares
-- ---------------------------------------------------------------------

-- Pode ESCREVER (inserir, trocar, apagar) neste caminho?
CREATE OR REPLACE FUNCTION public.pode_mexer_na_pasta(p_bucket text, p_name text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid   uuid := auth.uid();
  v_pasta text;
  v_id    uuid;
BEGIN
  IF v_uid IS NULL OR p_name IS NULL OR position('/' IN p_name) = 0 THEN
    RETURN false;  -- sem login, ou arquivo na raiz (sem pasta)
  END IF;

  v_pasta := split_part(p_name, '/', 1);

  -- confere o formato ANTES de converter, para nunca dar erro de cast
  IF v_pasta !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    RETURN false;
  END IF;
  v_id := v_pasta::uuid;

  -- pasta do próprio usuário (logo, capas)
  IF v_id = v_uid THEN
    RETURN true;
  END IF;

  IF p_bucket = 'diario-fotos' THEN
    -- pasta = id da obra
    RETURN public.has_obra_access(v_uid, v_id);
  ELSIF p_bucket = 'obras-fotos' THEN
    -- pasta = id do dono; admin de alguma obra dele pode escrever
    -- (mesma noção de is_obra_admin para quem não é o dono)
    RETURN EXISTS (
      SELECT 1
      FROM public.obra_access oa
      JOIN public.obras o ON o.id = oa.obra_id
      WHERE oa.user_id = v_uid
        AND oa.role = 'admin'
        AND o.user_id = v_id
    );
  END IF;

  RETURN false;
END;
$$;

-- Pode LER/LISTAR este caminho? Igual à escrita, mais (obras-fotos) quem foi
-- convidado pelo dono da pasta (mesma lógica de "convidado do dono" do has_obra_access).
CREATE OR REPLACE FUNCTION public.pode_ver_pasta(p_bucket text, p_name text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid   uuid := auth.uid();
  v_pasta text;
BEGIN
  IF public.pode_mexer_na_pasta(p_bucket, p_name) THEN
    RETURN true;
  END IF;

  IF v_uid IS NULL OR p_bucket <> 'obras-fotos' OR p_name IS NULL OR position('/' IN p_name) = 0 THEN
    RETURN false;
  END IF;

  v_pasta := split_part(p_name, '/', 1);
  IF v_pasta !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.obra_access oa
    WHERE oa.user_id = v_uid AND oa.granted_by = v_pasta::uuid
  );
END;
$$;

REVOKE ALL ON FUNCTION public.pode_mexer_na_pasta(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.pode_ver_pasta(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pode_mexer_na_pasta(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pode_ver_pasta(text, text) TO authenticated;

-- ---------------------------------------------------------------------
-- 2. Remove as 8 policies abertas
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can upload obra photos"   ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view obra photos"                  ON storage.objects;
DROP POLICY IF EXISTS "Users can update own obra photos"             ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own obra photos"             ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload diario photos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view diario photos"                ON storage.objects;
DROP POLICY IF EXISTS "Users can update own diario photos"           ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own diario photos"           ON storage.objects;

-- ---------------------------------------------------------------------
-- 3. Policies por caminho (a função é chamada como subselect para o
--    Postgres avaliar uma vez por comando, não uma vez por linha)
-- ---------------------------------------------------------------------

-- diario-fotos
CREATE POLICY "diario_fotos_insert_por_pasta" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'diario-fotos'
              AND (SELECT public.pode_mexer_na_pasta(bucket_id, name)));

CREATE POLICY "diario_fotos_update_por_pasta" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'diario-fotos'
         AND (SELECT public.pode_mexer_na_pasta(bucket_id, name)))
  WITH CHECK (bucket_id = 'diario-fotos'
              AND (SELECT public.pode_mexer_na_pasta(bucket_id, name)));

CREATE POLICY "diario_fotos_delete_por_pasta" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'diario-fotos'
         AND (SELECT public.pode_mexer_na_pasta(bucket_id, name)));

CREATE POLICY "diario_fotos_select_por_pasta" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'diario-fotos'
         AND (SELECT public.pode_ver_pasta(bucket_id, name)));

-- obras-fotos
CREATE POLICY "obras_fotos_insert_por_pasta" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'obras-fotos'
              AND (SELECT public.pode_mexer_na_pasta(bucket_id, name)));

-- TRANSITÓRIO: abas antigas do PWA ainda rodam o NovaObraDialog que sobe a capa
-- na RAIZ do bucket (sem pasta). Permite SÓ inserir na raiz, nunca trocar/apagar.
-- remover depois de 2026-12-15  (14 dias após a aplicação em 2026-12-01)
CREATE POLICY "obras_fotos_insert_raiz_transitorio" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'obras-fotos' AND position('/' IN name) = 0);

CREATE POLICY "obras_fotos_update_por_pasta" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'obras-fotos'
         AND (SELECT public.pode_mexer_na_pasta(bucket_id, name)))
  WITH CHECK (bucket_id = 'obras-fotos'
              AND (SELECT public.pode_mexer_na_pasta(bucket_id, name)));

CREATE POLICY "obras_fotos_delete_por_pasta" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'obras-fotos'
         AND (SELECT public.pode_mexer_na_pasta(bucket_id, name)));

CREATE POLICY "obras_fotos_select_por_pasta" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'obras-fotos'
         AND (SELECT public.pode_ver_pasta(bucket_id, name)));

-- ---------------------------------------------------------------------
-- 4. Buckets: continuam públicos; limite de tamanho e tipos
--    (vale só para uploads novos; os 100+ arquivos existentes não mudam)
-- ---------------------------------------------------------------------
UPDATE storage.buckets
SET file_size_limit = 5242880,  -- 5 MB
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id IN ('diario-fotos', 'obras-fotos');

-- ---------------------------------------------------------------------
-- AVISOS
-- * HEIC/HEIF: o app comprime tudo para JPEG antes de subir (imageCompression).
--   Só se o navegador não conseguir decodificar a imagem (ex.: foto HEIC de
--   iPhone aberta no Chrome do computador) o arquivo original sobe como
--   image/heic, e passa a ser recusado. Antes subia e aparecia quebrado na
--   maioria dos navegadores. Se quiser aceitar mesmo assim, inclua
--   'image/heic', 'image/heif' na lista acima.
-- * No mesmo caso de falha da compressão, uma foto original maior que 5 MB
--   também é recusada.
-- * Arquivos que já estão na raiz de obras-fotos (capas antigas) continuam
--   visíveis pela URL pública, mas ninguém consegue trocar ou apagar pela API.
-- * Pastas existentes que não são de nenhuma obra/usuário atual ficam só com
--   acesso por URL pública.
-- =====================================================================

-- ---------------------------------------------------------------------
-- VERIFICAÇÃO (rode depois de aplicar; descomente)
-- ---------------------------------------------------------------------
-- select policyname, cmd, roles, qual, with_check
--   from pg_policies
--  where schemaname = 'storage' and tablename = 'objects'
--  order by policyname;
-- select id, public, file_size_limit, allowed_mime_types from storage.buckets;

-- ---------------------------------------------------------------------
-- DESFAZER (script para voltar ao estado anterior; descomente e rode)
-- ---------------------------------------------------------------------
-- BEGIN;
-- DROP POLICY IF EXISTS "diario_fotos_insert_por_pasta"          ON storage.objects;
-- DROP POLICY IF EXISTS "diario_fotos_update_por_pasta"          ON storage.objects;
-- DROP POLICY IF EXISTS "diario_fotos_delete_por_pasta"          ON storage.objects;
-- DROP POLICY IF EXISTS "diario_fotos_select_por_pasta"          ON storage.objects;
-- DROP POLICY IF EXISTS "obras_fotos_insert_por_pasta"           ON storage.objects;
-- DROP POLICY IF EXISTS "obras_fotos_insert_raiz_transitorio"    ON storage.objects;
-- DROP POLICY IF EXISTS "obras_fotos_update_por_pasta"           ON storage.objects;
-- DROP POLICY IF EXISTS "obras_fotos_delete_por_pasta"           ON storage.objects;
-- DROP POLICY IF EXISTS "obras_fotos_select_por_pasta"           ON storage.objects;
--
-- CREATE POLICY "Authenticated users can upload obra photos"
--   ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'obras-fotos');
-- CREATE POLICY "Anyone can view obra photos"
--   ON storage.objects FOR SELECT USING (bucket_id = 'obras-fotos');
-- CREATE POLICY "Users can update own obra photos"
--   ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'obras-fotos');
-- CREATE POLICY "Users can delete own obra photos"
--   ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'obras-fotos');
-- CREATE POLICY "Authenticated users can upload diario photos"
--   ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'diario-fotos');
-- CREATE POLICY "Anyone can view diario photos"
--   ON storage.objects FOR SELECT USING (bucket_id = 'diario-fotos');
-- CREATE POLICY "Users can update own diario photos"
--   ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'diario-fotos');
-- CREATE POLICY "Users can delete own diario photos"
--   ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'diario-fotos');
--
-- UPDATE storage.buckets SET file_size_limit = NULL, allowed_mime_types = NULL
--  WHERE id IN ('diario-fotos', 'obras-fotos');
--
-- DROP FUNCTION IF EXISTS public.pode_ver_pasta(text, text);
-- DROP FUNCTION IF EXISTS public.pode_mexer_na_pasta(text, text);
-- COMMIT;
