-- =============================================================================
-- Educação SP • CSI Torneio
-- update_v162_catalogo_selos_verificacao_svg.sql
-- Catálogo e Atribuição de Selos de Verificação em SVG (Exclusivo Admin + Sanitização Anti-XSS)
-- =============================================================================

-- 1. Função estrita de sanitização de SVG no servidor (Defesa em Profundidade contra XSS)
CREATE OR REPLACE FUNCTION public.csi_sanitize_badge_svg(p_svg text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  v_raw text := trim(coalesce(p_svg, ''));
  v_svg text;
  v_tag text;
BEGIN
  IF v_raw = '' THEN
    RAISE EXCEPTION 'O código SVG do selo não pode estar vazio.';
  END IF;

  IF length(v_raw) > 32768 THEN
    RAISE EXCEPTION 'O código SVG excede o limite máximo permitido (32 KB).';
  END IF;

  v_svg := v_raw;
  v_svg := regexp_replace(v_svg, '<\?xml.*?\?>', '', 'gi');
  v_svg := regexp_replace(v_svg, '<!DOCTYPE[^>]*>', '', 'gi');
  v_svg := regexp_replace(v_svg, '<!--.*?-->', '', 'gi');

  FOREACH v_tag IN ARRAY ARRAY[
    'script','foreignobject','iframe','object','embed','audio','video',
    'canvas','applet','link','meta','base','form','input','button','textarea','style'
  ]
  LOOP
    v_svg := regexp_replace(v_svg, '<[[:space:]]*' || v_tag || '([[:space:]/>][^>]*)?>.*?<[[:space:]]*/[[:space:]]*' || v_tag || '[[:space:]]*>', '', 'gi');
    v_svg := regexp_replace(v_svg, '<[[:space:]]*/?[[:space:]]*' || v_tag || '([[:space:]/>][^>]*)?>', '', 'gi');
  END LOOP;

  v_svg := regexp_replace(v_svg, '<[[:space:]]*/?[[:space:]]*(image|use|a|animate|animatetransform|animatemotion|set)([[:space:]/>][^>]*)?>', '', 'gi');
  v_svg := regexp_replace(v_svg, '[[:space:]]on[a-z0-9_]+[[:space:]]*=[[:space:]]*("[^"]*"|''[^'']*''|[^[:space:]>]+)', '', 'gi');
  v_svg := regexp_replace(v_svg, '[[:space:]](xlink:)?href[[:space:]]*=[[:space:]]*("[^"]*"|''[^'']*''|[^[:space:]>]+)', '', 'gi');
  v_svg := regexp_replace(v_svg, '[[:space:]]src[[:space:]]*=[[:space:]]*("[^"]*"|''[^'']*''|[^[:space:]>]+)', '', 'gi');
  v_svg := regexp_replace(v_svg, '(javascript|vbscript)[[:space:]]*:', 'blocked:', 'gi');
  v_svg := regexp_replace(v_svg, 'data[[:space:]]*:[[:space:]]*text/html', 'blocked:', 'gi');
  v_svg := regexp_replace(v_svg, 'expression[[:space:]]*\(', 'blocked(', 'gi');
  v_svg := regexp_replace(v_svg, 'url[[:space:]]*\([[:space:]]*[''"]?[[:space:]]*(https?:|//|data:)', 'url(#blocked', 'gi');

  v_svg := coalesce((regexp_match(v_svg, '<svg[[:space:]>].*</svg>', 'i'))[1], '');
  v_svg := trim(v_svg);

  IF v_svg = '' OR v_svg !~* '^<svg[[:space:]>]' OR v_svg !~* '</svg>$' THEN
    RAISE EXCEPTION 'Código SVG inválido. Envie um elemento <svg>...</svg> válido e seguro.';
  END IF;

  RETURN v_svg;
END;
$$;

-- 2. Tabela do Catálogo de Selos de Verificação
CREATE TABLE IF NOT EXISTS public.verification_badges (
  id text PRIMARY KEY CHECK (id ~ '^[a-z0-9][a-z0-9_-]{1,62}$'),
  label text NOT NULL CHECK (char_length(trim(label)) BETWEEN 1 AND 80),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 240),
  color text NOT NULL DEFAULT '#ff0073' CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
  svg_markup text NOT NULL,
  sort_order integer NOT NULL DEFAULT 100,
  is_system_default boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.verification_badges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_verification_badges_select_public" ON public.verification_badges;
CREATE POLICY "csi_verification_badges_select_public"
  ON public.verification_badges FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "csi_verification_badges_admin_write" ON public.verification_badges;
CREATE POLICY "csi_verification_badges_admin_write"
  ON public.verification_badges FOR ALL TO authenticated
  USING (public.csi_is_admin())
  WITH CHECK (public.csi_is_admin());

-- 3. Carga Inicial do Catálogo (incluindo o Selo Rosa Original como padrão para migração sem perda)
INSERT INTO public.verification_badges (id, label, description, color, svg_markup, sort_order, is_system_default)
VALUES
  (
    'verified_pink',
    'Conta Verificada',
    'Conta verificada oficialmente na plataforma Educação SP • CSI Torneio',
    '#ff0073',
    public.csi_sanitize_badge_svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3750 3750"><path fill="#ff0073" d="M 2376.785156 0 L 2683.304688 473.929688 L 3247.054688 502.144531 L 3275.535156 1065.804688 L 3749.730469 1372.054688 L 3492.5 1874.554688 L 3750 2376.785156 L 3276.070312 2683.304688 L 3247.855469 3247.054688 L 2684.195312 3275.535156 L 2377.945312 3749.734375 L 1875.445312 3492.5 L 1373.214844 3750 L 1066.695312 3276.070312 L 502.945312 3247.855469 L 474.464844 2684.195312 L 0.269531 2377.945312 L 257.5 1875.445312 L 0 1373.214844 L 473.929688 1066.695312 L 502.144531 502.945312 L 1065.804688 474.464844 L 1372.054688 0.269531 L 1874.554688 257.5 Z"/><path fill="#ffffff" d="M 1642.5 2522.769531 L 1062.410156 1942.855469 L 1251.875 1753.480469 L 1645.355469 2146.964844 L 2499.644531 1318.929688 L 2686.070312 1511.25 Z"/></svg>'),
    10,
    true
  ),
  (
    'admin_gold',
    'Administração Oficial',
    'Fundador & Administração Geral da Plataforma CSI Torneio',
    '#facc15',
    public.csi_sanitize_badge_svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3750 3750"><path fill="#facc15" d="M 2376.785156 0 L 2683.304688 473.929688 L 3247.054688 502.144531 L 3275.535156 1065.804688 L 3749.730469 1372.054688 L 3492.5 1874.554688 L 3750 2376.785156 L 3276.070312 2683.304688 L 3247.855469 3247.054688 L 2684.195312 3275.535156 L 2377.945312 3749.734375 L 1875.445312 3492.5 L 1373.214844 3750 L 1066.695312 3276.070312 L 502.945312 3247.855469 L 474.464844 2684.195312 L 0.269531 2377.945312 L 257.5 1875.445312 L 0 1373.214844 L 473.929688 1066.695312 L 502.144531 502.945312 L 1065.804688 474.464844 L 1372.054688 0.269531 L 1874.554688 257.5 Z"/><path fill="#050f24" d="M 1642.5 2522.769531 L 1062.410156 1942.855469 L 1251.875 1753.480469 L 1645.355469 2146.964844 L 2499.644531 1318.929688 L 2686.070312 1511.25 Z"/></svg>'),
    20,
    false
  ),
  (
    'comunicacao_oficial',
    'Comunicação Oficial',
    'Conta Oficial de Comunicação, Divulgação & Mascote CSI Torneio',
    '#fb923c',
    public.csi_sanitize_badge_svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3750 3750"><path fill="#fb923c" d="M 2376.785156 0 L 2683.304688 473.929688 L 3247.054688 502.144531 L 3275.535156 1065.804688 L 3749.730469 1372.054688 L 3492.5 1874.554688 L 3750 2376.785156 L 3276.070312 2683.304688 L 3247.855469 3247.054688 L 2684.195312 3275.535156 L 2377.945312 3749.734375 L 1875.445312 3492.5 L 1373.214844 3750 L 1066.695312 3276.070312 L 502.945312 3247.855469 L 474.464844 2684.195312 L 0.269531 2377.945312 L 257.5 1875.445312 L 0 1373.214844 L 473.929688 1066.695312 L 502.144531 502.945312 L 1065.804688 474.464844 L 1372.054688 0.269531 L 1874.554688 257.5 Z"/><path fill="#ffffff" d="M 1642.5 2522.769531 L 1062.410156 1942.855469 L 1251.875 1753.480469 L 1645.355469 2146.964844 L 2499.644531 1318.929688 L 2686.070312 1511.25 Z"/></svg>'),
    30,
    false
  ),
  (
    'professor_verificado',
    'Docente Verificado',
    'Professor(a) Verificado(a) da Rede Escolar',
    '#38bdf8',
    public.csi_sanitize_badge_svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3750 3750"><path fill="#38bdf8" d="M 2376.785156 0 L 2683.304688 473.929688 L 3247.054688 502.144531 L 3275.535156 1065.804688 L 3749.730469 1372.054688 L 3492.5 1874.554688 L 3750 2376.785156 L 3276.070312 2683.304688 L 3247.855469 3247.054688 L 2684.195312 3275.535156 L 2377.945312 3749.734375 L 1875.445312 3492.5 L 1373.214844 3750 L 1066.695312 3276.070312 L 502.945312 3247.855469 L 474.464844 2684.195312 L 0.269531 2377.945312 L 257.5 1875.445312 L 0 1373.214844 L 473.929688 1066.695312 L 502.144531 502.945312 L 1065.804688 474.464844 L 1372.054688 0.269531 L 1874.554688 257.5 Z"/><path fill="#050f24" d="M 1642.5 2522.769531 L 1062.410156 1942.855469 L 1251.875 1753.480469 L 1645.355469 2146.964844 L 2499.644531 1318.929688 L 2686.070312 1511.25 Z"/></svg>'),
    40,
    false
  ),
  (
    'destaque_esmeralda',
    'Destaque CSI',
    'Reconhecimento Especial de Mérito e Destaque na Comunidade CSI',
    '#10b981',
    public.csi_sanitize_badge_svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3750 3750"><path fill="#10b981" d="M 2376.785156 0 L 2683.304688 473.929688 L 3247.054688 502.144531 L 3275.535156 1065.804688 L 3749.730469 1372.054688 L 3492.5 1874.554688 L 3750 2376.785156 L 3276.070312 2683.304688 L 3247.855469 3247.054688 L 2684.195312 3275.535156 L 2377.945312 3749.734375 L 1875.445312 3492.5 L 1373.214844 3750 L 1066.695312 3276.070312 L 502.945312 3247.855469 L 474.464844 2684.195312 L 0.269531 2377.945312 L 257.5 1875.445312 L 0 1373.214844 L 473.929688 1066.695312 L 502.144531 502.945312 L 1065.804688 474.464844 L 1372.054688 0.269531 L 1874.554688 257.5 Z"/><path fill="#ffffff" d="M 1642.5 2522.769531 L 1062.410156 1942.855469 L 1251.875 1753.480469 L 1645.355469 2146.964844 L 2499.644531 1318.929688 L 2686.070312 1511.25 Z"/></svg>'),
    50,
    false
  )
ON CONFLICT (id) DO NOTHING;

-- 4. Coluna de vínculo nos usuários, publicações e comentários + Migração dos usuários já verificados
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS verified_badge_id text REFERENCES public.verification_badges(id) ON DELETE SET NULL;

ALTER TABLE public.site_posts
  ADD COLUMN IF NOT EXISTS author_badge_id text;

ALTER TABLE public.site_post_comments
  ADD COLUMN IF NOT EXISTS author_badge_id text;

DO $$
BEGIN
  PERFORM set_config('csi.bypass_role_guard', 'on', true);
  UPDATE public.profiles
     SET verified_badge_id = 'verified_pink'
   WHERE coalesce(verified_account, false) = true
     AND (verified_badge_id IS NULL OR trim(verified_badge_id) = '');
END;
$$;

-- 5. Proteção na Trigger de Perfil: somente Admin pode atribuir ou alterar verified_badge_id
CREATE OR REPLACE FUNCTION public.csi_protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bypass text := coalesce(current_setting('csi.bypass_role_guard', true), '');
  v_is_admin boolean;
  v_is_super_caller boolean;
  v_allow_photo boolean := false;
BEGIN
  NEW.role := public.csi_normalize_role(NEW.role);
  NEW.verified_teacher := (NEW.role = 'teacher') OR coalesce(NEW.verified_teacher, false);

  IF TG_OP = 'UPDATE' AND coalesce(OLD.is_super_master, false) THEN
    NEW.is_super_master := true;
    NEW.role := 'admin';
    NEW.member_status := 'active';
  END IF;

  IF v_bypass = 'on' OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
  END IF;

  v_is_admin := public.csi_is_admin();
  v_is_super_caller := public.csi_is_super_master(auth.uid());

  IF TG_OP = 'INSERT' THEN
    IF NOT v_is_admin THEN
      NEW.role := 'user';
      NEW.verified_teacher := false;
      NEW.verified_account := false;
      NEW.verified_badge_id := NULL;
      NEW.is_super_master := false;
      NEW.infinite_coins := false;
      NEW.unlimited_shop := false;
      NEW.can_publish_posts := false;
      NEW.custom_privileges := '{}'::jsonb;
      NEW.coins := 0;
      NEW.owned_items := '[]'::jsonb;
      NEW.member_status := 'active';
      NEW.subscription_status := 'free';
    ELSIF NOT v_is_super_caller THEN
      NEW.is_super_master := false;
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF coalesce(OLD.is_super_master, false) AND NOT v_is_super_caller THEN
      RAISE EXCEPTION 'Operação bloqueada: a conta Super Admin Master é imutável por terceiros.';
    END IF;

    IF NOT v_is_super_caller THEN
      NEW.is_super_master := OLD.is_super_master;
    END IF;

    IF NOT v_is_admin THEN
      NEW.role := OLD.role;
      NEW.verified_teacher := OLD.verified_teacher;
      NEW.verified_account := OLD.verified_account;
      NEW.verified_badge_id := OLD.verified_badge_id;
      NEW.infinite_coins := OLD.infinite_coins;
      NEW.unlimited_shop := OLD.unlimited_shop;
      NEW.can_publish_posts := OLD.can_publish_posts;
      NEW.custom_privileges := OLD.custom_privileges;
      NEW.coins := OLD.coins;
      NEW.owned_items := OLD.owned_items;
      NEW.member_status := OLD.member_status;
      NEW.subscription_status := OLD.subscription_status;

      IF coalesce(NEW.avatar_url, '') IS DISTINCT FROM coalesce(OLD.avatar_url, '') THEN
        IF NEW.role <> 'comunicacao' THEN
          SELECT coalesce(allow_custom_profile_photo, false)
            INTO v_allow_photo
            FROM public.platform_config
           WHERE id = 'global'
           LIMIT 1;
          IF NOT coalesce(v_allow_photo, false) THEN
            NEW.avatar_url := OLD.avatar_url;
          END IF;
        END IF;
      END IF;
    END IF;
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

-- 6. RPCs de Leitura Pública e Gestão Exclusiva do Admin para o Catálogo de Selos
CREATE OR REPLACE FUNCTION public.get_verification_badges_catalog()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
  FROM (
    SELECT
      b.id,
      b.label,
      b.description,
      b.color,
      b.svg_markup,
      b.sort_order,
      b.is_system_default,
      b.updated_at,
      CASE
        WHEN public.csi_is_admin() THEN (
          SELECT count(*)::integer FROM public.profiles p WHERE p.verified_badge_id = b.id AND p.deleted_at IS NULL
        )
        ELSE 0
      END AS assigned_count
    FROM public.verification_badges b
    ORDER BY b.sort_order ASC, b.created_at ASC
  ) t;
$$;

CREATE OR REPLACE FUNCTION public.admin_upsert_verification_badge(
  p_id text DEFAULT NULL,
  p_label text DEFAULT '',
  p_description text DEFAULT '',
  p_color text DEFAULT '#ff0073',
  p_svg_markup text DEFAULT '',
  p_sort_order integer DEFAULT 100
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id text := lower(regexp_replace(trim(coalesce(p_id, '')), '[^a-z0-9_-]+', '_', 'g'));
  v_label text := left(trim(coalesce(p_label, '')), 80);
  v_desc text := left(trim(coalesce(p_description, '')), 240);
  v_color text := lower(trim(coalesce(p_color, '#ff0073')));
  v_clean_svg text;
  v_row public.verification_badges%ROWTYPE;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas o Administrador pode cadastrar ou editar selos de verificação.');
  END IF;

  IF v_label = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_label', 'message', 'Informe o nome/rótulo do selo.');
  END IF;

  IF v_color !~ '^#[0-9a-f]{6}$' THEN
    v_color := '#ff0073';
  END IF;

  IF v_id = '' THEN
    v_id := lower(regexp_replace(translate(v_label, 'áàâãäéèêëíìîïóòôõöúùûüçÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇ', 'aaaaaeeeeiiiiooooouuuucAAAAAEEEEIIIIOOOOOUUUUC'), '[^a-zA-Z0-9]+', '_', 'g'));
    v_id := trim(both '_' from v_id);
    IF length(v_id) < 2 THEN
      v_id := 'selo_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
    ELSE
      v_id := left(v_id, 48) || '_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 4);
    END IF;
  END IF;

  v_clean_svg := public.csi_sanitize_badge_svg(p_svg_markup);

  INSERT INTO public.verification_badges (
    id, label, description, color, svg_markup, sort_order, is_system_default, created_by, created_at, updated_at
  )
  VALUES (
    v_id, v_label, v_desc, v_color, v_clean_svg, coalesce(p_sort_order, 100), (v_id = 'verified_pink'), auth.uid(), now(), now()
  )
  ON CONFLICT (id) DO UPDATE
    SET label = EXCLUDED.label,
        description = EXCLUDED.description,
        color = EXCLUDED.color,
        svg_markup = EXCLUDED.svg_markup,
        sort_order = coalesce(p_sort_order, public.verification_badges.sort_order),
        updated_at = now()
  RETURNING * INTO v_row;

  PERFORM public.csi_log_mod_audit(
    'ADMIN_UPSERT_VERIFICATION_BADGE',
    NULL,
    jsonb_build_object('badge_id', v_row.id, 'label', v_row.label, 'color', v_row.color)
  );

  RETURN jsonb_build_object('ok', true, 'badge', to_jsonb(v_row));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_delete_verification_badge(p_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id text := lower(trim(coalesce(p_id, '')));
  v_affected integer := 0;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas o Administrador pode excluir selos de verificação.');
  END IF;

  IF v_id = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_id', 'message', 'ID do selo não informado.');
  END IF;

  IF v_id = 'verified_pink' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'protected_default', 'message', 'O selo padrão do sistema pode ser editado, mas não excluído.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET verified_badge_id = NULL,
         verified_account = false,
         updated_at = now()
   WHERE verified_badge_id = v_id;
  GET DIAGNOSTICS v_affected = ROW_COUNT;

  DELETE FROM public.verification_badges WHERE id = v_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found', 'message', 'Selo não encontrado.');
  END IF;

  PERFORM public.csi_log_mod_audit(
    'ADMIN_DELETE_VERIFICATION_BADGE',
    NULL,
    jsonb_build_object('badge_id', v_id, 'detached_users', v_affected)
  );

  RETURN jsonb_build_object('ok', true, 'deleted_id', v_id, 'detached_users', v_affected);
END;
$$;

-- 7. Atribuição de Selo por Usuário (Exclusivo Admin) e atualização das RPCs de Gestão de Membros
DROP FUNCTION IF EXISTS public.admin_set_account_verified(uuid, boolean);
CREATE OR REPLACE FUNCTION public.admin_set_account_verified(
  p_target_user_id uuid,
  p_verified boolean DEFAULT true,
  p_badge_id text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_target public.profiles%ROWTYPE;
  v_clean_badge text := lower(trim(coalesce(p_badge_id, '')));
  v_final_verified boolean;
  v_final_badge text;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas o Administrador pode atribuir ou remover selos de verificação.');
  END IF;

  SELECT * INTO v_target FROM public.profiles WHERE id = p_target_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Conta não encontrada.');
  END IF;

  IF coalesce(v_target.is_super_master, false) AND NOT public.csi_is_super_master(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Proteção Super Admin Master ativa.');
  END IF;

  IF v_clean_badge IN ('none', 'null', 'nenhum') THEN
    v_clean_badge := '';
  END IF;

  IF coalesce(p_verified, true) = false OR (p_badge_id IS NOT NULL AND v_clean_badge = '') THEN
    v_final_verified := false;
    v_final_badge := NULL;
  ELSE
    IF v_clean_badge = '' THEN
      v_clean_badge := coalesce(nullif(v_target.verified_badge_id, ''), 'verified_pink');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.verification_badges WHERE id = v_clean_badge) THEN
      RETURN jsonb_build_object('ok', false, 'message', 'O selo selecionado não existe no catálogo.');
    END IF;
    v_final_verified := true;
    v_final_badge := v_clean_badge;
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET verified_account = v_final_verified,
         verified_badge_id = v_final_badge,
         updated_at = now()
   WHERE id = p_target_user_id;

  PERFORM public.csi_log_mod_audit(
    'ADMIN_ASSIGN_VERIFICATION_BADGE',
    NULL,
    jsonb_build_object('target_id', p_target_user_id, 'verified_account', v_final_verified, 'verified_badge_id', v_final_badge)
  );

  RETURN jsonb_build_object(
    'ok', true,
    'target_id', p_target_user_id,
    'verified_account', v_final_verified,
    'verified_badge_id', coalesce(v_final_badge, '')
  );
END;
$$;

DROP FUNCTION IF EXISTS public.admin_manage_member_full(uuid, text, text, text, integer, boolean, boolean, boolean, text, boolean, boolean, jsonb, jsonb);
CREATE OR REPLACE FUNCTION public.admin_manage_member_full(
  p_target_id uuid,
  p_full_name text,
  p_email text,
  p_role text,
  p_coins integer,
  p_is_verified boolean,
  p_can_publish_blog boolean,
  p_is_blocked boolean,
  p_blocked_reason text DEFAULT '',
  p_infinite_coins boolean DEFAULT false,
  p_unlimited_shop boolean DEFAULT false,
  p_allowed_pages jsonb DEFAULT '["*"]'::jsonb,
  p_custom_privileges jsonb DEFAULT '{}'::jsonb,
  p_verified_badge_id text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_clean_email text := lower(trim(coalesce(p_email, '')));
  v_norm_role text := public.csi_normalize_role(p_role);
  v_is_target_master boolean := public.csi_is_super_master(p_target_id);
  v_badge text := lower(trim(coalesce(p_verified_badge_id, '')));
  v_final_verified boolean := coalesce(p_is_verified, false);
  v_final_badge text := NULL;
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  IF v_is_target_master THEN
    v_norm_role := 'admin';
    p_is_blocked := false;
  END IF;

  IF v_badge IN ('none', 'null', 'nenhum') THEN
    v_badge := '';
  END IF;

  IF p_verified_badge_id IS NOT NULL THEN
    IF v_badge = '' THEN
      v_final_verified := false;
      v_final_badge := NULL;
    ELSIF EXISTS (SELECT 1 FROM public.verification_badges WHERE id = v_badge) THEN
      v_final_verified := true;
      v_final_badge := v_badge;
    ELSE
      RAISE EXCEPTION 'Selo de verificação inválido.';
    END IF;
  ELSIF v_final_verified THEN
    SELECT coalesce(nullif(verified_badge_id, ''), 'verified_pink')
      INTO v_final_badge
      FROM public.profiles
     WHERE id = p_target_id;
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET full_name = coalesce(nullif(trim(p_full_name), ''), full_name),
         email = coalesce(nullif(v_clean_email, ''), email),
         role = v_norm_role,
         coins = greatest(0, coalesce(p_coins, 0)),
         verified_account = v_final_verified,
         verified_badge_id = v_final_badge,
         can_publish_posts = coalesce(p_can_publish_blog, false),
         is_blocked = coalesce(p_is_blocked, false),
         blocked_reason = coalesce(p_blocked_reason, ''),
         infinite_coins = coalesce(p_infinite_coins, false),
         unlimited_shop = coalesce(p_unlimited_shop, false),
         allowed_pages = coalesce(p_allowed_pages, '["*"]'::jsonb),
         custom_privileges = coalesce(p_custom_privileges, '{}'::jsonb),
         updated_at = now()
   WHERE id = p_target_id;

  UPDATE auth.users
     SET email = CASE WHEN v_clean_email <> '' THEN v_clean_email ELSE email END,
         banned_until = CASE WHEN coalesce(p_is_blocked, false) THEN '2099-12-31 23:59:59+00'::timestamptz ELSE NULL END,
         updated_at = now()
   WHERE id = p_target_id;

  RETURN jsonb_build_object(
    'ok', true,
    'id', p_target_id,
    'verified_account', v_final_verified,
    'verified_badge_id', coalesce(v_final_badge, '')
  );
END;
$$;

DROP FUNCTION IF EXISTS public.admin_update_member_profile(uuid, text, text, text, text, text, text, text, text, text, text);
CREATE OR REPLACE FUNCTION public.admin_update_member_profile(
  p_user_id uuid,
  p_full_name text DEFAULT NULL,
  p_email text DEFAULT NULL,
  p_phone text DEFAULT NULL,
  p_birth_date text DEFAULT NULL,
  p_role text DEFAULT NULL,
  p_school_cie text DEFAULT NULL,
  p_school_name text DEFAULT NULL,
  p_member_status text DEFAULT NULL,
  p_subscription_status text DEFAULT NULL,
  p_notes text DEFAULT NULL,
  p_verified_badge_id text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_admin boolean := public.csi_is_admin();
  v_can_senior boolean := public.csi_has_mod_privilege('can_view_members', 3);
  v_next_role text := CASE WHEN p_role IS NOT NULL AND trim(p_role) <> '' THEN public.csi_normalize_role(p_role) ELSE NULL END;
  v_existing public.profiles%ROWTYPE;
  v_updated public.profiles%ROWTYPE;
  v_badge text := lower(trim(coalesce(p_verified_badge_id, '')));
  v_next_verified boolean;
  v_next_badge text;
BEGIN
  IF NOT v_is_admin AND NOT v_can_senior THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Sem permissão para editar perfis de membros.');
  END IF;

  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_user_id');
  END IF;

  SELECT * INTO v_existing
    FROM public.profiles
   WHERE id = p_user_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'member_not_found');
  END IF;

  IF coalesce(v_existing.is_super_master, false) AND NOT public.csi_is_super_master(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_super_master', 'message', 'Proteção Super Admin Master ativa.');
  END IF;

  IF NOT v_is_admin THEN
    IF public.csi_normalize_role(v_existing.role) <> 'user' OR coalesce(v_existing.is_super_master, false) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_target_role', 'message', 'Moderadores Seniores podem editar apenas campos básicos de contas de Usuário comum.');
    END IF;

    PERFORM set_config('csi.bypass_role_guard', 'on', true);

    UPDATE public.profiles
       SET full_name = CASE WHEN p_full_name IS NOT NULL THEN left(trim(p_full_name), 120) ELSE full_name END,
           school_cie = CASE WHEN p_school_cie IS NOT NULL THEN upper(left(trim(p_school_cie), 40)) ELSE school_cie END,
           school_name = CASE WHEN p_school_name IS NOT NULL THEN left(trim(p_school_name), 160) ELSE school_name END,
           member_status = CASE WHEN p_member_status IS NOT NULL AND lower(trim(p_member_status)) IN ('active', 'warning', 'observation') THEN lower(trim(p_member_status)) ELSE member_status END,
           notes = CASE WHEN p_notes IS NOT NULL THEN left(trim(p_notes), 500) ELSE notes END,
           updated_at = now()
     WHERE id = p_user_id
     RETURNING * INTO v_updated;

    PERFORM public.csi_log_mod_audit(
      'MOD_SENIOR_EDIT_USER_BASIC',
      NULL,
      jsonb_build_object('target_user_id', p_user_id, 'public_user_id', v_updated.public_user_id, 'full_name', v_updated.full_name)
    );

    RETURN jsonb_build_object(
      'ok', true,
      'profile', jsonb_build_object(
        'id', v_updated.id,
        'full_name', v_updated.full_name,
        'email', public.csi_mask_email(v_updated.email),
        'phone', public.csi_mask_phone(v_updated.phone),
        'birth_date', public.csi_mask_birth_date(v_updated.birth_date),
        'role', v_updated.role,
        'school_cie', v_updated.school_cie,
        'school_name', v_updated.school_name,
        'member_status', v_updated.member_status,
        'notes', v_updated.notes
      )
    );
  END IF;

  IF v_next_role IS NOT NULL AND coalesce(v_existing.is_super_master, false) THEN
    v_next_role := 'admin';
  END IF;

  v_next_verified := coalesce(v_existing.verified_account, false);
  v_next_badge := v_existing.verified_badge_id;
  IF p_verified_badge_id IS NOT NULL THEN
    IF v_badge IN ('', 'none', 'null', 'nenhum') THEN
      v_next_verified := false;
      v_next_badge := NULL;
    ELSIF EXISTS (SELECT 1 FROM public.verification_badges WHERE id = v_badge) THEN
      v_next_verified := true;
      v_next_badge := v_badge;
    END IF;
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET full_name = CASE WHEN p_full_name IS NOT NULL THEN left(trim(p_full_name), 120) ELSE full_name END,
         email = CASE WHEN p_email IS NOT NULL AND trim(p_email) <> '' THEN lower(trim(p_email)) ELSE email END,
         phone = CASE WHEN p_phone IS NOT NULL THEN left(trim(p_phone), 40) ELSE phone END,
         birth_date = CASE WHEN p_birth_date IS NOT NULL THEN left(trim(p_birth_date), 30) ELSE birth_date END,
         role = coalesce(v_next_role, role),
         verified_teacher = CASE WHEN coalesce(v_next_role, role) = 'teacher' THEN true ELSE verified_teacher END,
         verified_account = v_next_verified,
         verified_badge_id = v_next_badge,
         school_cie = CASE WHEN p_school_cie IS NOT NULL THEN upper(left(trim(p_school_cie), 40)) ELSE school_cie END,
         school_name = CASE WHEN p_school_name IS NOT NULL THEN left(trim(p_school_name), 160) ELSE school_name END,
         member_status = CASE WHEN p_member_status IS NOT NULL THEN left(lower(trim(p_member_status)), 40) ELSE member_status END,
         subscription_status = CASE WHEN p_subscription_status IS NOT NULL THEN left(lower(trim(p_subscription_status)), 40) ELSE subscription_status END,
         notes = CASE WHEN p_notes IS NOT NULL THEN left(trim(p_notes), 500) ELSE notes END,
         updated_at = now()
   WHERE id = p_user_id
   RETURNING * INTO v_updated;

  RETURN jsonb_build_object('ok', true, 'profile', to_jsonb(v_updated));
END;
$$;

DROP FUNCTION IF EXISTS public.admin_create_account_full(text, text, text, text, boolean, integer, boolean, boolean, boolean, jsonb, jsonb);
CREATE OR REPLACE FUNCTION public.admin_create_account_full(
  p_full_name text,
  p_email text,
  p_password text,
  p_role text DEFAULT 'user',
  p_email_confirmed boolean DEFAULT true,
  p_coins integer DEFAULT 0,
  p_infinite_coins boolean DEFAULT false,
  p_unlimited_shop boolean DEFAULT false,
  p_is_verified boolean DEFAULT false,
  p_allowed_pages jsonb DEFAULT '["*"]'::jsonb,
  p_custom_privileges jsonb DEFAULT '{}'::jsonb,
  p_verified_badge_id text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_email text := lower(trim(coalesce(p_email, '')));
  v_role text := public.csi_normalize_role(p_role);
  v_uid uuid := gen_random_uuid();
  v_now timestamptz := now();
  v_badge text := lower(trim(coalesce(p_verified_badge_id, '')));
  v_final_verified boolean := coalesce(p_is_verified, false);
  v_final_badge text := NULL;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem criar contas pelo painel.';
  END IF;

  IF v_email = '' OR position('@' in v_email) = 0 THEN
    RAISE EXCEPTION 'Informe um e-mail válido.';
  END IF;

  IF length(coalesce(p_password, '')) < 6 THEN
    RAISE EXCEPTION 'A senha deve ter pelo menos 6 caracteres.';
  END IF;

  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = v_email) THEN
    RAISE EXCEPTION 'Já existe uma conta cadastrada com este e-mail.';
  END IF;

  IF v_badge IN ('', 'none', 'null', 'nenhum') THEN
    IF v_final_verified THEN
      v_final_badge := 'verified_pink';
    END IF;
  ELSIF EXISTS (SELECT 1 FROM public.verification_badges WHERE id = v_badge) THEN
    v_final_verified := true;
    v_final_badge := v_badge;
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    v_uid, 'authenticated', 'authenticated', v_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')),
    CASE WHEN coalesce(p_email_confirmed, true) THEN v_now ELSE NULL END,
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', coalesce(trim(p_full_name), v_email), 'role', v_role),
    v_now, v_now, '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    gen_random_uuid(), v_uid,
    jsonb_build_object('sub', v_uid::text, 'email', v_email),
    'email', v_uid::text, v_now, v_now, v_now
  ) ON CONFLICT DO NOTHING;

  INSERT INTO public.profiles (
    id, email, full_name, role, coins, verified_account, verified_badge_id,
    infinite_coins, unlimited_shop, allowed_pages, custom_privileges, is_blocked, is_super_master
  ) VALUES (
    v_uid, v_email,
    coalesce(nullif(trim(p_full_name), ''), v_email),
    v_role,
    greatest(0, coalesce(p_coins, 0)),
    v_final_verified,
    v_final_badge,
    coalesce(p_infinite_coins, false),
    coalesce(p_unlimited_shop, false),
    coalesce(p_allowed_pages, '["*"]'::jsonb),
    coalesce(p_custom_privileges, '{}'::jsonb),
    false, false
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role,
    coins = EXCLUDED.coins,
    verified_account = EXCLUDED.verified_account,
    verified_badge_id = EXCLUDED.verified_badge_id,
    infinite_coins = EXCLUDED.infinite_coins,
    unlimited_shop = EXCLUDED.unlimited_shop,
    allowed_pages = EXCLUDED.allowed_pages,
    custom_privileges = EXCLUDED.custom_privileges,
    is_blocked = false,
    is_super_master = false;

  RETURN jsonb_build_object('ok', true, 'id', v_uid, 'email', v_email, 'role', v_role, 'verified_badge_id', coalesce(v_final_badge, ''));
END;
$$;

-- 8. Atualização das RPCs de Listagem, Diretório, Rankings, Perfil Público e Salas com verified_badge_id
CREATE OR REPLACE FUNCTION public.admin_list_members_masked(
  p_include_deleted boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_admin boolean := public.csi_is_admin();
  v_uid uuid := auth.uid();
  v_rows jsonb := '[]'::jsonb;
BEGIN
  IF NOT v_is_admin AND NOT public.csi_has_mod_privilege('can_view_members', 3) THEN
    RAISE EXCEPTION 'Sem permissão para visualizar a lista de membros.';
  END IF;

  SELECT coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
    INTO v_rows
    FROM (
      SELECT
        p.id,
        CASE WHEN v_is_admin OR p.id = v_uid THEN coalesce(p.email, '') ELSE public.csi_mask_email(p.email) END AS email,
        coalesce(p.full_name, '') AS full_name,
        coalesce(p.public_user_id, '') AS public_user_id,
        CASE WHEN v_is_admin OR p.id = v_uid THEN coalesce(p.birth_date, '') ELSE public.csi_mask_birth_date(p.birth_date) END AS birth_date,
        public.csi_normalize_role(p.role) AS role,
        coalesce(p.verified_teacher, false) AS verified_teacher,
        coalesce(p.subscription_status, 'active') AS subscription_status,
        CASE WHEN v_is_admin OR p.id = v_uid THEN coalesce(p.phone, '') ELSE public.csi_mask_phone(p.phone) END AS phone,
        coalesce(p.school_cie, '') AS school_cie,
        coalesce(p.school_name, '') AS school_name,
        coalesce(p.member_status, 'active') AS member_status,
        CASE WHEN v_is_admin THEN coalesce(p.notes, '') ELSE left(coalesce(p.notes, ''), 180) END AS notes,
        coalesce(p.coins, 0) AS coins,
        coalesce(p.offline_level, 1) AS offline_level,
        coalesce(p.offline_points, 0) AS offline_points,
        (coalesce(p.verified_account, false) OR p.verified_badge_id IS NOT NULL) AS verified_account,
        coalesce(p.verified_badge_id, CASE WHEN coalesce(p.verified_account, false) THEN 'verified_pink' ELSE '' END) AS verified_badge_id,
        coalesce(p.can_publish_posts, false) AS can_publish_posts,
        coalesce(p.can_publish_stories, true) AS can_publish_stories,
        coalesce(p.avatar_url, '') AS avatar_url,
        coalesce(p.is_blocked, false) AS is_blocked,
        CASE WHEN v_is_admin THEN coalesce(p.blocked_reason, '') ELSE '' END AS blocked_reason,
        CASE WHEN v_is_admin THEN coalesce(p.infinite_coins, false) ELSE false END AS infinite_coins,
        CASE WHEN v_is_admin THEN coalesce(p.unlimited_shop, false) ELSE false END AS unlimited_shop,
        CASE WHEN v_is_admin THEN coalesce(p.allowed_pages, '["*"]'::jsonb) ELSE '["*"]'::jsonb END AS allowed_pages,
        CASE WHEN v_is_admin THEN coalesce(p.custom_privileges, '{}'::jsonb) ELSE '{}'::jsonb END AS custom_privileges,
        coalesce(p.is_super_master, false) AS is_super_master,
        p.deleted_at,
        CASE WHEN v_is_admin THEN coalesce(p.deleted_by, '') ELSE '' END AS deleted_by,
        p.deletion_scheduled_for,
        p.created_at,
        p.updated_at,
        (NOT v_is_admin AND p.id IS DISTINCT FROM v_uid) AS pii_masked,
        (
          SELECT s.icon
            FROM public.user_inventory ui
            JOIN public.shop_items s ON s.id = ui.item_id
           WHERE ui.user_id = p.id
             AND ui.equipped = true
             AND ui.quantity > 0
             AND s.category = 'avatar'
           LIMIT 1
        ) AS shop_avatar_icon
      FROM public.profiles p
      WHERE (
        (v_is_admin AND (coalesce(p_include_deleted, false) OR p.deleted_at IS NULL))
        OR (NOT v_is_admin AND p.deleted_at IS NULL)
      )
      ORDER BY p.created_at DESC
      LIMIT 600
    ) t;

  RETURN v_rows;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_verified_account_directory()
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
  FROM (
    SELECT
      p.id,
      CASE
        WHEN public.csi_is_admin() THEN p.email
        ELSE ''
      END AS email,
      p.full_name,
      p.public_user_id,
      coalesce(p.avatar_url, '') AS avatar_url,
      coalesce(p.verified_badge_id, 'verified_pink') AS verified_badge_id,
      (
        SELECT s.icon
          FROM public.user_inventory ui
          JOIN public.shop_items s ON s.id = ui.item_id
         WHERE ui.user_id = p.id
           AND ui.equipped = true
           AND ui.quantity > 0
           AND s.category = 'avatar'
         LIMIT 1
      ) AS shop_avatar_icon
    FROM public.profiles p
    WHERE (coalesce(p.verified_account, false) = true OR p.verified_badge_id IS NOT NULL)
      AND p.deleted_at IS NULL
  ) t;
$$;

CREATE OR REPLACE FUNCTION public.get_offline_leaderboard()
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
  FROM (
    SELECT
      p.id AS user_id,
      coalesce(nullif(trim(p.full_name), ''), nullif(trim(p.public_user_id), ''), 'Jogador') AS player_name,
      coalesce(p.public_user_id, '') AS public_user_id,
      coalesce(p.avatar_url, '') AS avatar_url,
      coalesce(p.offline_level, 1) AS offline_level,
      coalesce(p.offline_points, 0) AS offline_points,
      (coalesce(p.verified_account, false) OR p.verified_badge_id IS NOT NULL) AS verified_account,
      coalesce(p.verified_badge_id, CASE WHEN coalesce(p.verified_account, false) THEN 'verified_pink' ELSE '' END) AS verified_badge_id,
      coalesce((
        SELECT s.icon
          FROM public.user_inventory ui
          JOIN public.shop_items s ON s.id = ui.item_id
         WHERE ui.user_id = p.id
           AND ui.equipped = true
           AND ui.quantity > 0
           AND s.category = 'avatar'
         LIMIT 1
      ), '') AS shop_avatar_icon
    FROM public.profiles p
    WHERE coalesce(p.offline_points, 0) > 0
      AND p.deleted_at IS NULL
      AND coalesce(p.is_blocked, false) = false
    ORDER BY p.offline_points DESC, p.offline_level DESC
    LIMIT 20
  ) t;
$$;

CREATE OR REPLACE FUNCTION public.get_public_member_profile(p_handle text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_handle text := lower(regexp_replace(trim(coalesce(p_handle, '')), '^@+', ''));
  v_prof public.profiles%ROWTYPE;
  v_uid uuid := auth.uid();
  v_followers integer := 0;
  v_following integer := 0;
  v_friends integer := 0;
  v_is_following boolean := false;
  v_f_status text := 'none';
  v_f_dir text := '';
  v_badges jsonb := '[]'::jsonb;
BEGIN
  IF v_handle = '' THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Perfil não informado.');
  END IF;

  SELECT * INTO v_prof
    FROM public.profiles
   WHERE lower(public_user_id) = v_handle
     AND deleted_at IS NULL
   LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Membro não encontrado.');
  END IF;

  SELECT count(*) INTO v_followers FROM public.member_follows WHERE following_id = v_prof.id;
  SELECT count(*) INTO v_following FROM public.member_follows WHERE follower_id = v_prof.id;
  SELECT count(*) INTO v_friends FROM public.member_friendships WHERE status = 'accepted' AND (requester_id = v_prof.id OR addressee_id = v_prof.id);

  SELECT coalesce(jsonb_agg(row_to_json(b)), '[]'::jsonb)
    INTO v_badges
    FROM (
      SELECT s.id, s.name, s.category, s.icon, s.payload, ui.equipped
        FROM public.user_inventory ui
        JOIN public.shop_items s ON s.id = ui.item_id
       WHERE ui.user_id = v_prof.id
         AND ui.quantity > 0
         AND s.category IN ('avatar', 'frame', 'title')
       ORDER BY ui.equipped DESC, s.sort_order ASC
       LIMIT 12
    ) b;

  IF v_uid IS NOT NULL AND v_uid <> v_prof.id THEN
    SELECT EXISTS(SELECT 1 FROM public.member_follows WHERE follower_id = v_uid AND following_id = v_prof.id) INTO v_is_following;
    SELECT status, CASE WHEN requester_id = v_uid THEN 'outgoing' ELSE 'incoming' END
      INTO v_f_status, v_f_dir
      FROM public.member_friendships
     WHERE (requester_id = v_uid AND addressee_id = v_prof.id)
        OR (requester_id = v_prof.id AND addressee_id = v_uid)
     LIMIT 1;
    v_f_status := coalesce(v_f_status, 'none');
    v_f_dir := coalesce(v_f_dir, '');
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'profile', jsonb_build_object(
      'id', v_prof.id,
      'full_name', coalesce(nullif(trim(v_prof.full_name), ''), v_prof.public_user_id),
      'public_user_id', v_prof.public_user_id,
      'avatar_url', coalesce(v_prof.avatar_url, ''),
      'role', public.csi_normalize_role(v_prof.role),
      'verified_account', (coalesce(v_prof.verified_account, false) OR v_prof.verified_badge_id IS NOT NULL),
      'verified_badge_id', coalesce(v_prof.verified_badge_id, CASE WHEN coalesce(v_prof.verified_account, false) THEN 'verified_pink' ELSE '' END),
      'offline_level', coalesce(v_prof.offline_level, 1),
      'offline_points', coalesce(v_prof.offline_points, 0),
      'coins', coalesce(v_prof.coins, 0),
      'achievements', coalesce(v_prof.achievements, '[]'::jsonb),
      'shop_badges', v_badges
    ),
    'followers_count', v_followers,
    'following_count', v_following,
    'friends_count', v_friends,
    'is_following', v_is_following,
    'friendship_status', v_f_status,
    'friendship_direction', v_f_dir
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_avatars_by_keys(
  p_handles text[] DEFAULT '{}',
  p_names text[] DEFAULT '{}'
)
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
  FROM (
    SELECT
      p.id,
      coalesce(p.full_name, '') AS full_name,
      coalesce(p.public_user_id, '') AS public_user_id,
      coalesce(p.avatar_url, '') AS avatar_url,
      (coalesce(p.verified_account, false) OR p.verified_badge_id IS NOT NULL) AS verified_account,
      coalesce(p.verified_badge_id, CASE WHEN coalesce(p.verified_account, false) THEN 'verified_pink' ELSE '' END) AS verified_badge_id,
      coalesce((
        SELECT s.icon
          FROM public.user_inventory ui
          JOIN public.shop_items s ON s.id = ui.item_id
         WHERE ui.user_id = p.id
           AND ui.equipped = true
           AND ui.quantity > 0
           AND s.category = 'avatar'
         LIMIT 1
      ), '') AS shop_avatar_icon
    FROM public.profiles p
    WHERE p.deleted_at IS NULL
      AND (
        (coalesce(array_length(p_handles, 1), 0) > 0 AND lower(coalesce(p.public_user_id, '')) = ANY(p_handles))
        OR (coalesce(array_length(p_names, 1), 0) > 0 AND lower(trim(coalesce(p.full_name, ''))) = ANY(p_names))
      )
    LIMIT 120
  ) t;
$$;

CREATE OR REPLACE FUNCTION public.join_room_player(
  p_pin text,
  p_player_key text,
  p_player_name text,
  p_player_class text DEFAULT 'Geral'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_pkey text := left(trim(coalesce(p_player_key, '')), 90);
  v_pname text := left(trim(coalesce(p_player_name, 'Jogador')), 80);
  v_pclass text := left(trim(coalesce(nullif(p_player_class, ''), 'Geral')), 60);
  v_uid uuid := auth.uid();
  v_caller_role text := public.csi_current_user_role();
  v_prof record;
  v_avatar_url text := '';
  v_verified boolean := false;
  v_badge_id text := '';
  v_handle text := '';
  v_shop_badge text := '';
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_players jsonb;
  v_removed jsonb;
  v_existing jsonb;
  v_player jsonb;
  v_max_students integer;
  v_active_count integer;
  v_stage integer;
  v_event_id bigint;
  v_is_school_room boolean;
BEGIN
  IF v_pin = '' OR v_pkey = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params', 'message', 'Dados inválidos para entrar na sala.');
  END IF;

  IF v_uid IS NOT NULL THEN
    SELECT is_blocked, deleted_at, role, avatar_url, verified_account, verified_badge_id, public_user_id
      INTO v_prof
      FROM public.profiles WHERE id = v_uid LIMIT 1;

    IF FOUND THEN
      IF coalesce(v_prof.is_blocked, false) OR v_prof.deleted_at IS NOT NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'account_blocked', 'message', 'Sua conta está bloqueada ou desativada.');
      END IF;
      v_avatar_url := coalesce(v_prof.avatar_url, '');
      v_verified := (coalesce(v_prof.verified_account, false) OR v_prof.verified_badge_id IS NOT NULL);
      v_badge_id := coalesce(v_prof.verified_badge_id, CASE WHEN coalesce(v_prof.verified_account, false) THEN 'verified_pink' ELSE '' END);
      v_handle := coalesce(v_prof.public_user_id, '');
    END IF;

    IF v_caller_role = 'teacher' THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'teacher_cannot_play', 'message', 'Contas de professor gerenciam turmas pelo Portal do Professor e não entram como jogador.');
    END IF;

    SELECT coalesce(s.icon, '')
      INTO v_shop_badge
      FROM public.user_inventory ui
      JOIN public.shop_items s ON s.id = ui.item_id
     WHERE ui.user_id = v_uid
       AND ui.equipped = true
       AND ui.quantity > 0
       AND s.category = 'avatar'
     LIMIT 1;
    v_shop_badge := coalesce(v_shop_badge, '');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found', 'message', 'Sala não encontrada.');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);

  IF v_room.deleted_at IS NOT NULL
     OR coalesce(v_room.admin_deleted, false)
     OR coalesce((v_state ->> 'adminDeleted')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_deleted', 'message', 'Sala indisponível.');
  END IF;

  IF (coalesce(v_room.admin_locked, false) OR coalesce((v_state ->> 'adminLocked')::boolean, false))
     AND NOT public.csi_can_lock_room() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_locked', 'message', 'Sala bloqueada para manutenção.');
  END IF;

  IF coalesce(v_room.closed, false)
     OR coalesce((v_state ->> 'closed')::boolean, false)
     OR coalesce((v_state ->> 'ended')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_closed', 'message', 'A sala está encerrada no momento.');
  END IF;

  v_is_school_room := public.csi_is_school_room_row(v_room);

  IF v_uid IS NULL AND NOT v_is_school_room THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'auth_required',
      'message', 'As salas online exigem uma conta conectada. Faça login para entrar.'
    );
  END IF;

  v_removed := coalesce(v_state -> 'removedPlayers', '{}'::jsonb);
  v_players := coalesce(v_state -> 'players', '{}'::jsonb);
  v_existing := v_players -> v_pkey;

  IF (v_removed ? v_pkey)
     OR coalesce((v_existing ->> 'removedFromRoom')::boolean, false)
     OR (v_uid IS NOT NULL AND (v_removed ? (v_uid::text))) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'removed_from_room',
      'message', 'Você foi removido desta sala pelo responsável.'
    );
  END IF;

  IF v_existing IS NOT NULL
     AND coalesce(v_existing ->> 'userId', '') <> ''
     AND (v_uid IS NULL OR v_uid::text <> (v_existing ->> 'userId')) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'key_conflict',
      'message', 'Este apelido já pertence a outro jogador conectado nesta sala.'
    );
  END IF;

  IF coalesce((v_state ->> 'entriesLocked')::boolean, false) AND v_existing IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'entries_locked', 'message', 'Sala fechada para novas entradas.');
  END IF;

  v_max_students := coalesce(
    nullif((v_state ->> 'maxStudents')::integer, 0),
    nullif(v_room.max_players, 0),
    CASE WHEN NOT v_is_school_room THEN 50 ELSE 0 END
  );

  IF v_max_students > 0 AND v_existing IS NULL THEN
    SELECT count(*)
      INTO v_active_count
      FROM jsonb_each(v_players) kv
     WHERE NOT coalesce((kv.value ->> 'removedFromRoom')::boolean, false);

    IF v_active_count >= v_max_students THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'room_full', 'message', 'Limite de jogadores da sala atingido.');
    END IF;
  END IF;

  IF v_existing IS NULL THEN
    v_player := jsonb_build_object(
      'key', v_pkey,
      'name', v_pname,
      'cls', v_pclass,
      'userId', CASE WHEN v_uid IS NOT NULL THEN v_uid::text ELSE NULL END,
      'publicUserId', v_handle,
      'avatarUrl', v_avatar_url,
      'verifiedAccount', v_verified,
      'verifiedBadgeId', v_badge_id,
      'shopAvatarIcon', v_shop_badge,
      'stageScore', 0,
      'score', 0,
      'words', '[]'::jsonb,
      'mathSolved', 0,
      'eliminated', false,
      'eliminatedPermanent', false,
      'removedFromRoom', false,
      'penaltyUntilMs', 0
    );
  ELSE
    v_player := v_existing || jsonb_build_object(
      'key', v_pkey,
      'name', coalesce(nullif(v_pname, ''), v_existing ->> 'name'),
      'cls', coalesce(nullif(v_pclass, ''), v_existing ->> 'cls'),
      'userId', coalesce(nullif(v_existing ->> 'userId', ''), CASE WHEN v_uid IS NOT NULL THEN v_uid::text ELSE NULL END),
      'publicUserId', CASE WHEN v_handle <> '' THEN v_handle ELSE coalesce(v_existing ->> 'publicUserId', '') END,
      'avatarUrl', CASE WHEN v_uid IS NOT NULL THEN v_avatar_url ELSE coalesce(v_existing ->> 'avatarUrl', '') END,
      'verifiedAccount', CASE WHEN v_uid IS NOT NULL THEN v_verified ELSE coalesce((v_existing ->> 'verifiedAccount')::boolean, false) END,
      'verifiedBadgeId', CASE WHEN v_uid IS NOT NULL THEN v_badge_id ELSE coalesce(v_existing ->> 'verifiedBadgeId', '') END,
      'shopAvatarIcon', CASE WHEN v_uid IS NOT NULL THEN v_shop_badge ELSE coalesce(v_existing ->> 'shopAvatarIcon', '') END,
      'removedFromRoom', false
    );
  END IF;

  v_players := jsonb_set(v_players, ARRAY[v_pkey], v_player, true);
  v_state := jsonb_set(v_state, '{players}', v_players, true);
  v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, player_class, word, points
  )
  VALUES (
    upper(v_room.pin), v_stage, 'JOIN', v_pkey,
    coalesce(v_player ->> 'name', v_pname),
    coalesce(v_player ->> 'cls', v_pclass),
    NULL, 0
  )
  RETURNING id INTO v_event_id;

  RETURN jsonb_build_object(
    'ok', true,
    'player', v_player,
    'state', v_state,
    'event_id', v_event_id
  );
END;
$$;

-- Permissões estritas nas funções novas e atualizadas
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND p.proname IN (
         'admin_upsert_verification_badge',
         'admin_delete_verification_badge',
         'admin_set_account_verified',
         'admin_manage_member_full',
         'admin_update_member_profile',
         'admin_create_account_full',
         'admin_list_members_masked'
       )
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon', r.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', r.sig);
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION public.csi_sanitize_badge_svg(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_verification_badges_catalog() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_verified_account_directory() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_offline_leaderboard() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_member_profile(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_avatars_by_keys(text[], text[]) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.join_room_player(text, text, text, text) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
