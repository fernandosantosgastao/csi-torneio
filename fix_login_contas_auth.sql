-- =============================================================================
-- Educação SP • CSI Torneio
-- fix_login_contas_auth.sql (v164)
-- Reparo Completo de Autenticação (Supabase GoTrue / auth.users / auth.identities)
-- Corrige erro "Invalid login credentials / E-mail ou senha incorretos / Database error"
-- =============================================================================

-- 1. Função auxiliar interna para sanear registro de usuário no auth.users + auth.identities
CREATE OR REPLACE FUNCTION public.csi_repair_auth_user_record(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_email text;
  v_is_blocked boolean := false;
  v_prof_deleted timestamptz := NULL;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  SELECT lower(trim(u.email))
    INTO v_email
    FROM auth.users u
   WHERE u.id = p_user_id;

  IF v_email IS NULL OR v_email = '' THEN
    RETURN;
  END IF;

  SELECT coalesce(p.is_blocked, false), p.deleted_at
    INTO v_is_blocked, v_prof_deleted
    FROM public.profiles p
   WHERE p.id = p_user_id;

  -- Normaliza colunas obrigatórias que o GoTrue v2 exige como string vazia '' (nunca NULL)
  UPDATE auth.users
     SET instance_id = coalesce(instance_id, '00000000-0000-0000-0000-000000000000'::uuid),
         aud = 'authenticated',
         role = 'authenticated',
         email = v_email,
         email_confirmed_at = coalesce(email_confirmed_at, now()),
         confirmation_token = coalesce(confirmation_token, ''),
         recovery_token = coalesce(recovery_token, ''),
         email_change_token_new = coalesce(email_change_token_new, ''),
         email_change = coalesce(email_change, ''),
         raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"provider":"email","providers":["email"]}'::jsonb,
         banned_until = CASE WHEN coalesce(v_is_blocked, false) THEN '2099-12-31 23:59:59+00'::timestamptz ELSE NULL END,
         deleted_at = CASE WHEN v_prof_deleted IS NOT NULL THEN deleted_at ELSE NULL END,
         updated_at = now()
   WHERE id = p_user_id;

  -- Colunas extras presentes no GoTrue v2 recente (executadas dinamicamente com segurança)
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'auth' AND table_name = 'users' AND column_name = 'email_change_token_current') THEN
    EXECUTE 'UPDATE auth.users SET email_change_token_current = coalesce(email_change_token_current, '''') WHERE id = $1' USING p_user_id;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'auth' AND table_name = 'users' AND column_name = 'reauthentication_token') THEN
    EXECUTE 'UPDATE auth.users SET reauthentication_token = coalesce(reauthentication_token, '''') WHERE id = $1' USING p_user_id;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'auth' AND table_name = 'users' AND column_name = 'phone_change') THEN
    EXECUTE 'UPDATE auth.users SET phone_change = coalesce(phone_change, '''') WHERE id = $1' USING p_user_id;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'auth' AND table_name = 'users' AND column_name = 'phone_change_token') THEN
    EXECUTE 'UPDATE auth.users SET phone_change_token = coalesce(phone_change_token, '''') WHERE id = $1' USING p_user_id;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'auth' AND table_name = 'users' AND column_name = 'is_sso_user') THEN
    EXECUTE 'UPDATE auth.users SET is_sso_user = coalesce(is_sso_user, false) WHERE id = $1' USING p_user_id;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'auth' AND table_name = 'users' AND column_name = 'is_anonymous') THEN
    EXECUTE 'UPDATE auth.users SET is_anonymous = coalesce(is_anonymous, false) WHERE id = $1' USING p_user_id;
  END IF;

  -- Sincroniza ou recria o vínculo obrigatório em auth.identities (provider = 'email')
  IF EXISTS (SELECT 1 FROM auth.identities WHERE user_id = p_user_id AND provider = 'email') THEN
    UPDATE auth.identities
       SET provider_id = coalesce(nullif(provider_id, ''), p_user_id::text),
           identity_data = coalesce(identity_data, '{}'::jsonb) || jsonb_build_object(
             'sub', p_user_id::text,
             'email', v_email,
             'email_verified', true,
             'phone_verified', false
           ),
           updated_at = now()
     WHERE user_id = p_user_id
       AND provider = 'email';
  ELSE
    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(),
      p_user_id,
      jsonb_build_object(
        'sub', p_user_id::text,
        'email', v_email,
        'email_verified', true,
        'phone_verified', false
      ),
      'email',
      p_user_id::text,
      now(),
      now(),
      now()
    )
    ON CONFLICT DO NOTHING;
  END IF;
END;
$$;

-- 2. Executa o reparo imediato em TODAS as contas existentes no banco!
DO $$
DECLARE
  r record;
