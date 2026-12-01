-- =============================================================================
-- Educação SP • CSI Torneio — Criar 40 Contas de Teste (01 a 40)
-- E-mails: 01@educacaosp.org até 40@educacaosp.org | Senha: 123456
-- Execute este script no SQL Editor do Supabase.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  i integer;
  v_num text;
  v_email text;
  v_name text;
  v_uid uuid;
  v_now timestamptz := now();
BEGIN
  FOR i IN 1..40 LOOP
    v_num := lpad(i::text, 2, '0');
    v_email := v_num || '@educacaosp.org';
    v_name := 'Jogador Teste ' || v_num;

    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = v_email) THEN
      v_uid := gen_random_uuid();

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
        extensions.crypt('123456', extensions.gen_salt('bf')),
        v_now,
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('full_name', v_name, 'role', 'user'),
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
        v_name,
        'user',
        1000,
        false,
        true,
        true,
        '["*"]'::jsonb,
        '{}'::jsonb,
        false
      )
      ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        role = 'user',
        coins = 1000,
        infinite_coins = true,
        unlimited_shop = true,
        is_blocked = false;
    END IF;
  END LOOP;
END;
$$;
