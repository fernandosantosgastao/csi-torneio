-- =============================================================================
-- Educação SP • CSI Torneio — Central Super Admin de Membros & Contas (v145)
-- Execute este script no SQL Editor do Supabase.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS verified_account boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS can_publish_posts boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_blocked boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS blocked_reason text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS infinite_coins boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS unlimited_shop boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS allowed_pages jsonb NOT NULL DEFAULT '["*"]'::jsonb,
  ADD COLUMN IF NOT EXISTS custom_privileges jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS is_super_master boolean NOT NULL DEFAULT false;

-- Proteger definitivamente a conta Super Admin Master
UPDATE public.profiles
SET is_super_master = true, role = 'admin', is_blocked = false
WHERE lower(coalesce(email, '')) = 'fernandosantosgastao@gmail.com';

-- Helper interno: verifica se chamador é admin ou super master
CREATE OR REPLACE FUNCTION public.csi_is_caller_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND (
        is_super_master = true
        OR lower(coalesce(role, '')) IN ('admin', 'administrador')
        OR lower(coalesce(email, '')) = 'fernandosantosgastao@gmail.com'
      )
  );
$$;

-- Helper interno: protege o Super Admin Master contra alterações de terceiros
CREATE OR REPLACE FUNCTION public.csi_assert_can_modify_target(p_target_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_target_master boolean := false;
  v_caller_master boolean := false;
BEGIN
  IF NOT public.csi_is_caller_admin() THEN
    RAISE EXCEPTION 'Apenas administradores têm permissão para esta ação.';
  END IF;

  SELECT (is_super_master = true OR lower(coalesce(email, '')) = 'fernandosantosgastao@gmail.com')
  INTO v_target_master
  FROM public.profiles
  WHERE id = p_target_id;

  SELECT (is_super_master = true OR lower(coalesce(email, '')) = 'fernandosantosgastao@gmail.com')
  INTO v_caller_master
  FROM public.profiles
  WHERE id = auth.uid();

  IF coalesce(v_target_master, false) AND NOT coalesce(v_caller_master, false) THEN
    RAISE EXCEPTION 'Proteção Super Admin Master: nenhuma conta pode alterar, rebaixar ou bloquear o Super Admin Master.';
  END IF;
END;
$$;

-- Atualizar compra na loja para suportar Moedas Infinitas / Acesso Ilimitado à Loja
CREATE OR REPLACE FUNCTION public.shop_purchase_item(p_item_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_item record;
  v_prof record;
  v_existing record;
  v_is_consumable boolean;
  v_new_coins integer;
  v_free_access boolean;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Faça login para comprar itens na loja.';
  END IF;

  SELECT * INTO v_item
  FROM public.shop_items
  WHERE id = p_item_id AND is_active = true
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item não encontrado ou indisponível.';
  END IF;

  IF v_item.stock IS NOT NULL AND v_item.stock <= 0 THEN
    RAISE EXCEPTION 'Este item está esgotado no momento.';
  END IF;

  v_is_consumable := v_item.category IN ('powerup', 'reward');

  SELECT * INTO v_existing
  FROM public.user_inventory
  WHERE user_id = v_uid AND item_id = p_item_id
  FOR UPDATE;

  IF FOUND AND NOT v_is_consumable AND v_existing.quantity > 0 THEN
    RAISE EXCEPTION 'Você já possui este item no seu inventário.';
  END IF;

  SELECT coalesce(coins, 0) AS coins, coalesce(infinite_coins, false) AS infinite_coins, coalesce(unlimited_shop, false) AS unlimited_shop
  INTO v_prof
  FROM public.profiles
  WHERE id = v_uid
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Perfil do usuário não encontrado.';
  END IF;

  v_free_access := v_prof.infinite_coins OR v_prof.unlimited_shop;

  IF NOT v_free_access AND v_prof.coins < v_item.price THEN
    RAISE EXCEPTION 'Moedas insuficientes (saldo: %, preço: %).', v_prof.coins, v_item.price;
  END IF;

  IF v_free_access THEN
    v_new_coins := v_prof.coins;
  ELSE
    v_new_coins := v_prof.coins - v_item.price;
    UPDATE public.profiles SET coins = v_new_coins WHERE id = v_uid;
  END IF;

  IF v_item.stock IS NOT NULL AND NOT v_free_access THEN
    UPDATE public.shop_items
    SET stock = stock - 1, updated_at = now()
    WHERE id = p_item_id;
  END IF;

  IF FOUND AND v_existing.id IS NOT NULL THEN
    UPDATE public.user_inventory
    SET quantity = quantity + 1, updated_at = now()
    WHERE id = v_existing.id;
  ELSE
    INSERT INTO public.user_inventory (user_id, item_id, quantity, equipped)
    VALUES (v_uid, p_item_id, 1, false);
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'item_id', p_item_id,
    'coins', v_new_coins,
    'infinite_coins', v_prof.infinite_coins
  );
END;
$$;

-- Admin: edição completa de qualquer membro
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
  p_custom_privileges jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_clean_email text := lower(trim(coalesce(p_email, '')));
  v_is_target_master boolean := false;
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  SELECT (is_super_master = true OR lower(coalesce(email, '')) = 'fernandosantosgastao@gmail.com')
  INTO v_is_target_master
  FROM public.profiles WHERE id = p_target_id;

  -- Impede que até por acidente o Super Master perca o cargo ou seja bloqueado
  IF v_is_target_master THEN
    p_role := 'admin';
    p_is_blocked := false;
  END IF;

  UPDATE public.profiles
  SET
    full_name = coalesce(nullif(trim(p_full_name), ''), full_name),
    email = coalesce(nullif(v_clean_email, ''), email),
    role = coalesce(nullif(trim(p_role), ''), role),
    coins = greatest(0, coalesce(p_coins, 0)),
    verified_account = coalesce(p_is_verified, false),
    can_publish_posts = coalesce(p_can_publish_blog, false),
    is_blocked = coalesce(p_is_blocked, false),
    blocked_reason = coalesce(p_blocked_reason, ''),
    infinite_coins = coalesce(p_infinite_coins, false),
    unlimited_shop = coalesce(p_unlimited_shop, false),
    allowed_pages = coalesce(p_allowed_pages, '["*"]'::jsonb),
    custom_privileges = coalesce(p_custom_privileges, '{}'::jsonb)
  WHERE id = p_target_id;

  -- Sincronizar e-mail e bloqueio no auth.users
  UPDATE auth.users
  SET
    email = CASE WHEN v_clean_email <> '' THEN v_clean_email ELSE email END,
    banned_until = CASE WHEN coalesce(p_is_blocked, false) THEN '2099-12-31 23:59:59+00'::timestamptz ELSE NULL END,
    updated_at = now()
  WHERE id = p_target_id;

  RETURN jsonb_build_object('ok', true, 'id', p_target_id);
END;
$$;

-- Admin: alterar senha diretamente sem abrir o Supabase
CREATE OR REPLACE FUNCTION public.admin_set_member_password(
  p_target_id uuid,
  p_new_password text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  IF length(coalesce(p_new_password, '')) < 6 THEN
    RAISE EXCEPTION 'A senha deve ter pelo menos 6 caracteres.';
  END IF;

  UPDATE auth.users
  SET
    encrypted_password = extensions.crypt(p_new_password, extensions.gen_salt('bf')),
    updated_at = now()
  WHERE id = p_target_id;

  RETURN jsonb_build_object('ok', true, 'id', p_target_id);
END;
$$;

-- Admin: bloquear / desbloquear login rapidamente
CREATE OR REPLACE FUNCTION public.admin_toggle_member_block(
  p_target_id uuid,
  p_blocked boolean,
  p_reason text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  UPDATE public.profiles
  SET is_blocked = coalesce(p_blocked, false),
      blocked_reason = coalesce(p_reason, '')
  WHERE id = p_target_id;

  UPDATE auth.users
  SET banned_until = CASE WHEN coalesce(p_blocked, false) THEN '2099-12-31 23:59:59+00'::timestamptz ELSE NULL END,
      updated_at = now()
  WHERE id = p_target_id;

  RETURN jsonb_build_object('ok', true, 'id', p_target_id, 'is_blocked', coalesce(p_blocked, false));
END;
$$;

-- Admin: dar ou remover itens/poderes/prêmios do inventário de qualquer membro
CREATE OR REPLACE FUNCTION public.admin_manage_member_inventory(
  p_target_id uuid,
  p_item_id text,
  p_delta integer DEFAULT 1,
  p_set_qty integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cur integer := 0;
  v_next integer := 0;
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  SELECT coalesce(quantity, 0) INTO v_cur
  FROM public.user_inventory
  WHERE user_id = p_target_id AND item_id = p_item_id;

  IF p_set_qty IS NOT NULL THEN
    v_next := greatest(0, p_set_qty);
  ELSE
    v_next := greatest(0, coalesce(v_cur, 0) + coalesce(p_delta, 0));
  END IF;

  IF v_next <= 0 THEN
    DELETE FROM public.user_inventory
    WHERE user_id = p_target_id AND item_id = p_item_id;
  ELSE
    INSERT INTO public.user_inventory (user_id, item_id, quantity, equipped, updated_at)
    VALUES (p_target_id, p_item_id, v_next, false, now())
    ON CONFLICT (user_id, item_id) DO UPDATE SET
      quantity = v_next,
      updated_at = now();
  END IF;

  RETURN jsonb_build_object('ok', true, 'item_id', p_item_id, 'quantity', v_next);
END;
$$;

-- Admin: criar qualquer conta nova direto pelo painel (inclusive e-mail fake já verificado)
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
  p_custom_privileges jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_email text := lower(trim(coalesce(p_email, '')));
  v_uid uuid := gen_random_uuid();
  v_now timestamptz := now();
BEGIN
  IF NOT public.csi_is_caller_admin() THEN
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

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    v_uid,
    'authenticated',
    'authenticated',
    v_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')),
    CASE WHEN coalesce(p_email_confirmed, true) THEN v_now ELSE NULL END,
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', coalesce(trim(p_full_name), v_email), 'role', coalesce(nullif(trim(p_role), ''), 'user')),
    v_now,
    v_now,
    '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES (
    gen_random_uuid(),
    v_uid,
    jsonb_build_object('sub', v_uid::text, 'email', v_email),
    'email',
    v_uid::text,
    v_now,
    v_now,
    v_now
  ) ON CONFLICT DO NOTHING;

  INSERT INTO public.profiles (
    id, email, full_name, role, coins, verified_account,
    infinite_coins, unlimited_shop, allowed_pages, custom_privileges, is_blocked
  ) VALUES (
    v_uid,
    v_email,
    coalesce(nullif(trim(p_full_name), ''), v_email),
    coalesce(nullif(trim(p_role), ''), 'user'),
    greatest(0, coalesce(p_coins, 0)),
    coalesce(p_is_verified, false),
    coalesce(p_infinite_coins, false),
    coalesce(p_unlimited_shop, false),
    coalesce(p_allowed_pages, '["*"]'::jsonb),
    coalesce(p_custom_privileges, '{}'::jsonb),
    false
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role,
    coins = EXCLUDED.coins,
    verified_account = EXCLUDED.verified_account,
    infinite_coins = EXCLUDED.infinite_coins,
    unlimited_shop = EXCLUDED.unlimited_shop,
    allowed_pages = EXCLUDED.allowed_pages,
    custom_privileges = EXCLUDED.custom_privileges,
    is_blocked = false;

  RETURN jsonb_build_object('ok', true, 'id', v_uid, 'email', v_email);
END;
$$;


-- =============================================================================
-- LIXEIRA DE CONTAS: EXCLUSÃO PELO ADMIN E AUTO-EXCLUSÃO (30 DIAS) (v147)
-- =============================================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS deleted_by text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS deletion_scheduled_for timestamptz NULL;

-- Admin: mover conta para a lixeira (usuário NÃO pode recuperar, só o Admin)
CREATE OR REPLACE FUNCTION public.admin_soft_delete_member(p_target_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  UPDATE public.profiles
  SET
    deleted_at = now(),
    deleted_by = 'admin',
    deletion_scheduled_for = now() + interval '30 days',
    is_blocked = true,
    blocked_reason = 'Conta movida para a lixeira pela administração'
  WHERE id = p_target_id;

  UPDATE auth.users
  SET banned_until = '2099-12-31 23:59:59+00'::timestamptz, updated_at = now()
  WHERE id = p_target_id;

  RETURN jsonb_build_object('ok', true, 'id', p_target_id);
END;
$$;

-- Admin: restaurar conta da lixeira
CREATE OR REPLACE FUNCTION public.admin_restore_member(p_target_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  UPDATE public.profiles
  SET
    deleted_at = NULL,
    deleted_by = '',
    deletion_scheduled_for = NULL,
    is_blocked = false,
    blocked_reason = ''
  WHERE id = p_target_id;

  UPDATE auth.users
  SET banned_until = NULL, updated_at = now()
  WHERE id = p_target_id;

  RETURN jsonb_build_object('ok', true, 'id', p_target_id);
END;
$$;

-- Admin: excluir conta permanentemente do banco e do auth.users
CREATE OR REPLACE FUNCTION public.admin_hard_delete_member(p_target_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  DELETE FROM public.user_inventory WHERE user_id = p_target_id;
  DELETE FROM public.profiles WHERE id = p_target_id;
  DELETE FROM auth.users WHERE id = p_target_id;

  RETURN jsonb_build_object('ok', true, 'id', p_target_id);
END;
$$;

-- Usuário: solicitar exclusão da própria conta (30 dias para cancelar ao logar)
CREATE OR REPLACE FUNCTION public.user_request_account_deletion()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_is_master boolean := false;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Faça login para solicitar a exclusão da conta.';
  END IF;

  SELECT (is_super_master = true OR lower(coalesce(email, '')) = 'fernandosantosgastao@gmail.com')
  INTO v_is_master FROM public.profiles WHERE id = v_uid;

  IF coalesce(v_is_master, false) THEN
    RAISE EXCEPTION 'A conta Super Admin Master não pode ser excluída.';
  END IF;

  UPDATE public.profiles
  SET
    deleted_at = now(),
    deleted_by = 'self',
    deletion_scheduled_for = now() + interval '30 days'
  WHERE id = v_uid;

  RETURN jsonb_build_object('ok', true, 'deletion_scheduled_for', now() + interval '30 days');
END;
$$;

-- Usuário: cancelar auto-exclusão dentro do prazo de 30 dias e reativar conta
CREATE OR REPLACE FUNCTION public.user_cancel_account_deletion()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_prof record;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Faça login para cancelar a exclusão.';
  END IF;

  SELECT deleted_at, deleted_by, deletion_scheduled_for INTO v_prof
  FROM public.profiles WHERE id = v_uid;

  IF v_prof.deleted_at IS NULL THEN
    RETURN jsonb_build_object('ok', true, 'message', 'Conta já está ativa.');
  END IF;

  IF v_prof.deleted_by = 'admin' THEN
    RAISE EXCEPTION 'Esta conta foi removida pela administração e só pode ser restaurada por um administrador.';
  END IF;

  IF v_prof.deletion_scheduled_for IS NOT NULL AND now() > v_prof.deletion_scheduled_for THEN
    RAISE EXCEPTION 'O prazo de 30 dias para recuperação expirou.';
  END IF;

  UPDATE public.profiles
  SET deleted_at = NULL, deleted_by = '', deletion_scheduled_for = NULL
  WHERE id = v_uid;

  RETURN jsonb_build_object('ok', true, 'restored', true);
END;
$$;


-- =============================================================================
-- ZERAR MOEDAS EM MASSA (CONTAS SELECIONADAS OU TODAS AS CONTAS) (v154)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.admin_reset_members_coins(
  p_target_ids uuid[] DEFAULT NULL,
  p_reset_all boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_master boolean := false;
  v_count integer := 0;
BEGIN
  IF NOT public.csi_is_caller_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem zerar moedas.';
  END IF;

  SELECT (is_super_master = true OR lower(coalesce(email, '')) = 'fernandosantosgastao@gmail.com')
  INTO v_caller_master
  FROM public.profiles
  WHERE id = auth.uid();

  IF coalesce(p_reset_all, false) THEN
    UPDATE public.profiles
    SET coins = 0, infinite_coins = false
    WHERE (v_caller_master = true OR (is_super_master = false AND lower(coalesce(email, '')) <> 'fernandosantosgastao@gmail.com'));
    GET DIAGNOSTICS v_count = ROW_COUNT;
  ELSIF p_target_ids IS NOT NULL AND array_length(p_target_ids, 1) > 0 THEN
    UPDATE public.profiles
    SET coins = 0, infinite_coins = false
    WHERE id = ANY(p_target_ids)
      AND (v_caller_master = true OR (is_super_master = false AND lower(coalesce(email, '')) <> 'fernandosantosgastao@gmail.com'));
    GET DIAGNOSTICS v_count = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object('ok', true, 'updated_count', v_count);
END;
$$;
