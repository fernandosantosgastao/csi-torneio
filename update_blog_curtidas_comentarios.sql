-- =============================================================================
-- [HISTÓRICO / OBSOLETO — NÃO EXECUTAR ISOLADAMENTE]
-- Este script já foi reconciliado e consolidado integralmente em `supabase.sql`
-- (Fase 1 de Segurança & Banco de Dados). Mantido apenas para histórico.
-- Para aplicar ou atualizar o schema oficial, execute apenas `supabase.sql`.
-- =============================================================================
-- BLOG: Curtidas (Likes) e Comentários para Membros e Público
-- Execute no SQL Editor do Supabase
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.site_post_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.site_posts(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  visitor_key text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT site_post_likes_actor_chk CHECK (
    user_id IS NOT NULL OR (visitor_key IS NOT NULL AND char_length(trim(visitor_key)) BETWEEN 8 AND 100)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_site_post_likes_user
  ON public.site_post_likes(post_id, user_id)
  WHERE user_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_site_post_likes_visitor
  ON public.site_post_likes(post_id, visitor_key)
  WHERE user_id IS NULL AND visitor_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_site_post_likes_post_id
  ON public.site_post_likes(post_id);

CREATE TABLE IF NOT EXISTS public.site_post_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.site_posts(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  visitor_key text,
  author_name text NOT NULL,
  author_handle text,
  author_avatar text,
  author_badge text,
  author_verified boolean NOT NULL DEFAULT false,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT site_post_comments_content_chk CHECK (char_length(trim(content)) BETWEEN 1 AND 1500),
  CONSTRAINT site_post_comments_author_chk CHECK (char_length(trim(author_name)) BETWEEN 2 AND 80)
);

CREATE INDEX IF NOT EXISTS idx_site_post_comments_post_created
  ON public.site_post_comments(post_id, created_at ASC);

ALTER TABLE public.site_post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_post_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_site_post_likes_select_all" ON public.site_post_likes;
CREATE POLICY "csi_site_post_likes_select_all"
  ON public.site_post_likes
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "csi_site_post_comments_select_all" ON public.site_post_comments;
CREATE POLICY "csi_site_post_comments_select_all"
  ON public.site_post_comments
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "csi_site_post_comments_insert_auth" ON public.site_post_comments;
CREATE POLICY "csi_site_post_comments_insert_auth"
  ON public.site_post_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND char_length(trim(content)) BETWEEN 1 AND 1500
    AND char_length(trim(author_name)) BETWEEN 2 AND 80
  );

DROP POLICY IF EXISTS "csi_site_post_comments_insert_anon" ON public.site_post_comments;
CREATE POLICY "csi_site_post_comments_insert_anon"
  ON public.site_post_comments
  FOR INSERT
  TO anon
  WITH CHECK (
    user_id IS NULL
    AND char_length(trim(content)) BETWEEN 1 AND 1500
    AND char_length(trim(author_name)) BETWEEN 2 AND 80
  );

DROP POLICY IF EXISTS "csi_site_post_comments_delete_auth" ON public.site_post_comments;
CREATE POLICY "csi_site_post_comments_delete_auth"
  ON public.site_post_comments
  FOR DELETE
  TO authenticated
  USING (
    user_id = auth.uid()
    OR public.csi_is_admin()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role IN ('admin', 'moderator')
    )
  );

CREATE OR REPLACE FUNCTION public.toggle_site_post_like(
  p_post_id uuid,
  p_visitor_key text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_vkey text := nullif(trim(coalesce(p_visitor_key, '')), '');
  v_deleted_id uuid;
  v_liked boolean := false;
  v_count bigint := 0;
BEGIN
  IF p_post_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Publicação inválida.');
  END IF;

  IF v_uid IS NOT NULL THEN
    DELETE FROM public.site_post_likes
     WHERE post_id = p_post_id AND user_id = v_uid
     RETURNING id INTO v_deleted_id;

    IF v_deleted_id IS NULL THEN
      INSERT INTO public.site_post_likes (post_id, user_id, visitor_key)
      VALUES (p_post_id, v_uid, NULL)
      ON CONFLICT DO NOTHING;
      v_liked := true;
    ELSE
      v_liked := false;
    END IF;
  ELSE
    IF v_vkey IS NULL OR char_length(v_vkey) < 8 OR char_length(v_vkey) > 100 THEN
      RETURN jsonb_build_object('ok', false, 'message', 'Identificador de visitante inválido.');
    END IF;

    DELETE FROM public.site_post_likes
     WHERE post_id = p_post_id AND user_id IS NULL AND visitor_key = v_vkey
     RETURNING id INTO v_deleted_id;

    IF v_deleted_id IS NULL THEN
      INSERT INTO public.site_post_likes (post_id, user_id, visitor_key)
      VALUES (p_post_id, NULL, v_vkey)
      ON CONFLICT DO NOTHING;
      v_liked := true;
    ELSE
      v_liked := false;
    END IF;
  END IF;

  SELECT count(*) INTO v_count
    FROM public.site_post_likes
   WHERE post_id = p_post_id;

  RETURN jsonb_build_object('ok', true, 'liked', v_liked, 'count', v_count);
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_site_post_comment(
  p_comment_id uuid,
  p_visitor_key text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_vkey text := nullif(trim(coalesce(p_visitor_key, '')), '');
  v_can_moderate boolean := false;
  v_deleted_id uuid;
BEGIN
  IF p_comment_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Comentário inválido.');
  END IF;

  IF v_uid IS NOT NULL THEN
    SELECT (
      public.csi_is_admin()
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = v_uid AND p.role IN ('admin', 'moderator')
      )
    ) INTO v_can_moderate;

    DELETE FROM public.site_post_comments
     WHERE id = p_comment_id
       AND (user_id = v_uid OR v_can_moderate)
     RETURNING id INTO v_deleted_id;
  ELSIF v_vkey IS NOT NULL THEN
    DELETE FROM public.site_post_comments
     WHERE id = p_comment_id
       AND user_id IS NULL
       AND visitor_key = v_vkey
     RETURNING id INTO v_deleted_id;
  END IF;

  IF v_deleted_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Sem permissão para excluir este comentário.');
  END IF;

  RETURN jsonb_build_object('ok', true, 'deleted_id', v_deleted_id);
END;
$$;

GRANT SELECT ON public.site_post_likes, public.site_post_comments TO anon, authenticated;
GRANT INSERT ON public.site_post_comments TO anon, authenticated;
GRANT DELETE ON public.site_post_comments TO authenticated;
GRANT EXECUTE ON FUNCTION public.toggle_site_post_like(uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_site_post_comment(uuid, text) TO anon, authenticated;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.site_post_likes;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.site_post_comments;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

NOTIFY pgrst, 'reload schema';
