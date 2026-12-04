-- =============================================================================
-- Educação SP • CSI Torneio
-- Script Direto: Atribuir cargo 'comunicacao' (Comunicação & Divulgação)
-- à conta oficial do Mascote Raposa no Supabase (SEM depender de convite)
-- =============================================================================
-- INSTRUÇÃO:
-- 1. Substitua o e-mail (ou @public_user_id) abaixo pelo e-mail/handle real
--    da conta já criada para a Raposa.
-- 2. Cole e execute no SQL Editor do Supabase.
-- =============================================================================

DO $$
DECLARE
  -- Configure aqui o e-mail OU o @handle (public_user_id) da conta da Raposa:
  v_target_email  text := 'raposa@educacaosp.org'; -- <-- troque pelo e-mail real da conta da Raposa
  v_target_handle text := 'mascote_csi';           -- <-- opcional: ou pelo @id público sem '@'
  v_user_id       uuid;
BEGIN
  -- Garante que a constraint aceite o cargo 'comunicacao' (caso o v161 ainda não tenha rodado)
  ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_canonical_role_check;
  ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_canonical_role_check
    CHECK (role IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin'));

  -- Localiza a conta no perfil pelo e-mail ou pelo public_user_id (ou em auth.users)
  SELECT p.id
    INTO v_user_id
    FROM public.profiles p
   WHERE lower(trim(coalesce(p.email, ''))) = lower(trim(v_target_email))
      OR (trim(v_target_handle) <> '' AND lower(trim(coalesce(p.public_user_id, ''))) = lower(regexp_replace(trim(v_target_handle), '^@+', '')))
   LIMIT 1;

  IF v_user_id IS NULL THEN
    SELECT u.id
      INTO v_user_id
      FROM auth.users u
     WHERE lower(trim(coalesce(u.email, ''))) = lower(trim(v_target_email))
     LIMIT 1;
  END IF;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Conta da Raposa não encontrada para e-mail "%" ou handle "%". Crie a conta ou ajuste v_target_email no topo do script.', v_target_email, v_target_handle;
  END IF;

  -- Proteção: nunca sobrescreve o Super Admin Master por engano
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = v_user_id AND coalesce(is_super_master, false) = true) THEN
    RAISE EXCEPTION 'Operação abortada: o ID encontrado pertence ao Super Admin Master.';
  END IF;

  -- Libera a trigger interna de proteção de cargo para execução administrativa direta via SQL Editor
  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  -- Atualiza o perfil com o cargo 'comunicacao', libera publicações e atribui selo oficial
  UPDATE public.profiles
     SET role = 'comunicacao',
         verified_teacher = false,
         verified_account = true,
         can_publish_posts = true,
         is_blocked = false,
         member_status = 'active',
         custom_privileges = '{}'::jsonb,
         updated_at = now()
   WHERE id = v_user_id;

  -- Se a coluna de catálogo de selos SVG (v162) já existir, vincula automaticamente o selo 'comunicacao_oficial'
  IF EXISTS (
    SELECT 1
      FROM information_schema.columns
     WHERE table_schema = 'public'
       AND table_name = 'profiles'
       AND column_name = 'verified_badge_id'
  ) AND EXISTS (
    SELECT 1
      FROM information_schema.tables
     WHERE table_schema = 'public'
       AND table_name = 'verification_badges'
  ) THEN
    IF EXISTS (SELECT 1 FROM public.verification_badges WHERE id = 'comunicacao_oficial') THEN
      EXECUTE 'UPDATE public.profiles SET verified_badge_id = ''comunicacao_oficial'' WHERE id = $1' USING v_user_id;
    ELSIF EXISTS (SELECT 1 FROM public.verification_badges WHERE id = 'verified_pink') THEN
      EXECUTE 'UPDATE public.profiles SET verified_badge_id = ''verified_pink'' WHERE id = $1' USING v_user_id;
    END IF;
  END IF;

  -- Sincroniza metadados em auth.users e garante e-mail confirmado
  UPDATE auth.users
     SET email_confirmed_at = coalesce(email_confirmed_at, now()),
         raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'comunicacao'),
         updated_at = now()
   WHERE id = v_user_id;

  -- Remove eventuais convites pendentes antigos para este e-mail (limpeza)
  DELETE FROM public.role_invites
   WHERE lower(trim(email)) = lower(trim(v_target_email));

  RAISE NOTICE 'Sucesso! Conta % definida como Comunicacao & Divulgacao (comunicacao).', v_user_id;
END;
$$;

-- Conferência rápida do resultado:
SELECT id, full_name, public_user_id, email, role, verified_account, can_publish_posts
  FROM public.profiles
 WHERE role = 'comunicacao';
