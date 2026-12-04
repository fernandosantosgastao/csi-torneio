-- =============================================================================
-- Educação SP • CSI Torneio
-- update_v170_multi_selos_verificacao.sql (inclui v171: Selos em SVG ou PNG + Múltiplos Selos)
-- Múltiplos Selos por Pessoa + Quantidade Visível ao Lado do Nome + Suporte a SVG e PNG
-- =============================================================================

-- 0. Atualiza validador/sanitizador para aceitar TANTO SVG seguro QUANTO PNG/WebP (Data URL ou HTTPS)
CREATE OR REPLACE FUNCTION public.csi_sanitize_badge_svg(p_svg text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  v_raw text := trim(coalesce(p_svg, ''));
  v_compact text;
  v_svg text;
  v_tag text;
BEGIN
  IF v_raw = '' THEN
    RAISE EXCEPTION 'O conteúdo do selo (SVG ou PNG) não pode estar vazio.';
  END IF;

  IF length(v_raw) > 262144 THEN
    RAISE EXCEPTION 'O arquivo do selo excede o limite máximo permitido (256 KB). Use a conversão automática para PNG leve no painel.';
  END IF;

  -- Caso 1: Data URL de imagem raster segura (PNG, WebP ou JPEG base64)
  IF v_raw ~* '^data:image/(png|webp|jpeg|jpg);base64,' THEN
    v_compact := regexp_replace(v_raw, '[[:space:]]+', '', 'g');
    IF v_compact !~* '^data:image/(png|webp|jpeg|jpg);base64,[A-Za-z0-9+/=]+$' THEN
      RAISE EXCEPTION 'Imagem PNG/WebP em formato Base64 inválido.';
    END IF;
    RETURN v_compact;
  END IF;

  -- Caso 2: URL pública segura de imagem PNG/WebP (ex.: Supabase Storage ou /icons/)
  IF v_raw ~* '^(https://[a-zA-Z0-9._/-]+\.(png|webp|jpg|jpeg)(\?[a-zA-Z0-9=&_.-]+)?|/(icons|logos)/[a-zA-Z0-9._/-]+\.(png|webp|svg)(\?[a-zA-Z0-9=&_.-]+)?)$' THEN
    RETURN v_raw;
  END IF;

  -- Caso 3: Código vetorial <svg>...</svg> sanitizado contra XSS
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
    RAISE EXCEPTION 'Formato inválido. Envie um arquivo .PNG transparente ou um código <svg>...</svg> válido.';
  END IF;

  RETURN v_svg;
END;
$$;

-- 1. Novas colunas em profiles, platform_config, site_posts e site_post_comments
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS verified_badge_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS max_visible_badges integer DEFAULT NULL;

ALTER TABLE public.platform_config
  ADD COLUMN IF NOT EXISTS max_visible_badges_default integer NOT NULL DEFAULT 3;

ALTER TABLE public.site_posts
  ADD COLUMN IF NOT EXISTS author_badge_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS author_max_badges integer DEFAULT NULL;

ALTER TABLE public.site_post_comments
  ADD COLUMN IF NOT EXISTS author_badge_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS author_max_badges integer DEFAULT NULL;

-- 2. Migração automática dos selos únicos existentes para a lista ordenada verified_badge_ids
DO $$
BEGIN
  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET verified_badge_ids = jsonb_build_array(
           coalesce(nullif(trim(verified_badge_id), ''), 'verified_pink')
         )
   WHERE (coalesce(verified_account, false) = true OR nullif(trim(coalesce(verified_badge_id, '')), '') IS NOT NULL)
     AND (
       verified_badge_ids IS NULL
       OR jsonb_typeof(verified_badge_ids) <> 'array'
       OR jsonb_array_length(verified_badge_ids) = 0
     );
END;
$$;

-- 3. Função auxiliar para validar, limpar e remover duplicatas preservando a ordem escolhida pelo Admin
CREATE OR REPLACE FUNCTION public.csi_normalize_badge_ids(
  p_badge_ids jsonb DEFAULT NULL,
  p_fallback_single text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb := '[]'::jsonb;
  v_seen text[] := '{}'::text[];
  v_item text;
  v_single text := lower(trim(coalesce(p_fallback_single, '')));
BEGIN
  IF p_badge_ids IS NOT NULL AND jsonb_typeof(p_badge_ids) = 'array' THEN
    FOR v_item IN
      SELECT lower(trim(value))
      FROM jsonb_array_elements_text(p_badge_ids)
    LOOP
      IF v_item <> ''
         AND v_item NOT IN ('none', 'null', 'nenhum')
         AND NOT (v_item = ANY(v_seen))
         AND EXISTS (SELECT 1 FROM public.verification_badges b WHERE b.id = v_item)
      THEN
        v_seen := array_append(v_seen, v_item);
        v_result := v_result || to_jsonb(v_item);
      END IF;
    END LOOP;
  ELSIF v_single <> '' AND v_single NOT IN ('none', 'null', 'nenhum') THEN
    IF EXISTS (SELECT 1 FROM public.verification_badges b WHERE b.id = v_single) THEN
      v_result := jsonb_build_array(v_single);
    END IF;
  END IF;

  RETURN v_result;
END;
$$;

-- 4. Proteção na Trigger de Perfil: somente Admin pode alterar verified_badge_ids e max_visible_badges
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
      NEW.verified_badge_ids := '[]'::jsonb;
      NEW.max_visible_badges := NULL;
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
      NEW.verified_badge_ids := OLD.verified_badge_ids;
      NEW.max_visible_badges := OLD.max_visible_badges;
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

-- 5. RPCs de Atribuição de Múltiplos Selos + Quantidade Visível ao Lado do Nome (Por Pessoa e Global)
CREATE OR REPLACE FUNCTION public.admin_set_global_max_visible_badges(
  p_max_visible integer DEFAULT 3
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_max integer := least(99, greatest(0, coalesce(p_max_visible, 3)));
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas o Administrador pode alterar o limite padrão de selos.');
  END IF;

  INSERT INTO public.platform_config (id, max_visible_badges_default, updated_at)
  VALUES ('global', v_max, now())
  ON CONFLICT (id) DO UPDATE
    SET max_visible_badges_default = v_max,
        updated_at = now();

  PERFORM public.csi_log_mod_audit(
    'ADMIN_SET_GLOBAL_MAX_BADGES',
    NULL,
    jsonb_build_object('max_visible_badges_default', v_max)
  );

  RETURN jsonb_build_object('ok', true, 'max_visible_badges_default', v_max);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_user_verification_badges(
  p_target_user_id uuid,
  p_badge_ids jsonb DEFAULT '[]'::jsonb,
  p_max_visible_badges integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_target public.profiles%ROWTYPE;
  v_norm_ids jsonb;
  v_primary_id text := NULL;
  v_verified boolean := false;
  v_max_vis integer := NULL;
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

  v_norm_ids := public.csi_normalize_badge_ids(coalesce(p_badge_ids, '[]'::jsonb), NULL);
  IF jsonb_array_length(v_norm_ids) > 0 THEN
    v_verified := true;
    v_primary_id := v_norm_ids ->> 0;
  END IF;

  IF p_max_visible_badges IS NOT NULL AND p_max_visible_badges >= 0 THEN
    v_max_vis := least(99, p_max_visible_badges);
  ELSE
    v_max_vis := NULL;
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET verified_account = v_verified,
         verified_badge_id = v_primary_id,
         verified_badge_ids = v_norm_ids,
         max_visible_badges = v_max_vis,
         updated_at = now()
   WHERE id = p_target_user_id;

  PERFORM public.csi_log_mod_audit(
    'ADMIN_SET_USER_MULTI_BADGES',
    NULL,
    jsonb_build_object(
      'target_id', p_target_user_id,
      'verified_badge_ids', v_norm_ids,
      'max_visible_badges', v_max_vis
    )
  );

  RETURN jsonb_build_object(
    'ok', true,
    'target_id', p_target_user_id,
    'verified_account', v_verified,
    'verified_badge_id', coalesce(v_primary_id, ''),
    'verified_badge_ids', v_norm_ids,
    'max_visible_badges', v_max_vis
  );
END;
$$;

-- Mantém compatibilidade com chamadas antigas de admin_set_account_verified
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
  v_clean text := lower(trim(coalesce(p_badge_id, '')));
  v_existing_max integer;
  v_arr jsonb := '[]'::jsonb;
BEGIN
  SELECT max_visible_badges INTO v_existing_max FROM public.profiles WHERE id = p_target_user_id;
  IF coalesce(p_verified, true) = true AND v_clean NOT IN ('none', 'null', 'nenhum') THEN
    IF v_clean = '' THEN
      v_clean := 'verified_pink';
    END IF;
    v_arr := jsonb_build_array(v_clean);
  END IF;
  RETURN public.admin_set_user_verification_badges(p_target_user_id, v_arr, v_existing_max);
END;
$$;

-- Atualiza exclusão de selo do catálogo para remover também de verified_badge_ids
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

  WITH cleaned AS (
    SELECT
      p.id,
      coalesce(
        (
          SELECT jsonb_agg(elem)
          FROM jsonb_array_elements_text(coalesce(p.verified_badge_ids, '[]'::jsonb)) elem
          WHERE lower(trim(elem)) <> v_id
        ),
        '[]'::jsonb
      ) AS next_ids
    FROM public.profiles p
    WHERE p.verified_badge_id = v_id
       OR EXISTS (
         SELECT 1
         FROM jsonb_array_elements_text(coalesce(p.verified_badge_ids, '[]'::jsonb)) e
         WHERE lower(trim(e)) = v_id
       )
  )
  UPDATE public.profiles p
     SET verified_badge_ids = c.next_ids,
         verified_badge_id = CASE WHEN jsonb_array_length(c.next_ids) > 0 THEN c.next_ids ->> 0 ELSE NULL END,
         verified_account = (jsonb_array_length(c.next_ids) > 0),
         updated_at = now()
    FROM cleaned c
   WHERE p.id = c.id;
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

-- Atualiza contagem no catálogo considerando múltiplos selos por pessoa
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
          SELECT count(*)::integer
          FROM public.profiles p
          WHERE p.deleted_at IS NULL
            AND (
              p.verified_badge_id = b.id
              OR EXISTS (
                SELECT 1
                FROM jsonb_array_elements_text(coalesce(p.verified_badge_ids, '[]'::jsonb)) e
                WHERE lower(trim(e)) = b.id
              )
            )
        )
        ELSE 0
      END AS assigned_count
    FROM public.verification_badges b
    ORDER BY b.sort_order ASC, b.created_at ASC
  ) t;
$$;

-- 6. Atualização de admin_manage_member_full e admin_create_account_full com suporte a múltiplos selos
DROP FUNCTION IF EXISTS public.admin_manage_member_full(uuid, text, text, text, integer, boolean, boolean, boolean, text, boolean, boolean, jsonb, jsonb, text);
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
  p_verified_badge_id text DEFAULT NULL,
  p_verified_badge_ids jsonb DEFAULT NULL,
  p_max_visible_badges integer DEFAULT NULL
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
  v_norm_ids jsonb := '[]'::jsonb;
  v_final_verified boolean := false;
  v_final_badge text := NULL;
  v_max_vis integer := NULL;
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  IF v_is_target_master THEN
    v_norm_role := 'admin';
    p_is_blocked := false;
  END IF;

  IF p_verified_badge_ids IS NOT NULL THEN
    v_norm_ids := public.csi_normalize_badge_ids(p_verified_badge_ids, p_verified_badge_id);
  ELSIF p_verified_badge_id IS NOT NULL THEN
    v_norm_ids := public.csi_normalize_badge_ids(NULL, p_verified_badge_id);
  ELSIF coalesce(p_is_verified, false) THEN
    SELECT public.csi_normalize_badge_ids(verified_badge_ids, coalesce(nullif(verified_badge_id, ''), 'verified_pink'))
      INTO v_norm_ids
      FROM public.profiles
     WHERE id = p_target_id;
  END IF;

  IF jsonb_array_length(v_norm_ids) > 0 THEN
    v_final_verified := true;
    v_final_badge := v_norm_ids ->> 0;
  END IF;

  IF p_max_visible_badges IS NOT NULL AND p_max_visible_badges >= 0 THEN
    v_max_vis := least(99, p_max_visible_badges);
  ELSE
    v_max_vis := NULL;
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET full_name = coalesce(nullif(trim(p_full_name), ''), full_name),
         email = coalesce(nullif(v_clean_email, ''), email),
         role = v_norm_role,
         coins = greatest(0, coalesce(p_coins, 0)),
         verified_account = v_final_verified,
         verified_badge_id = v_final_badge,
         verified_badge_ids = v_norm_ids,
         max_visible_badges = v_max_vis,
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
    'verified_badge_id', coalesce(v_final_badge, ''),
    'verified_badge_ids', v_norm_ids,
    'max_visible_badges', v_max_vis
  );
END;
$$;

DROP FUNCTION IF EXISTS public.admin_create_account_full(text, text, text, text, boolean, integer, boolean, boolean, boolean, jsonb, jsonb, text);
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
  p_verified_badge_id text DEFAULT NULL,
  p_verified_badge_ids jsonb DEFAULT NULL,
  p_max_visible_badges integer DEFAULT NULL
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
  v_norm_ids jsonb := '[]'::jsonb;
  v_final_verified boolean := false;
  v_final_badge text := NULL;
  v_max_vis integer := NULL;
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

  v_norm_ids := public.csi_normalize_badge_ids(
    p_verified_badge_ids,
    coalesce(nullif(trim(coalesce(p_verified_badge_id, '')), ''), CASE WHEN coalesce(p_is_verified, false) THEN 'verified_pink' ELSE NULL END)
  );

  IF jsonb_array_length(v_norm_ids) > 0 THEN
    v_final_verified := true;
    v_final_badge := v_norm_ids ->> 0;
  END IF;

  IF p_max_visible_badges IS NOT NULL AND p_max_visible_badges >= 0 THEN
    v_max_vis := least(99, p_max_visible_badges);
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
    verified_badge_ids, max_visible_badges,
    infinite_coins, unlimited_shop, allowed_pages, custom_privileges, is_blocked, is_super_master
  ) VALUES (
    v_uid, v_email,
    coalesce(nullif(trim(p_full_name), ''), v_email),
    v_role,
    greatest(0, coalesce(p_coins, 0)),
    v_final_verified,
    v_final_badge,
    v_norm_ids,
    v_max_vis,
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
    verified_badge_ids = EXCLUDED.verified_badge_ids,
    max_visible_badges = EXCLUDED.max_visible_badges,
    infinite_coins = EXCLUDED.infinite_coins,
    unlimited_shop = EXCLUDED.unlimited_shop,
    allowed_pages = EXCLUDED.allowed_pages,
    custom_privileges = EXCLUDED.custom_privileges,
    is_blocked = false,
    is_super_master = false;

  RETURN jsonb_build_object(
    'ok', true,
    'id', v_uid,
    'email', v_email,
    'role', v_role,
    'verified_badge_id', coalesce(v_final_badge, ''),
    'verified_badge_ids', v_norm_ids,
    'max_visible_badges', v_max_vis
  );
END;
$$;

-- 7. Atualização das RPCs de Listagem, Diretório, Rankings, Perfil Público e Salas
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
        (coalesce(p.verified_account, false) OR p.verified_badge_id IS NOT NULL OR jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0) AS verified_account,
        coalesce(p.verified_badge_id, CASE WHEN jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0 THEN p.verified_badge_ids ->> 0 WHEN coalesce(p.verified_account, false) THEN 'verified_pink' ELSE '' END) AS verified_badge_id,
        CASE
          WHEN jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0 THEN p.verified_badge_ids
          WHEN p.verified_badge_id IS NOT NULL AND trim(p.verified_badge_id) <> '' THEN jsonb_build_array(p.verified_badge_id)
          WHEN coalesce(p.verified_account, false) THEN '["verified_pink"]'::jsonb
          ELSE '[]'::jsonb
        END AS verified_badge_ids,
        p.max_visible_badges,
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
      coalesce(p.verified_badge_id, CASE WHEN jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0 THEN p.verified_badge_ids ->> 0 ELSE 'verified_pink' END) AS verified_badge_id,
      CASE
        WHEN jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0 THEN p.verified_badge_ids
        WHEN p.verified_badge_id IS NOT NULL AND trim(p.verified_badge_id) <> '' THEN jsonb_build_array(p.verified_badge_id)
        ELSE '["verified_pink"]'::jsonb
      END AS verified_badge_ids,
      p.max_visible_badges,
      (SELECT coalesce(max_visible_badges_default, 3) FROM public.platform_config WHERE id = 'global' LIMIT 1) AS global_max_visible_badges,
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
      coalesce(p.verified_account, false) = true
      OR p.verified_badge_id IS NOT NULL
      OR jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0
    )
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
      (coalesce(p.verified_account, false) OR p.verified_badge_id IS NOT NULL OR jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0) AS verified_account,
      coalesce(p.verified_badge_id, CASE WHEN jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0 THEN p.verified_badge_ids ->> 0 WHEN coalesce(p.verified_account, false) THEN 'verified_pink' ELSE '' END) AS verified_badge_id,
      CASE
        WHEN jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0 THEN p.verified_badge_ids
        WHEN p.verified_badge_id IS NOT NULL AND trim(p.verified_badge_id) <> '' THEN jsonb_build_array(p.verified_badge_id)
        WHEN coalesce(p.verified_account, false) THEN '["verified_pink"]'::jsonb
        ELSE '[]'::jsonb
      END AS verified_badge_ids,
      p.max_visible_badges,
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
  v_ver_ids jsonb := '[]'::jsonb;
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

  IF jsonb_array_length(coalesce(v_prof.verified_badge_ids, '[]'::jsonb)) > 0 THEN
    v_ver_ids := v_prof.verified_badge_ids;
  ELSIF v_prof.verified_badge_id IS NOT NULL AND trim(v_prof.verified_badge_id) <> '' THEN
    v_ver_ids := jsonb_build_array(v_prof.verified_badge_id);
  ELSIF coalesce(v_prof.verified_account, false) THEN
    v_ver_ids := '["verified_pink"]'::jsonb;
  END IF;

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
      'verified_account', (jsonb_array_length(v_ver_ids) > 0),
      'verified_badge_id', coalesce(v_ver_ids ->> 0, ''),
      'verified_badge_ids', v_ver_ids,
      'max_visible_badges', v_prof.max_visible_badges,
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
      (coalesce(p.verified_account, false) OR p.verified_badge_id IS NOT NULL OR jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0) AS verified_account,
      coalesce(p.verified_badge_id, CASE WHEN jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0 THEN p.verified_badge_ids ->> 0 WHEN coalesce(p.verified_account, false) THEN 'verified_pink' ELSE '' END) AS verified_badge_id,
      CASE
        WHEN jsonb_array_length(coalesce(p.verified_badge_ids, '[]'::jsonb)) > 0 THEN p.verified_badge_ids
        WHEN p.verified_badge_id IS NOT NULL AND trim(p.verified_badge_id) <> '' THEN jsonb_build_array(p.verified_badge_id)
        WHEN coalesce(p.verified_account, false) THEN '["verified_pink"]'::jsonb
        ELSE '[]'::jsonb
      END AS verified_badge_ids,
      p.max_visible_badges,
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
  v_badge_ids jsonb := '[]'::jsonb;
  v_max_badges integer := NULL;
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
    SELECT is_blocked, deleted_at, role, avatar_url, verified_account, verified_badge_id, verified_badge_ids, max_visible_badges, public_user_id
      INTO v_prof
      FROM public.profiles WHERE id = v_uid LIMIT 1;

    IF FOUND THEN
      IF coalesce(v_prof.is_blocked, false) OR v_prof.deleted_at IS NOT NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'account_blocked', 'message', 'Sua conta está bloqueada ou desativada.');
      END IF;
      v_avatar_url := coalesce(v_prof.avatar_url, '');
      IF jsonb_array_length(coalesce(v_prof.verified_badge_ids, '[]'::jsonb)) > 0 THEN
        v_badge_ids := v_prof.verified_badge_ids;
      ELSIF v_prof.verified_badge_id IS NOT NULL AND trim(v_prof.verified_badge_id) <> '' THEN
        v_badge_ids := jsonb_build_array(v_prof.verified_badge_id);
      ELSIF coalesce(v_prof.verified_account, false) THEN
        v_badge_ids := '["verified_pink"]'::jsonb;
      END IF;
      v_verified := (jsonb_array_length(v_badge_ids) > 0);
      v_badge_id := coalesce(v_badge_ids ->> 0, '');
      v_max_badges := v_prof.max_visible_badges;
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
      'verifiedBadgeIds', v_badge_ids,
      'maxVisibleBadges', v_max_badges,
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
      'verifiedBadgeIds', CASE WHEN v_uid IS NOT NULL THEN v_badge_ids ELSE coalesce(v_existing -> 'verifiedBadgeIds', '[]'::jsonb) END,
      'maxVisibleBadges', CASE WHEN v_uid IS NOT NULL THEN v_max_badges ELSE nullif(v_existing ->> 'maxVisibleBadges', '')::integer END,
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

-- Permissões estritas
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
         'admin_set_global_max_visible_badges',
         'admin_set_user_verification_badges',
         'admin_set_account_verified',
         'admin_delete_verification_badge',
         'admin_manage_member_full',
         'admin_create_account_full',
         'admin_list_members_masked'
       )
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon', r.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', r.sig);
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION public.csi_normalize_badge_ids(jsonb, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_verification_badges_catalog() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_verified_account_directory() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_offline_leaderboard() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_member_profile(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_avatars_by_keys(text[], text[]) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.join_room_player(text, text, text, text) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
