-- =============================================================================
-- [HISTÓRICO / OBSOLETO — NÃO EXECUTAR ISOLADAMENTE]
-- Este script já foi reconciliado e consolidado integralmente em `supabase.sql`
-- (Fase 1 de Segurança & Banco de Dados). Mantido apenas para histórico.
-- Para aplicar ou atualizar o schema oficial, execute apenas `supabase.sql`.
-- =============================================================================
-- BLOG: Fixar publicações no topo + Escolher quem pode publicar no site
-- Execute no SQL Editor do Supabase
-- =============================================================================

ALTER TABLE public.site_posts ADD COLUMN IF NOT EXISTS pinned boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS can_publish_posts boolean NOT NULL DEFAULT false;

DROP POLICY IF EXISTS "csi_site_posts_admin_all" ON public.site_posts;
CREATE POLICY "csi_site_posts_admin_all"
  ON public.site_posts
  FOR ALL
  TO authenticated
  USING (
    public.csi_is_admin()
    OR (
      author_id = auth.uid()
      AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND coalesce(p.can_publish_posts, false) = true)
    )
  )
  WITH CHECK (
    public.csi_is_admin()
    OR (
      author_id = auth.uid()
      AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND coalesce(p.can_publish_posts, false) = true)
    )
  );

CREATE OR REPLACE FUNCTION public.admin_set_can_publish_posts(
  p_target_user_id uuid,
  p_can_publish boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas o administrador pode definir quem publica no site.');
  END IF;
  IF p_target_user_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Membro inválido.');
  END IF;
  UPDATE public.profiles
     SET can_publish_posts = coalesce(p_can_publish, false),
         updated_at = now()
   WHERE id = p_target_user_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Membro não encontrado.');
  END IF;
  RETURN jsonb_build_object('ok', true, 'target_id', p_target_user_id, 'can_publish_posts', coalesce(p_can_publish, false));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_toggle_pin_site_post(
  p_post_id uuid,
  p_pinned boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas o administrador pode fixar publicações.');
  END IF;
  UPDATE public.site_posts
     SET pinned = coalesce(p_pinned, true),
         updated_at = now()
   WHERE id = p_post_id;
  RETURN jsonb_build_object('ok', true, 'id', p_post_id, 'pinned', coalesce(p_pinned, true));
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_set_can_publish_posts(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_toggle_pin_site_post(uuid, boolean) TO authenticated;

NOTIFY pgrst, 'reload schema';