BEGIN
  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  -- Garante que toda conta em auth.users tenha linha correspondente em public.profiles
  INSERT INTO public.profiles (
    id, email, full_name, role, verified_teacher, subscription_status, member_status, created_at, updated_at
  )
  SELECT
    u.id,
    lower(trim(u.email)),
    coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(lower(trim(u.email)), '@', 1)),
    public.csi_normalize_role(coalesce(u.raw_user_meta_data ->> 'role', 'user')),
    false,
    'active',
    'active',
    coalesce(u.created_at, now()),
    now()
  FROM auth.users u
  WHERE u.email IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id)
  ON CONFLICT (id) DO NOTHING;

  -- Repara todas as contas existentes em auth.users + auth.identities
  FOR r IN SELECT id FROM auth.users WHERE email IS NOT NULL LOOP
    PERFORM public.csi_repair_auth_user_record(r.id);
  END LOOP;
END;
$$;

-- 3. Atualiza admin_set_member_password para usar bcrypt custo 10 (padrão GoTrue) + reparar conta automaticamente
CREATE OR REPLACE FUNCTION public.admin_set_member_password(
  p_target_id uuid,
  p_new_password text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_clean_pass text := coalesce(p_new_password, '');
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  IF length(v_clean_pass) < 6 THEN
    RAISE EXCEPTION 'A senha deve ter pelo menos 6 caracteres.';
  END IF;

  PERFORM public.csi_repair_auth_user_record(p_target_id);

  UPDATE auth.users
     SET encrypted_password = extensions.crypt(v_clean_pass, extensions.gen_salt('bf', 10)),
         email_confirmed_at = coalesce(email_confirmed_at, now()),
         recovery_token = '',
         confirmation_token = '',
         updated_at = now()
   WHERE id = p_target_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Usuário não encontrado em auth.users.';
  END IF;

  RETURN jsonb_build_object('ok', true, 'id', p_target_id);
END;
$$;

-- 4. Função utilitária direta para o SQL Editor (permite redefinir qualquer senha direto no SQL se você estiver sem sessão)
CREATE OR REPLACE FUNCTION public.sql_force_reset_password(
  p_email text,
  p_new_password text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_email text := lower(trim(coalesce(p_email, '')));
  v_uid uuid;
BEGIN
  IF current_user NOT IN ('postgres', 'supabase_admin', 'service_role') AND NOT public.csi_is_admin() THEN
    RAISE EXCEPTION 'Apenas o Administrador ou o SQL Editor podem executar esta função.';
  END IF;

  IF length(coalesce(p_new_password, '')) < 6 THEN
    RAISE EXCEPTION 'A nova senha deve ter no mínimo 6 caracteres.';
  END IF;

  SELECT id INTO v_uid
    FROM auth.users
   WHERE lower(trim(email)) = v_email
   LIMIT 1;

  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Nenhuma conta encontrada em auth.users com o e-mail: %', v_email;
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET is_blocked = false,
         deleted_at = NULL,
         member_status = 'active',
         updated_at = now()
   WHERE id = v_uid;

  PERFORM public.csi_repair_auth_user_record(v_uid);

  UPDATE auth.users
     SET encrypted_password = extensions.crypt(p_new_password, extensions.gen_salt('bf', 10)),
         email_confirmed_at = coalesce(email_confirmed_at, now()),
         banned_until = NULL,
         deleted_at = NULL,
         recovery_token = '',
         confirmation_token = '',
         updated_at = now()
   WHERE id = v_uid;

  RETURN jsonb_build_object('ok', true, 'user_id', v_uid, 'email', v_email, 'message', 'Senha redefinida e conta reparada com sucesso!');
END;
$$;

-- 5. Atualiza admin_manage_member_full e admin_create_account_full para manter auth.users e auth.identities 100% íntegros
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
SET search_path = public, auth, extensions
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

  PERFORM public.csi_repair_auth_user_record(p_target_id);

  RETURN jsonb_build_object(
    'ok', true,
    'id', p_target_id,
    'verified_account', v_final_verified,
    'verified_badge_id', coalesce(v_final_badge, '')
  );
END;
$$;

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

  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(trim(email)) = v_email) THEN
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
    extensions.crypt(p_password, extensions.gen_salt('bf', 10)),
    v_now,
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', coalesce(trim(p_full_name), v_email), 'role', v_role),
    v_now, v_now, '', '', '', ''
  );

  PERFORM public.csi_repair_auth_user_record(v_uid);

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

REVOKE EXECUTE ON FUNCTION public.csi_repair_auth_user_record(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.sql_force_reset_password(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sql_force_reset_password(text, text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_set_member_password(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_member_password(uuid, text) TO authenticated;

NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- OPCIONAL: Se você quiser definir agora mesmo uma nova senha para sua conta
-- direto aqui no SQL Editor, descomente a linha abaixo trocando e-mail e senha:
-- SELECT public.sql_force_reset_password('fernandosantosgastao@gmail.com', 'SuaNovaSenhaAqui123');
-- =============================================================================
