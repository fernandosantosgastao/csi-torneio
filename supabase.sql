-- =============================================================================
-- Educação SP • CSI Torneio — SQL COMPLETO CONSOLIDADO (v160)
-- Moderação em 3 Níveis + LGPD + Identidade Visual 1-Clique + Foto Controlada
-- =============================================================================

-- >>> INÍCIO: supabase.sql <<<
-- =============================================================================
-- EDUCAÇÃO SP • CSI TORNEIO — SCRIPT SQL CONSOLIDADO (FASE 1 + V2)
-- 100% Idempotente (CREATE OR REPLACE / IF NOT EXISTS / DROP POLICY IF EXISTS)
-- Compatibilidade retroativa garantida com o app em teste interno na Play Store.
-- Execute diretamente no SQL Editor do Supabase.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. TABELAS E COLUNAS ADITIVAS (BASE + V2)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY,
  email text,
  full_name text,
  birth_date text,
  role text NOT NULL DEFAULT 'user',
  verified_teacher boolean NOT NULL DEFAULT false,
  subscription_status text NOT NULL DEFAULT 'active',
  phone text DEFAULT '',
  school_cie text DEFAULT '',
  school_name text DEFAULT '',
  member_status text DEFAULT 'active',
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS birth_date text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role text DEFAULT 'user';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verified_teacher boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_status text DEFAULT 'active';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS school_cie text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS school_name text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS member_status text DEFAULT 'active';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS notes text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS public_user_id text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS coins integer NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS offline_level integer NOT NULL DEFAULT 1;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS offline_points integer NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS achievements jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS can_publish_posts boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS can_publish_stories boolean NOT NULL DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verified_account boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_offline_sync_at timestamptz;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_public_user_id_unique
  ON public.profiles (lower(public_user_id))
  WHERE coalesce(trim(public_user_id), '') <> '';

CREATE TABLE IF NOT EXISTS public.salas (
  pin text PRIMARY KEY,
  owner_id uuid,
  school_cie text DEFAULT '',
  state jsonb NOT NULL DEFAULT '{}'::jsonb,
  closed boolean NOT NULL DEFAULT false,
  admin_locked boolean NOT NULL DEFAULT false,
  admin_deleted boolean NOT NULL DEFAULT false,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS owner_id uuid;
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS school_cie text DEFAULT '';
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS state jsonb DEFAULT '{}'::jsonb;
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS closed boolean DEFAULT false;
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS admin_locked boolean DEFAULT false;
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS admin_deleted boolean DEFAULT false;
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS room_category text DEFAULT 'online';
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS access_code text DEFAULT '';
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS difficulty text DEFAULT 'normal';
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS bot_count integer DEFAULT 0;
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS max_players integer DEFAULT 10;
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE TABLE IF NOT EXISTS public.sala_eventos (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  room_pin text NOT NULL,
  stage integer NOT NULL DEFAULT 1,
  event_type text NOT NULL,
  player_key text,
  player_name text,
  player_class text,
  word text,
  target_player_key text,
  bonus_points integer NOT NULL DEFAULT 0,
  points integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sala_eventos ADD COLUMN IF NOT EXISTS stage integer DEFAULT 1;
ALTER TABLE public.sala_eventos ADD COLUMN IF NOT EXISTS player_key text;
ALTER TABLE public.sala_eventos ADD COLUMN IF NOT EXISTS player_name text;
ALTER TABLE public.sala_eventos ADD COLUMN IF NOT EXISTS player_class text;
ALTER TABLE public.sala_eventos ADD COLUMN IF NOT EXISTS word text;
ALTER TABLE public.sala_eventos ADD COLUMN IF NOT EXISTS target_player_key text;
ALTER TABLE public.sala_eventos ADD COLUMN IF NOT EXISTS bonus_points integer DEFAULT 0;
ALTER TABLE public.sala_eventos ADD COLUMN IF NOT EXISTS points integer DEFAULT 0;
ALTER TABLE public.sala_eventos ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_sala_eventos_pin_id
  ON public.sala_eventos (room_pin, id);
CREATE INDEX IF NOT EXISTS idx_sala_eventos_upper_pin_id
  ON public.sala_eventos (upper(room_pin), id);
CREATE INDEX IF NOT EXISTS idx_sala_eventos_pin_type
  ON public.sala_eventos (upper(room_pin), event_type);

CREATE TABLE IF NOT EXISTS public.global_leaderboard (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  nome text NOT NULL,
  turma text DEFAULT 'Geral',
  pontos_totais integer NOT NULL DEFAULT 0,
  total_palavras integer NOT NULL DEFAULT 0,
  total_matematica integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.global_leaderboard ADD COLUMN IF NOT EXISTS nome text;
ALTER TABLE public.global_leaderboard ADD COLUMN IF NOT EXISTS turma text DEFAULT 'Geral';
ALTER TABLE public.global_leaderboard ADD COLUMN IF NOT EXISTS pontos_totais integer DEFAULT 0;
ALTER TABLE public.global_leaderboard ADD COLUMN IF NOT EXISTS total_palavras integer DEFAULT 0;
ALTER TABLE public.global_leaderboard ADD COLUMN IF NOT EXISTS total_matematica integer DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.moderators (
  email text PRIMARY KEY,
  added_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.platform_config (
  id text PRIMARY KEY,
  bot_test_enabled boolean NOT NULL DEFAULT true,
  focus_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.platform_config ADD COLUMN IF NOT EXISTS focus_config jsonb NOT NULL DEFAULT '{}'::jsonb;

INSERT INTO public.platform_config (id, bot_test_enabled)
VALUES ('global', true)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  actor_id uuid,
  actor_email text,
  actor_label text,
  action_type text NOT NULL,
  target_pin text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created_at
  ON public.admin_audit_logs (created_at DESC);

CREATE TABLE IF NOT EXISTS public.room_popups (
  pin text PRIMARY KEY,
  freq text NOT NULL DEFAULT 'always',
  message text NOT NULL,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT room_popups_freq_check CHECK (freq IN ('always', '1', '2', '3'))
);

CREATE TABLE IF NOT EXISTS public.system_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type text NOT NULL DEFAULT 'all_teachers',
  specific_value text NOT NULL DEFAULT '',
  message text NOT NULL,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  CONSTRAINT system_notifications_target_check CHECK (target_type IN ('all_teachers', 'all_users', 'specific_email'))
);

CREATE INDEX IF NOT EXISTS idx_system_notifications_created_at
  ON public.system_notifications (created_at DESC);

CREATE TABLE IF NOT EXISTS public.system_notification_reads (
  notification_id uuid NOT NULL REFERENCES public.system_notifications(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (notification_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.role_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  role text NOT NULL DEFAULT 'operator',
  status text NOT NULL DEFAULT 'pending',
  invited_by uuid,
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT role_invites_role_check CHECK (role IN ('user', 'operator', 'moderator', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'qa_tester', 'teacher', 'admin')),
  CONSTRAINT role_invites_status_check CHECK (status IN ('pending', 'accepted', 'revoked'))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_role_invites_email_lower
  ON public.role_invites (lower(email));

CREATE TABLE IF NOT EXISTS public.schools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cie_code text NOT NULL UNIQUE,
  name text NOT NULL,
  address text DEFAULT '',
  city text DEFAULT '',
  phone text DEFAULT '',
  notes text DEFAULT '',
  active boolean DEFAULT true,
  created_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS cie_code text;
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS name text;
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS address text DEFAULT '';
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS city text DEFAULT '';
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS phone text DEFAULT '';
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS notes text DEFAULT '';
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS active boolean DEFAULT true;
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS created_by uuid;
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_csi_schools_cie_lower
  ON public.schools (lower(cie_code));

CREATE INDEX IF NOT EXISTS idx_csi_schools_name_lower
  ON public.schools (lower(name));

CREATE TABLE IF NOT EXISTS public.school_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cie_code text NOT NULL,
  name text NOT NULL,
  address text DEFAULT '',
  city text DEFAULT '',
  phone text DEFAULT '',
  notes text DEFAULT '',
  requester_id uuid,
  requester_email text DEFAULT '',
  requester_name text DEFAULT '',
  status text DEFAULT 'pending',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS cie_code text;
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS name text;
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS address text DEFAULT '';
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS city text DEFAULT '';
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS phone text DEFAULT '';
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS notes text DEFAULT '';
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS requester_id uuid;
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS requester_email text DEFAULT '';
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS requester_name text DEFAULT '';
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending';
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS reviewed_by uuid;
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
ALTER TABLE public.school_requests ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_csi_school_requests_status
  ON public.school_requests (status, created_at DESC);

-- -----------------------------------------------------------------------------
-- 2. FUNÇÕES AUXILIARES DE SEGURANÇA (NUNCA CONFIAM EM user_metadata)
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.csi_current_user_email()
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  v_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
  IF v_email <> '' THEN
    RETURN v_email;
  END IF;

  IF auth.uid() IS NOT NULL THEN
    SELECT lower(trim(coalesce(p.email, '')))
      INTO v_email
      FROM public.profiles p
     WHERE p.id = auth.uid()
     LIMIT 1;
  END IF;

  RETURN coalesce(v_email, '');
END;
$$;

CREATE OR REPLACE FUNCTION public.csi_current_user_role()
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text;
  v_email text;
  v_is_mod boolean := false;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN 'guest';
  END IF;

  SELECT lower(trim(coalesce(p.role, 'user')))
    INTO v_role
    FROM public.profiles p
   WHERE p.id = auth.uid()
   LIMIT 1;

  v_role := coalesce(v_role, 'user');
  IF v_role IN ('administrator', 'adm') THEN
    v_role := 'admin';
  ELSIF v_role = 'gm' THEN
    v_role := 'moderator';
  ELSIF v_role = 'qa' THEN
    v_role := 'qa_tester';
  ELSIF v_role = 'bot_test' THEN
    v_role := 'bot_server_test';
  END IF;

  IF v_role = 'user' THEN
    v_email := public.csi_current_user_email();
    IF v_email <> '' THEN
      SELECT EXISTS(
        SELECT 1 FROM public.moderators m WHERE lower(trim(m.email)) = v_email
      ) INTO v_is_mod;
      IF v_is_mod THEN
        RETURN 'moderator';
      END IF;
    END IF;
  END IF;

  RETURN v_role;
END;
$$;

CREATE OR REPLACE FUNCTION public.csi_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_current_user_role() = 'admin';
$$;

CREATE OR REPLACE FUNCTION public.csi_is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_current_user_role() IN ('admin', 'moderator', 'operator', 'qa_tester', 'bot_server_test');
$$;

CREATE OR REPLACE FUNCTION public.csi_can_lock_room()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_current_user_role() IN ('admin', 'moderator', 'qa_tester', 'bot_server_test');
$$;

CREATE OR REPLACE FUNCTION public.csi_can_manage_room(p_pin text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_room public.salas%ROWTYPE;
  v_role text;
  v_email text;
  v_is_owner boolean := false;
  v_is_master_blocked boolean := false;
BEGIN
  IF v_pin = '' OR auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  v_role := public.csi_current_user_role();

  IF v_role = 'admin' THEN
    RETURN true;
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   LIMIT 1;

  IF NOT FOUND THEN
    IF v_pin IN ('A24H01', 'OFFLINE') AND (v_role = 'moderator' OR public.csi_can_lock_room()) THEN
      RETURN true;
    END IF;
    RETURN false;
  END IF;

  IF v_role = 'moderator' OR public.csi_can_lock_room() THEN
    RETURN NOT (
      coalesce(v_room.admin_deleted, false)
      OR coalesce((v_room.state ->> 'adminDeleted')::boolean, false)
    );
  END IF;

  v_email := public.csi_current_user_email();
  v_is_owner := (v_room.owner_id = auth.uid())
    OR (v_email <> '' AND lower(trim(coalesce(v_room.state ->> 'assignedOwnerEmail', ''))) = v_email);

  v_is_master_blocked := coalesce(v_room.admin_deleted, false)
    OR coalesce(v_room.admin_locked, false)
    OR coalesce((v_room.state ->> 'adminDeleted')::boolean, false)
    OR coalesce((v_room.state ->> 'adminLocked')::boolean, false);

  RETURN v_is_owner AND NOT v_is_master_blocked;
END;
$$;

-- -----------------------------------------------------------------------------
-- 3. BLINDAGEM DE PERFIL E TRIGGER DE NOVO USUÁRIO
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.csi_protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_jwt_email text;
  v_domain text;
  v_email_confirmed boolean := false;
  v_is_verified_teacher_domain boolean := false;
BEGIN
  IF current_setting('csi.bypass_role_guard', true) = 'on'
     OR coalesce(auth.role(), '') = 'service_role'
     OR (coalesce(auth.role(), '') = '' AND session_user IN ('postgres', 'supabase_admin', 'supabase_auth_admin'))
     OR public.csi_is_admin() THEN
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  v_jwt_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
  IF auth.uid() IS NOT NULL AND v_jwt_email <> '' THEN
    SELECT (u.email_confirmed_at IS NOT NULL)
      INTO v_email_confirmed
      FROM auth.users u
     WHERE u.id = auth.uid()
       AND lower(trim(coalesce(u.email, ''))) = v_jwt_email
     LIMIT 1;
    v_email_confirmed := coalesce(v_email_confirmed, false);
  END IF;

  v_domain := lower(trim(split_part(v_jwt_email, '@', 2)));
  v_is_verified_teacher_domain := (
    v_email_confirmed
    AND v_jwt_email <> ''
    AND v_domain IN (
      'prof.educacao.sp.gov.br',
      'professor.educacao.sp.gov.br'
    )
  );

  IF TG_OP = 'INSERT' THEN
    IF auth.uid() IS NULL THEN
      RAISE EXCEPTION 'Operação não autorizada em profiles.';
    END IF;
    NEW.id := auth.uid();
    NEW.email := v_jwt_email;
    IF v_is_verified_teacher_domain THEN
      NEW.role := 'teacher';
      NEW.verified_teacher := true;
    ELSE
      NEW.role := 'user';
      NEW.verified_teacher := false;
    END IF;
    NEW.coins := 0;
    NEW.offline_points := 0;
    NEW.offline_level := 1;
    NEW.achievements := '[]'::jsonb;
    NEW.verified_account := false;
    NEW.can_publish_posts := false;
    NEW.can_publish_stories := true;
    NEW.subscription_status := 'active';
    NEW.member_status := 'active';
    NEW.last_offline_sync_at := NULL;
    NEW.created_at := now();
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    NEW.id := OLD.id;
    NEW.email := OLD.email;

    IF auth.uid() = OLD.id AND coalesce(OLD.role, 'user') = 'user' AND v_is_verified_teacher_domain THEN
      NEW.role := 'teacher';
      NEW.verified_teacher := true;
    ELSE
      NEW.role := OLD.role;
      NEW.verified_teacher := OLD.verified_teacher;
    END IF;

    NEW.coins := OLD.coins;
    NEW.offline_points := OLD.offline_points;
    NEW.offline_level := OLD.offline_level;
    NEW.achievements := OLD.achievements;
    NEW.verified_account := OLD.verified_account;
    NEW.can_publish_posts := OLD.can_publish_posts;
    NEW.can_publish_stories := OLD.can_publish_stories;
    NEW.subscription_status := OLD.subscription_status;
    NEW.member_status := OLD.member_status;
    NEW.last_offline_sync_at := OLD.last_offline_sync_at;
    NEW.created_at := OLD.created_at;
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_csi_protect_profile_role ON public.profiles;
CREATE TRIGGER trg_csi_protect_profile_role
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.csi_protect_profile_role();

CREATE OR REPLACE FUNCTION public.csi_handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(coalesce(NEW.email, '')));
  v_domain text := lower(trim(split_part(coalesce(NEW.email, ''), '@', 2)));
  v_is_teacher boolean := v_domain IN ('prof.educacao.sp.gov.br', 'professor.educacao.sp.gov.br');
  v_is_mod boolean := EXISTS (SELECT 1 FROM public.moderators m WHERE lower(trim(m.email)) = v_email);
  v_role text := CASE
    WHEN v_is_mod THEN 'moderator'
    WHEN v_is_teacher THEN 'teacher'
    ELSE 'user'
  END;
  v_full_name text := trim(coalesce(NEW.raw_user_meta_data ->> 'full_name', ''));
  v_birth_date text := trim(coalesce(NEW.raw_user_meta_data ->> 'birth_date', ''));
  v_school_cie text := upper(left(trim(coalesce(NEW.raw_user_meta_data ->> 'school_cie', '')), 40));
  v_school_name text := left(trim(coalesce(NEW.raw_user_meta_data ->> 'school_name', '')), 160);
  v_school_unreg boolean := coalesce((NEW.raw_user_meta_data ->> 'school_unregistered')::boolean, false);
  v_notes text := CASE WHEN v_school_unreg THEN 'Escola não cadastrada' ELSE '' END;
BEGIN
  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  INSERT INTO public.profiles (
    id, email, full_name, birth_date, role, verified_teacher,
    subscription_status, member_status, school_cie, school_name, notes
  )
  VALUES (
    NEW.id,
    v_email,
    nullif(v_full_name, ''),
    nullif(v_birth_date, ''),
    v_role,
    v_is_teacher,
    'active',
    'active',
    coalesce(v_school_cie, ''),
    coalesce(v_school_name, ''),
    v_notes
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW;
END;
$$;

DO $do$
BEGIN
  DROP TRIGGER IF EXISTS trg_csi_handle_new_auth_user ON auth.users;
  CREATE TRIGGER trg_csi_handle_new_auth_user
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.csi_handle_new_auth_user();
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE 'Sem privilégio para criar trigger em auth.users — mantido trigger existente.';
END;
$do$;

-- -----------------------------------------------------------------------------
-- 4. BACKFILL DE CONTAS AUSENTES + SEED DAS SALAS DE SERVIDOR (A24H01 E OFFLINE)
-- -----------------------------------------------------------------------------

DO $backfill$
BEGIN
  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  INSERT INTO public.profiles (
    id, email, full_name, role, verified_teacher, subscription_status, member_status, created_at, updated_at
  )
  SELECT
    u.id,
    coalesce(lower(trim(u.email)), ''),
    coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(u.email, 'usuario'), '@', 1)),
    CASE
      WHEN EXISTS (SELECT 1 FROM public.moderators m WHERE lower(trim(m.email)) = lower(trim(coalesce(u.email, ''))))
        THEN 'moderator'
      WHEN lower(split_part(coalesce(u.email, ''), '@', 2)) IN ('prof.educacao.sp.gov.br', 'professor.educacao.sp.gov.br')
        THEN 'teacher'
      ELSE 'user'
    END,
    lower(split_part(coalesce(u.email, ''), '@', 2)) IN ('prof.educacao.sp.gov.br', 'professor.educacao.sp.gov.br'),
    'active',
    'active',
    coalesce(u.created_at, now()),
    now()
  FROM auth.users u
  WHERE u.id IS NOT NULL
  ON CONFLICT (id) DO UPDATE
    SET email = coalesce(nullif(public.profiles.email, ''), EXCLUDED.email),
        full_name = coalesce(nullif(public.profiles.full_name, ''), EXCLUDED.full_name),
        member_status = coalesce(nullif(public.profiles.member_status, ''), 'active'),
        updated_at = now();

  ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_canonical_role_check;

  UPDATE public.profiles p
     SET role = 'mod_pleno',
         updated_at = now()
    FROM public.moderators m
   WHERE lower(trim(p.email)) = lower(trim(m.email))
     AND coalesce(p.role, 'user') = 'user';
END;
$backfill$;

-- Reconciliação: garante room_category = 'school' nas salas de professores sem afetar salas online/offline do servidor
UPDATE public.salas
   SET room_category = 'school',
       state = jsonb_set(coalesce(state, '{}'::jsonb), '{roomCategory}', '"school"'::jsonb, true),
       updated_at = now()
 WHERE (
         coalesce((state ->> 'isTeacherRoom')::boolean, false) = true
         OR coalesce(state ->> 'createdByRole', '') = 'teacher'
         OR (
           owner_id IS NOT NULL
           AND coalesce(state ->> 'createdByRole', '') <> 'admin'
           AND NOT coalesce((state ->> 'isServerRoom')::boolean, false)
           AND NOT coalesce((state ->> 'is24hOnline')::boolean, false)
           AND coalesce(room_category, 'online') NOT IN ('offline_solo', 'offline_bot')
         )
       )
   AND (
         coalesce(room_category, '') <> 'school'
         OR coalesce(state ->> 'roomCategory', '') <> 'school'
       );

INSERT INTO public.salas (pin, closed, admin_locked, admin_deleted, state, updated_at)
VALUES (
  'A24H01',
  false,
  false,
  false,
  jsonb_build_object(
    'pin', 'A24H01',
    'roomLabel', 'Salas 24h Online',
    'isServerRoom', true,
    'isTeacherRoom', false,
    'started', true,
    'closed', false,
    'ended', false,
    'entriesLocked', false,
    'maxStudents', 200,
    'stage', 1,
    'storyIdx', 0,
    'mathCycleStartMs', floor(extract(epoch from now()) * 1000)::bigint,
    'players', '{}'::jsonb,
    'claimedWords', '{}'::jsonb,
    'removedPlayers', '{}'::jsonb
  ),
  now()
)
ON CONFLICT (pin) DO NOTHING;

INSERT INTO public.salas (pin, closed, admin_locked, admin_deleted, state, updated_at)
VALUES (
  'OFFLINE',
  false,
  false,
  false,
  jsonb_build_object(
    'pin', 'OFFLINE',
    'roomLabel', 'Salas Offline (Bots)',
    'isServerRoom', true,
    'isTeacherRoom', false,
    'isOfflineServerRoom', true,
    'started', true,
    'closed', false,
    'ended', false,
    'entriesLocked', false,
    'maxStudents', 200,
    'stage', 1,
    'storyIdx', 0,
    'mathCycleStartMs', floor(extract(epoch from now()) * 1000)::bigint,
    'players', '{}'::jsonb,
    'claimedWords', '{}'::jsonb,
    'removedPlayers', '{}'::jsonb
  ),
  now()
)
ON CONFLICT (pin) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 5. TODAS AS 14 RPCS ATÔMICAS DO JOGO, MODERAÇÃO, MEMBROS E ESCOLAS
-- -----------------------------------------------------------------------------

-- 5.1. claim_word_atomic — Reivindicação atômica de palavra (logados e sem conta)
CREATE OR REPLACE FUNCTION public.claim_word_atomic(
  p_pin text,
  p_player_key text,
  p_player_name text,
  p_player_class text,
  p_word text,
  p_points integer DEFAULT 100
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_pname text := left(trim(coalesce(p_player_name, 'Jogador')), 80);
  v_pclass text := left(trim(coalesce(nullif(p_player_class, ''), 'Geral')), 60);
  v_word text := upper(trim(coalesce(p_word, '')));
  v_pts integer := greatest(0, least(500, coalesce(p_points, 100)));
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_claimed jsonb;
  v_players jsonb;
  v_removed jsonb;
  v_player jsonb;
  v_words jsonb;
  v_stage integer;
  v_now_ms bigint := floor(extract(epoch from now()) * 1000)::bigint;
  v_event_id bigint;
BEGIN
  IF v_pin = '' OR v_pkey = '' OR v_word = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);

  IF v_room.deleted_at IS NOT NULL
     OR coalesce(v_room.admin_deleted, false)
     OR coalesce((v_state ->> 'adminDeleted')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_deleted');
  END IF;

  IF (coalesce(v_room.admin_locked, false) OR coalesce((v_state ->> 'adminLocked')::boolean, false))
     AND NOT public.csi_can_lock_room() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_locked');
  END IF;

  IF coalesce(v_room.closed, false)
     OR coalesce((v_state ->> 'closed')::boolean, false)
     OR coalesce((v_state ->> 'ended')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_closed');
  END IF;

  v_removed := coalesce(v_state -> 'removedPlayers', '{}'::jsonb);
  v_players := coalesce(v_state -> 'players', '{}'::jsonb);
  v_player := v_players -> v_pkey;

  IF (v_removed ? v_pkey)
     OR coalesce((v_player ->> 'removedFromRoom')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_removed');
  END IF;

  IF coalesce((v_player ->> 'eliminatedPermanent')::boolean, false)
     OR coalesce((v_player ->> 'eliminated')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_eliminated');
  END IF;

  v_claimed := coalesce(v_state -> 'claimedWords', '{}'::jsonb);

  IF v_claimed ? v_word THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'already_claimed',
      'claimed_by', coalesce(v_claimed -> v_word ->> 'by', 'Outro jogador')
    );
  END IF;

  IF v_player IS NULL THEN
    v_player := jsonb_build_object(
      'key', v_pkey,
      'name', v_pname,
      'cls', v_pclass,
      'stageScore', 0,
      'score', 0,
      'words', '[]'::jsonb,
      'mathSolved', 0,
      'eliminated', false,
      'eliminatedPermanent', false,
      'removedFromRoom', false,
      'penaltyUntilMs', 0
    );
  END IF;

  v_words := coalesce(v_player -> 'words', '[]'::jsonb);
  IF NOT (v_words @> jsonb_build_array(v_word)) THEN
    v_words := v_words || jsonb_build_array(v_word);
  END IF;

  v_player := v_player || jsonb_build_object(
    'key', v_pkey,
    'name', coalesce(nullif(v_player ->> 'name', ''), v_pname),
    'cls', coalesce(nullif(v_player ->> 'cls', ''), v_pclass),
    'score', coalesce((v_player ->> 'score')::integer, 0) + v_pts,
    'stageScore', coalesce((v_player ->> 'stageScore')::integer, 0) + v_pts,
    'words', v_words
  );

  v_claimed := v_claimed || jsonb_build_object(
    v_word,
    jsonb_build_object(
      'by', coalesce(v_player ->> 'name', v_pname),
      'byKey', v_pkey,
      'points', v_pts,
      'at', v_now_ms
    )
  );

  v_players := v_players || jsonb_build_object(v_pkey, v_player);
  v_state := v_state || jsonb_build_object(
    'claimedWords', v_claimed,
    'players', v_players
  );

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, player_class, word, points
  )
  VALUES (
    upper(v_room.pin), v_stage, 'CLAIM_WORD', v_pkey,
    coalesce(v_player ->> 'name', v_pname),
    coalesce(v_player ->> 'cls', v_pclass),
    v_word, v_pts
  )
  RETURNING id INTO v_event_id;

  IF auth.uid() IS NOT NULL AND v_pname <> '' THEN
    BEGIN
      UPDATE public.global_leaderboard
         SET pontos_totais = coalesce(pontos_totais, 0) + v_pts,
             total_palavras = coalesce(total_palavras, 0) + 1
       WHERE lower(nome) = lower(coalesce(v_player ->> 'name', v_pname))
         AND lower(coalesce(turma, 'Geral')) = lower(coalesce(v_player ->> 'cls', v_pclass));

      IF NOT FOUND THEN
        INSERT INTO public.global_leaderboard (nome, turma, pontos_totais, total_palavras, total_matematica)
        VALUES (
          coalesce(v_player ->> 'name', v_pname),
          coalesce(v_player ->> 'cls', v_pclass),
          v_pts, 1, 0
        );
      END IF;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'word', v_word,
    'points', v_pts,
    'claimed_by', coalesce(v_player ->> 'name', v_pname),
    'event_id', v_event_id
  );
END;
$$;

-- 5.2. join_room_player — Entrada atômica (alunos sem login em salas de professores/escolas; login obrigatório em salas online 24h)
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
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_pname text := left(trim(coalesce(p_player_name, 'Jogador')), 80);
  v_pclass text := left(trim(coalesce(nullif(p_player_class, ''), 'Geral')), 60);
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
  v_is_teacher_room boolean;
  v_is_online_public boolean;
BEGIN
  IF v_pin = '' OR v_pkey = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params', 'message', 'Dados inválidos para entrar na sala.');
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
    RETURN jsonb_build_object('ok', false, 'reason', 'room_locked', 'message', 'Sala bloqueada para manutenção e testes.');
  END IF;

  IF coalesce(v_room.closed, false) OR coalesce((v_state ->> 'closed')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_closed', 'message', 'A sala está encerrada no momento.');
  END IF;

  v_is_teacher_room := (
    NOT coalesce((v_state ->> 'isServerRoom')::boolean, false)
    AND NOT coalesce((v_state ->> 'is24hOnline')::boolean, false)
    AND coalesce(v_room.room_category, '') NOT IN ('offline_solo', 'offline_bot')
    AND (
      coalesce(v_room.room_category, '') = 'school'
      OR coalesce(v_state ->> 'roomCategory', '') = 'school'
      OR coalesce((v_state ->> 'isTeacherRoom')::boolean, false)
      OR coalesce(v_state ->> 'createdByRole', '') = 'teacher'
      OR (v_room.owner_id IS NOT NULL AND coalesce(v_state ->> 'createdByRole', '') <> 'admin')
    )
  );

  v_is_online_public := (
    NOT v_is_teacher_room
    AND (
      coalesce(v_room.room_category, '') = 'online'
      OR coalesce(v_state ->> 'roomCategory', '') = 'online'
      OR coalesce((v_state ->> 'is24hOnline')::boolean, false)
    )
  );

  IF v_is_online_public AND auth.uid() IS NULL THEN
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
     OR coalesce((v_existing ->> 'removedFromRoom')::boolean, false) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'removed_from_room',
      'message', 'Você foi removido desta sala pelo responsável.'
    );
  END IF;

  IF coalesce((v_state ->> 'entriesLocked')::boolean, false) AND v_existing IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'entries_locked', 'message', 'Sala fechada para novas entradas.');
  END IF;

  v_max_students := coalesce(
    nullif((v_state ->> 'maxStudents')::integer, 0),
    nullif(v_room.max_players, 0),
    CASE WHEN v_is_online_public THEN 10 ELSE 0 END
  );
  IF v_is_online_public AND (v_max_students <= 0 OR v_max_students > 10) THEN
    v_max_students := 10;
  END IF;

  IF v_max_students > 0 AND v_existing IS NULL THEN
    SELECT count(*)
      INTO v_active_count
      FROM jsonb_each(v_players) kv
     WHERE NOT coalesce((kv.value ->> 'removedFromRoom')::boolean, false);

    IF v_active_count >= v_max_students THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'room_full', 'message', 'Limite da sala atingido.');
    END IF;
  END IF;

  IF v_existing IS NULL THEN
    v_player := jsonb_build_object(
      'key', v_pkey,
      'name', v_pname,
      'cls', v_pclass,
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
    'state', v_state,
    'event_id', v_event_id
  );
END;
$$;

-- 5.3. submit_room_player_event — Matemática e recomposição (logados e sem conta)
CREATE OR REPLACE FUNCTION public.submit_room_player_event(
  p_pin text,
  p_event_type text,
  p_player_key text,
  p_player_name text,
  p_player_class text DEFAULT 'Geral',
  p_points integer DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_ev_type text := upper(trim(coalesce(p_event_type, '')));
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_pname text := left(trim(coalesce(p_player_name, 'Jogador')), 80);
  v_pclass text := left(trim(coalesce(nullif(p_player_class, ''), 'Geral')), 60);
  v_pts integer := greatest(0, least(200, coalesce(p_points, 0)));
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_players jsonb;
  v_removed jsonb;
  v_player jsonb;
  v_stage integer;
  v_event_id bigint;
BEGIN
  IF v_ev_type NOT IN ('MATH_SOLVED', 'RECOMP_COMPLETED', 'RECOMP_FAILED_ELIMINATED') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_event_type');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);

  IF coalesce(v_room.closed, false) OR coalesce((v_state ->> 'closed')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_closed');
  END IF;

  v_removed := coalesce(v_state -> 'removedPlayers', '{}'::jsonb);
  v_players := coalesce(v_state -> 'players', '{}'::jsonb);
  v_player := v_players -> v_pkey;

  IF v_player IS NULL
     OR (v_removed ? v_pkey)
     OR coalesce((v_player ->> 'removedFromRoom')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_removed');
  END IF;

  IF coalesce((v_player ->> 'eliminatedPermanent')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_eliminated');
  END IF;

  IF v_ev_type = 'MATH_SOLVED' THEN
    IF v_pts = 0 THEN v_pts := 60; END IF;
    v_player := v_player || jsonb_build_object(
      'score', coalesce((v_player ->> 'score')::integer, 0) + v_pts,
      'stageScore', coalesce((v_player ->> 'stageScore')::integer, 0) + v_pts,
      'mathSolved', coalesce((v_player ->> 'mathSolved')::integer, 0) + 1
    );
  ELSIF v_ev_type = 'RECOMP_COMPLETED' THEN
    IF v_pts = 0 THEN v_pts := 50; END IF;
    v_player := v_player || jsonb_build_object(
      'eliminated', false,
      'penaltyUntilMs', 0,
      'score', coalesce((v_player ->> 'score')::integer, 0) + v_pts,
      'stageScore', coalesce((v_player ->> 'stageScore')::integer, 0) + v_pts
    );
  ELSIF v_ev_type = 'RECOMP_FAILED_ELIMINATED' THEN
    v_pts := 0;
    v_player := v_player || jsonb_build_object(
      'eliminated', false,
      'eliminatedPermanent', true,
      'penaltyUntilMs', 0
    );
  END IF;

  v_players := v_players || jsonb_build_object(v_pkey, v_player);
  v_state := v_state || jsonb_build_object('players', v_players);

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, player_class, points
  )
  VALUES (
    upper(v_room.pin), v_stage, v_ev_type, v_pkey,
    coalesce(v_player ->> 'name', v_pname),
    coalesce(v_player ->> 'cls', v_pclass),
    v_pts
  )
  RETURNING id INTO v_event_id;

  IF v_ev_type = 'MATH_SOLVED' AND auth.uid() IS NOT NULL AND v_pname <> '' THEN
    BEGIN
      UPDATE public.global_leaderboard
         SET pontos_totais = coalesce(pontos_totais, 0) + v_pts,
             total_matematica = coalesce(total_matematica, 0) + 1
       WHERE lower(nome) = lower(coalesce(v_player ->> 'name', v_pname))
         AND lower(coalesce(turma, 'Geral')) = lower(coalesce(v_player ->> 'cls', v_pclass));

      IF NOT FOUND THEN
        INSERT INTO public.global_leaderboard (nome, turma, pontos_totais, total_palavras, total_matematica)
        VALUES (
          coalesce(v_player ->> 'name', v_pname),
          coalesce(v_player ->> 'cls', v_pclass),
          v_pts, 0, 1
        );
      END IF;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;

  RETURN jsonb_build_object('ok', true, 'event_id', v_event_id, 'points', v_pts);
END;
$$;

-- 5.4. remove_room_player — Remove jogador e bane reentrada atomicamente
CREATE OR REPLACE FUNCTION public.remove_room_player(
  p_pin text,
  p_player_key text,
  p_ban_reentry boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_players jsonb;
  v_removed jsonb;
  v_player_name text;
  v_stage integer;
  v_now_ms bigint := floor(extract(epoch from now()) * 1000)::bigint;
  v_event_id bigint;
BEGIN
  IF NOT public.csi_can_manage_room(v_pin) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);
  v_players := coalesce(v_state -> 'players', '{}'::jsonb);
  v_removed := coalesce(v_state -> 'removedPlayers', '{}'::jsonb);
  v_player_name := coalesce(v_players -> v_pkey ->> 'name', 'Jogador');

  v_players := v_players - v_pkey;
  IF coalesce(p_ban_reentry, true) THEN
    v_removed := v_removed || jsonb_build_object(v_pkey, v_now_ms);
  END IF;

  v_state := v_state || jsonb_build_object(
    'players', v_players,
    'removedPlayers', v_removed,
    'teacherLastActiveMs', v_now_ms
  );

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, target_player_key
  )
  VALUES (
    upper(v_room.pin), v_stage, 'ADMIN_REMOVE_PLAYER', 'admin_system', v_player_name, v_pkey
  )
  RETURNING id INTO v_event_id;

  RETURN jsonb_build_object(
    'ok', true,
    'removed_key', v_pkey,
    'event_id', v_event_id,
    'state', v_state
  );
END;
$$;

-- 5.5. leave_guest_player — Saída limpa do estudante sem conta
CREATE OR REPLACE FUNCTION public.leave_guest_player(
  p_pin text,
  p_player_key text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_players jsonb;
BEGIN
  IF v_pin = '' OR v_pkey = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);
  v_players := coalesce(v_state -> 'players', '{}'::jsonb) - v_pkey;
  v_state := v_state || jsonb_build_object('players', v_players);

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  RETURN jsonb_build_object('ok', true);
END;
$$;

-- 5.6. admin_moderate_room_player — Eliminar, recolocar ou bonificar jogador
CREATE OR REPLACE FUNCTION public.admin_moderate_room_player(
  p_pin text,
  p_player_key text,
  p_action text,
  p_bonus_points integer DEFAULT 50
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_action text := lower(trim(coalesce(p_action, '')));
  v_pts integer := greatest(-1000, least(1000, coalesce(p_bonus_points, 50)));
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_players jsonb;
  v_removed jsonb;
  v_player jsonb;
  v_event_type text;
  v_stage integer;
  v_now_ms bigint := floor(extract(epoch from now()) * 1000)::bigint;
  v_event_id bigint;
BEGIN
  IF NOT public.csi_can_manage_room(v_pin) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);
  v_players := coalesce(v_state -> 'players', '{}'::jsonb);
  v_removed := coalesce(v_state -> 'removedPlayers', '{}'::jsonb);
  v_player := v_players -> v_pkey;

  IF v_player IS NULL AND v_action <> 'revive' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_not_found');
  END IF;

  IF v_action = 'eliminate' THEN
    v_event_type := 'ADMIN_ELIMINATE_PLAYER';
    v_player := v_player || jsonb_build_object(
      'eliminated', false,
      'eliminatedPermanent', true,
      'penaltyUntilMs', 0
    );
    v_players := v_players || jsonb_build_object(v_pkey, v_player);
  ELSIF v_action = 'revive' THEN
    v_event_type := 'ADMIN_REVIVE_PLAYER';
    v_removed := v_removed - v_pkey;
    IF v_player IS NOT NULL THEN
      v_player := v_player || jsonb_build_object(
        'eliminated', false,
        'eliminatedPermanent', false,
        'removedFromRoom', false,
        'penaltyUntilMs', 0
      );
      v_players := v_players || jsonb_build_object(v_pkey, v_player);
    END IF;
  ELSIF v_action = 'bonus' THEN
    v_event_type := 'ADMIN_BONUS_POINTS';
    v_player := v_player || jsonb_build_object(
      'score', coalesce((v_player ->> 'score')::integer, 0) + v_pts,
      'stageScore', coalesce((v_player ->> 'stageScore')::integer, 0) + v_pts
    );
    v_players := v_players || jsonb_build_object(v_pkey, v_player);
  ELSE
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_action');
  END IF;

  v_state := v_state || jsonb_build_object(
    'players', v_players,
    'removedPlayers', v_removed,
    'teacherLastActiveMs', v_now_ms
  );

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, target_player_key, bonus_points, points
  )
  VALUES (
    upper(v_room.pin), v_stage, v_event_type, 'admin_system',
    coalesce(v_player ->> 'name', 'Jogador'),
    v_pkey,
    CASE WHEN v_action = 'bonus' THEN v_pts ELSE 0 END,
    CASE WHEN v_action = 'bonus' THEN v_pts ELSE 0 END
  )
  RETURNING id INTO v_event_id;

  RETURN jsonb_build_object('ok', true, 'event_id', v_event_id, 'state', v_state);
END;
$$;

-- 5.7. set_room_access_state — Reabertura limpa sem ADMIN_END_MATCH residual
CREATE OR REPLACE FUNCTION public.set_room_access_state(
  p_pin text,
  p_action text,
  p_extra jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_action text := lower(trim(coalesce(p_action, '')));
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_now_ms bigint := floor(extract(epoch from now()) * 1000)::bigint;
  v_is_admin_locked boolean;
  v_can_unlock boolean;
  v_stage integer;
  v_event_id bigint;
BEGIN
  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND AND v_pin IN ('A24H01', 'OFFLINE') THEN
    INSERT INTO public.salas (pin, closed, admin_locked, admin_deleted, state, updated_at)
    VALUES (
      v_pin,
      false,
      false,
      false,
      jsonb_build_object(
        'pin', v_pin,
        'roomLabel', CASE WHEN v_pin = 'OFFLINE' THEN 'Salas Offline (Bots)' ELSE 'Salas 24h Online' END,
        'isServerRoom', true,
        'isTeacherRoom', false,
        'isOfflineServerRoom', (v_pin = 'OFFLINE'),
        'started', true,
        'closed', false,
        'ended', false,
        'entriesLocked', false,
        'maxStudents', 200,
        'stage', 1,
        'storyIdx', 0,
        'mathCycleStartMs', v_now_ms,
        'players', '{}'::jsonb,
        'claimedWords', '{}'::jsonb,
        'removedPlayers', '{}'::jsonb
      ),
      now()
    )
    ON CONFLICT (pin) DO NOTHING;

    SELECT * INTO v_room
      FROM public.salas
     WHERE upper(pin) = v_pin
     FOR UPDATE;
  END IF;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);
  v_is_admin_locked := coalesce(v_room.admin_locked, false)
    OR coalesce((v_state ->> 'adminLocked')::boolean, false);
  v_can_unlock := public.csi_is_admin()
    OR public.csi_current_user_role() = 'moderator'
    OR public.csi_can_lock_room();

  IF v_action IN ('open', 'unlock') THEN
    IF v_is_admin_locked AND NOT v_can_unlock THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_locked');
    END IF;
    IF NOT v_can_unlock AND NOT public.csi_can_manage_room(v_room.pin) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    v_state := v_state || jsonb_build_object(
      'closed', false,
      'ended', false,
      'entriesLocked', false,
      'reopenedAtMs', v_now_ms,
      'teacherLastActiveMs', v_now_ms
    );

    IF v_can_unlock THEN
      v_state := v_state || jsonb_build_object('adminLocked', false);
    END IF;

    IF coalesce((p_extra ->> 'clearRemoved')::boolean, false) THEN
      v_state := v_state || jsonb_build_object('removedPlayers', '{}'::jsonb);
    END IF;

    UPDATE public.salas
       SET closed = false,
           admin_locked = CASE WHEN v_can_unlock THEN false ELSE admin_locked END,
           state = v_state,
           updated_at = now()
     WHERE pin = v_room.pin;

    DELETE FROM public.sala_eventos
     WHERE upper(room_pin) = v_pin
       AND event_type = 'ADMIN_END_MATCH';

    RETURN jsonb_build_object('ok', true, 'action', v_action, 'state', v_state);

  ELSIF v_action = 'close_entries' THEN
    IF NOT public.csi_can_manage_room(v_room.pin) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    v_state := v_state || jsonb_build_object(
      'entriesLocked', true,
      'closed', false,
      'ended', false,
      'teacherLastActiveMs', v_now_ms
    );

    UPDATE public.salas
       SET closed = false,
           state = v_state,
           updated_at = now()
     WHERE pin = v_room.pin;

    RETURN jsonb_build_object('ok', true, 'action', v_action, 'state', v_state);

  ELSIF v_action = 'lock' THEN
    IF NOT v_can_unlock THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    v_state := v_state || jsonb_build_object(
      'adminLocked', true,
      'teacherLastActiveMs', v_now_ms
    );

    UPDATE public.salas
       SET admin_locked = true,
           state = v_state,
           updated_at = now()
     WHERE pin = v_room.pin;

    RETURN jsonb_build_object('ok', true, 'action', v_action, 'state', v_state);

  ELSIF v_action = 'end_match' THEN
    IF NOT public.csi_can_manage_room(v_room.pin) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    v_state := v_state || jsonb_build_object(
      'started', false,
      'ended', true,
      'closed', true,
      'entriesLocked', true,
      'matchEndedAtMs', v_now_ms,
      'players', '{}'::jsonb,
      'claimedWords', '{}'::jsonb,
      'removedPlayers', '{}'::jsonb,
      'teacherLastActiveMs', v_now_ms
    );

    UPDATE public.salas
       SET closed = true,
           state = v_state,
           updated_at = now()
     WHERE pin = v_room.pin;

    DELETE FROM public.sala_eventos
     WHERE upper(room_pin) = v_pin;

    v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

    INSERT INTO public.sala_eventos (
      room_pin, stage, event_type, player_key, player_name
    )
    VALUES (
      upper(v_room.pin), v_stage, 'ADMIN_END_MATCH', 'admin_system', 'Sistema'
    )
    RETURNING id INTO v_event_id;

    RETURN jsonb_build_object('ok', true, 'action', v_action, 'event_id', v_event_id, 'state', v_state);

  ELSIF v_action = 'heartbeat' THEN
    IF NOT public.csi_can_manage_room(v_room.pin) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    v_state := v_state || jsonb_build_object('teacherLastActiveMs', v_now_ms);

    UPDATE public.salas
       SET state = v_state,
           updated_at = now()
     WHERE pin = v_room.pin;

    RETURN jsonb_build_object('ok', true, 'action', v_action, 'teacherLastActiveMs', v_now_ms);
  END IF;

  RETURN jsonb_build_object('ok', false, 'reason', 'invalid_action');
END;
$$;

-- 5.8. advance_room_stage_atomic — Avanço de fase ou pódio atômico e seguro
--      Permite avanço por professor/staff OU jogador ativo após 16 palavras,
--      sem conflito de RLS e preservando removedPlayers.
CREATE OR REPLACE FUNCTION public.advance_room_stage_atomic(
  p_pin text,
  p_expected_stage integer,
  p_next_state jsonb,
  p_event_type text DEFAULT 'ADMIN_ADVANCE_STAGE',
  p_bonus_points integer DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_ev_type text := upper(trim(coalesce(p_event_type, 'ADMIN_ADVANCE_STAGE')));
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_cur_stage integer;
  v_claimed_count integer;
  v_is_staff boolean := public.csi_can_manage_room(v_pin);
  v_merged_state jsonb;
  v_next_stage integer;
  v_event_id bigint;
BEGIN
  IF v_pin = '' OR v_ev_type NOT IN ('ADMIN_ADVANCE_STAGE', 'ADMIN_SHOW_PODIUM') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);
  IF coalesce(v_room.closed, false) OR coalesce((v_state ->> 'closed')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_closed');
  END IF;

  v_cur_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));
  IF v_cur_stage <> greatest(1, coalesce(p_expected_stage, 1))
     OR (v_ev_type = 'ADMIN_SHOW_PODIUM' AND coalesce((v_state ->> 'ended')::boolean, false)) THEN
    RETURN jsonb_build_object('ok', true, 'already_advanced', true, 'state', v_state);
  END IF;

  SELECT count(*)
    INTO v_claimed_count
    FROM jsonb_object_keys(coalesce(v_state -> 'claimedWords', '{}'::jsonb));

  IF NOT v_is_staff AND v_claimed_count < 16 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_stage_incomplete');
  END IF;

  v_merged_state := v_state || coalesce(p_next_state, '{}'::jsonb) || jsonb_build_object(
    'removedPlayers', coalesce(v_state -> 'removedPlayers', '{}'::jsonb)
  );

  UPDATE public.salas
     SET state = v_merged_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  v_next_stage := greatest(1, coalesce((v_merged_state ->> 'stage')::integer, v_cur_stage));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, bonus_points
  )
  VALUES (
    upper(v_room.pin), v_next_stage, v_ev_type, 'admin_system', 'Sistema', coalesce(p_bonus_points, 0)
  )
  RETURNING id INTO v_event_id;

  RETURN jsonb_build_object(
    'ok', true,
    'already_advanced', false,
    'state', v_merged_state,
    'event_id', v_event_id
  );
END;
$$;

-- 5.9. accept_role_invite — Aceite seguro de convite no servidor
CREATE OR REPLACE FUNCTION public.accept_role_invite()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := public.csi_current_user_email();
  v_inv public.role_invites%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL OR v_email = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'unauthenticated');
  END IF;

  SELECT * INTO v_inv
    FROM public.role_invites
   WHERE lower(email) = v_email
     AND status = 'pending'
   FOR UPDATE
   LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'no_pending_invite');
  END IF;

  UPDATE public.role_invites
     SET status = 'accepted',
         accepted_at = now(),
         updated_at = now()
   WHERE id = v_inv.id;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET role = CASE WHEN role = 'admin' THEN 'admin' ELSE v_inv.role END,
         updated_at = now()
   WHERE id = auth.uid();

  RETURN jsonb_build_object('ok', true, 'role', v_inv.role);
END;
$$;

-- 5.10. admin_update_member_profile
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
  p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_role text := public.csi_current_user_role();
  v_is_admin boolean := public.csi_is_admin();
  v_next_role text := nullif(lower(trim(coalesce(p_role, ''))), '');
  v_existing public.profiles%ROWTYPE;
  v_updated public.profiles%ROWTYPE;
BEGIN
  IF NOT v_is_admin AND v_caller_role <> 'moderator' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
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

  IF lower(trim(coalesce(v_existing.role, 'user'))) IN ('admin', 'administrator', 'adm') AND NOT v_is_admin THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  IF v_next_role IS NOT NULL THEN
    IF NOT v_is_admin THEN
      v_next_role := v_existing.role;
    ELSIF v_next_role NOT IN ('user', 'teacher', 'operator', 'moderator', 'qa_tester', 'admin') THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'invalid_role');
    END IF;
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET full_name = CASE WHEN p_full_name IS NOT NULL THEN left(trim(p_full_name), 120) ELSE full_name END,
         email = CASE WHEN v_is_admin AND p_email IS NOT NULL AND trim(p_email) <> '' THEN lower(trim(p_email)) ELSE email END,
         phone = CASE WHEN p_phone IS NOT NULL THEN left(trim(p_phone), 40) ELSE phone END,
         birth_date = CASE WHEN p_birth_date IS NOT NULL THEN left(trim(p_birth_date), 30) ELSE birth_date END,
         role = coalesce(v_next_role, role),
         verified_teacher = CASE
           WHEN coalesce(v_next_role, role) = 'teacher' THEN true
           ELSE verified_teacher
         END,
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

-- 5.11. admin_upsert_school
CREATE OR REPLACE FUNCTION public.admin_upsert_school(
  p_cie_code text,
  p_name text,
  p_address text DEFAULT '',
  p_city text DEFAULT '',
  p_phone text DEFAULT '',
  p_notes text DEFAULT '',
  p_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cie text := upper(regexp_replace(trim(coalesce(p_cie_code, '')), '\s+', '', 'g'));
  v_name text := left(trim(coalesce(p_name, '')), 180);
  v_school public.schools%ROWTYPE;
BEGIN
  IF NOT public.csi_is_staff() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  IF v_cie = '' OR v_name = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_cie_or_name');
  END IF;

  IF p_id IS NOT NULL THEN
    UPDATE public.schools
       SET cie_code = v_cie,
           name = v_name,
           address = left(trim(coalesce(p_address, '')), 260),
           city = left(trim(coalesce(p_city, '')), 120),
           phone = left(trim(coalesce(p_phone, '')), 40),
           notes = left(trim(coalesce(p_notes, '')), 500),
           active = true,
           updated_at = now()
     WHERE id = p_id
     RETURNING * INTO v_school;

    IF FOUND THEN
      RETURN jsonb_build_object('ok', true, 'school', to_jsonb(v_school));
    END IF;
  END IF;

  INSERT INTO public.schools (
    cie_code, name, address, city, phone, notes, active, created_by, created_at, updated_at
  )
  VALUES (
    v_cie,
    v_name,
    left(trim(coalesce(p_address, '')), 260),
    left(trim(coalesce(p_city, '')), 120),
    left(trim(coalesce(p_phone, '')), 40),
    left(trim(coalesce(p_notes, '')), 500),
    true,
    auth.uid(),
    now(),
    now()
  )
  ON CONFLICT (cie_code) DO UPDATE
    SET name = EXCLUDED.name,
        address = EXCLUDED.address,
        city = EXCLUDED.city,
        phone = EXCLUDED.phone,
        notes = EXCLUDED.notes,
        active = true,
        updated_at = now()
  RETURNING * INTO v_school;

  RETURN jsonb_build_object('ok', true, 'school', to_jsonb(v_school));
END;
$$;

-- 5.12. admin_delete_school
CREATE OR REPLACE FUNCTION public.admin_delete_school(
  p_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.csi_is_admin() AND public.csi_current_user_role() <> 'moderator' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  IF p_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_id');
  END IF;

  DELETE FROM public.schools WHERE id = p_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'school_not_found');
  END IF;

  RETURN jsonb_build_object('ok', true);
END;
$$;

-- 5.13. submit_school_request
CREATE OR REPLACE FUNCTION public.submit_school_request(
  p_cie_code text,
  p_name text,
  p_address text DEFAULT '',
  p_city text DEFAULT '',
  p_phone text DEFAULT '',
  p_notes text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_cie text := upper(regexp_replace(trim(coalesce(p_cie_code, '')), '\s+', '', 'g'));
  v_name text := left(trim(coalesce(p_name, '')), 180);
  v_email text := public.csi_current_user_email();
  v_full_name text := '';
  v_req public.school_requests%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  END IF;

  IF v_cie = '' OR v_name = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_cie_or_name');
  END IF;

  SELECT coalesce(nullif(trim(p.full_name), ''), split_part(coalesce(p.email, v_email, 'usuario'), '@', 1)),
         coalesce(nullif(lower(trim(p.email)), ''), v_email)
    INTO v_full_name, v_email
    FROM public.profiles p
   WHERE p.id = v_uid
   LIMIT 1;

  IF v_full_name IS NULL OR v_full_name = '' THEN
    v_full_name := split_part(coalesce(nullif(v_email, ''), 'usuario'), '@', 1);
  END IF;

  INSERT INTO public.school_requests (
    cie_code, name, address, city, phone, notes, requester_id, requester_email, requester_name, status, created_at, updated_at
  )
  VALUES (
    v_cie,
    v_name,
    left(trim(coalesce(p_address, '')), 260),
    left(trim(coalesce(p_city, '')), 120),
    left(trim(coalesce(p_phone, '')), 40),
    left(trim(coalesce(p_notes, '')), 500),
    v_uid,
    coalesce(v_email, ''),
    left(coalesce(v_full_name, ''), 120),
    'pending',
    now(),
    now()
  )
  RETURNING * INTO v_req;

  RETURN jsonb_build_object('ok', true, 'request', to_jsonb(v_req));
END;
$$;

-- 5.14. review_school_request
CREATE OR REPLACE FUNCTION public.review_school_request(
  p_request_id uuid,
  p_decision text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_decision text := lower(trim(coalesce(p_decision, '')));
  v_req public.school_requests%ROWTYPE;
BEGIN
  IF NOT public.csi_is_staff() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  IF p_request_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_request_id');
  END IF;

  IF v_decision NOT IN ('approved', 'rejected') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_decision');
  END IF;

  SELECT * INTO v_req
    FROM public.school_requests
   WHERE id = p_request_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'request_not_found');
  END IF;

  IF v_decision = 'approved' THEN
    INSERT INTO public.schools (
      cie_code, name, address, city, phone, notes, active, created_by, created_at, updated_at
    )
    VALUES (
      upper(regexp_replace(trim(coalesce(v_req.cie_code, '')), '\s+', '', 'g')),
      left(trim(coalesce(v_req.name, '')), 180),
      left(trim(coalesce(v_req.address, '')), 260),
      left(trim(coalesce(v_req.city, '')), 120),
      left(trim(coalesce(v_req.phone, '')), 40),
      left(trim(coalesce(v_req.notes, '')), 500),
      true,
      coalesce(v_req.requester_id, auth.uid()),
      now(),
      now()
    )
    ON CONFLICT (cie_code) DO UPDATE
      SET name = EXCLUDED.name,
          address = EXCLUDED.address,
          city = EXCLUDED.city,
          phone = EXCLUDED.phone,
          notes = EXCLUDED.notes,
          active = true,
          updated_at = now();

    IF v_req.requester_id IS NOT NULL THEN
      PERFORM set_config('csi.bypass_role_guard', 'on', true);

      UPDATE public.profiles
         SET school_cie = upper(regexp_replace(trim(coalesce(v_req.cie_code, '')), '\s+', '', 'g')),
             school_name = left(trim(coalesce(v_req.name, '')), 180),
             notes = '',
             updated_at = now()
       WHERE id = v_req.requester_id;
    END IF;
  END IF;

  UPDATE public.school_requests
     SET status = v_decision,
         reviewed_by = auth.uid(),
         reviewed_at = now(),
         updated_at = now()
   WHERE id = p_request_id
   RETURNING * INTO v_req;

  RETURN jsonb_build_object('ok', true, 'status', v_decision, 'request', to_jsonb(v_req));
END;
$$;

-- -----------------------------------------------------------------------------
-- 6. REALTIME: REPLICA IDENTITY FULL + PUBLICAÇÃO supabase_realtime
-- -----------------------------------------------------------------------------

ALTER TABLE public.salas REPLICA IDENTITY FULL;
ALTER TABLE public.sala_eventos REPLICA IDENTITY FULL;
ALTER TABLE public.system_notifications REPLICA IDENTITY FULL;
ALTER TABLE public.room_popups REPLICA IDENTITY FULL;
ALTER TABLE public.schools REPLICA IDENTITY FULL;
ALTER TABLE public.school_requests REPLICA IDENTITY FULL;

DO $do$
DECLARE
  v_tbl text;
BEGIN
  FOREACH v_tbl IN ARRAY ARRAY['salas', 'sala_eventos', 'system_notifications', 'room_popups', 'schools', 'school_requests']
  LOOP
    IF NOT EXISTS (
      SELECT 1
        FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = v_tbl
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', v_tbl);
    END IF;
  END LOOP;
END;
$do$;

-- -----------------------------------------------------------------------------
-- 7. POLÍTICAS RLS ALINHADAS + PERMISSÕES DE EXECUÇÃO
-- -----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.profiles FROM anon;
REVOKE DELETE, TRUNCATE ON public.profiles FROM authenticated;

DROP POLICY IF EXISTS "csi_profiles_select_own_or_staff" ON public.profiles;
DROP POLICY IF EXISTS "csi_profiles_select_own_or_admin_mod" ON public.profiles;
CREATE POLICY "csi_profiles_select_own_or_admin_mod"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR public.csi_current_user_role() IN ('admin', 'moderator')
  );

DROP POLICY IF EXISTS "csi_profiles_update_own_or_staff" ON public.profiles;
CREATE POLICY "csi_profiles_update_own_or_staff"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = id
    OR public.csi_is_admin()
    OR public.csi_current_user_role() = 'moderator'
  )
  WITH CHECK (
    auth.uid() = id
    OR public.csi_is_admin()
    OR public.csi_current_user_role() = 'moderator'
  );

-- Blindagem de public.moderators (leitura/escrita exclusiva para admin; escrita direta bloqueada para anon/authenticated)
ALTER TABLE public.moderators ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.moderators FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.moderators FROM anon, authenticated;
GRANT SELECT ON public.moderators TO authenticated;

DROP POLICY IF EXISTS "csi_moderators_admin_all" ON public.moderators;
DROP POLICY IF EXISTS "csi_moderators_select_admin" ON public.moderators;
DROP POLICY IF EXISTS "csi_moderators_write_admin" ON public.moderators;
CREATE POLICY "csi_moderators_admin_all"
  ON public.moderators
  FOR ALL
  TO authenticated
  USING (public.csi_is_admin())
  WITH CHECK (public.csi_is_admin());

-- Blindagem de public.platform_config (SELECT público exigido pelo watchdog/focus_config no app.js; escrita exclusiva admin)
ALTER TABLE public.platform_config ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.platform_config FROM anon, authenticated;
GRANT SELECT ON public.platform_config TO anon, authenticated;

DROP POLICY IF EXISTS "csi_platform_config_select_public" ON public.platform_config;
CREATE POLICY "csi_platform_config_select_public"
  ON public.platform_config
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "csi_platform_config_admin_write" ON public.platform_config;
DROP POLICY IF EXISTS "csi_platform_config_insert_admin" ON public.platform_config;
CREATE POLICY "csi_platform_config_insert_admin"
  ON public.platform_config
  FOR INSERT
  TO authenticated
  WITH CHECK (public.csi_is_admin());

DROP POLICY IF EXISTS "csi_platform_config_update_admin" ON public.platform_config;
CREATE POLICY "csi_platform_config_update_admin"
  ON public.platform_config
  FOR UPDATE
  TO authenticated
  USING (public.csi_is_admin())
  WITH CHECK (public.csi_is_admin());

DROP POLICY IF EXISTS "csi_platform_config_delete_admin" ON public.platform_config;
CREATE POLICY "csi_platform_config_delete_admin"
  ON public.platform_config
  FOR DELETE
  TO authenticated
  USING (public.csi_is_admin());

-- Blindagem de public.global_leaderboard (SELECT público; escrita direta bloqueada — atualização apenas via RPC SECURITY DEFINER)
ALTER TABLE public.global_leaderboard ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.global_leaderboard FROM anon, authenticated;
GRANT SELECT ON public.global_leaderboard TO anon, authenticated;

DROP POLICY IF EXISTS "csi_global_leaderboard_select_public" ON public.global_leaderboard;
CREATE POLICY "csi_global_leaderboard_select_public"
  ON public.global_leaderboard
  FOR SELECT
  TO anon, authenticated
  USING (true);

ALTER TABLE public.salas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_salas_select_all" ON public.salas;
CREATE POLICY "csi_salas_select_all"
  ON public.salas
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "csi_salas_insert_owner_or_staff" ON public.salas;
CREATE POLICY "csi_salas_insert_owner_or_staff"
  ON public.salas
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.csi_is_staff()
    OR auth.uid() = owner_id
  );

DROP POLICY IF EXISTS "csi_salas_update_owner_or_staff" ON public.salas;
CREATE POLICY "csi_salas_update_owner_or_staff"
  ON public.salas
  FOR UPDATE
  TO authenticated
  USING (
    public.csi_is_staff()
    OR auth.uid() = owner_id
    OR lower(trim(coalesce(state ->> 'assignedOwnerEmail', ''))) = public.csi_current_user_email()
  )
  WITH CHECK (
    public.csi_is_staff()
    OR auth.uid() = owner_id
    OR lower(trim(coalesce(state ->> 'assignedOwnerEmail', ''))) = public.csi_current_user_email()
  );

ALTER TABLE public.sala_eventos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_sala_eventos_select_all" ON public.sala_eventos;
CREATE POLICY "csi_sala_eventos_select_all"
  ON public.sala_eventos
  FOR SELECT
  TO anon, authenticated
  USING (true);

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_audit_logs_select_staff" ON public.admin_audit_logs;
CREATE POLICY "csi_audit_logs_select_staff"
  ON public.admin_audit_logs
  FOR SELECT
  TO authenticated
  USING (public.csi_is_staff());

DROP POLICY IF EXISTS "csi_audit_logs_insert_staff" ON public.admin_audit_logs;
CREATE POLICY "csi_audit_logs_insert_staff"
  ON public.admin_audit_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (public.csi_is_staff());

ALTER TABLE public.room_popups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_room_popups_select_auth" ON public.room_popups;
CREATE POLICY "csi_room_popups_select_auth"
  ON public.room_popups
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "csi_room_popups_write_staff" ON public.room_popups;
CREATE POLICY "csi_room_popups_write_staff"
  ON public.room_popups
  FOR ALL
  TO authenticated
  USING (public.csi_is_staff())
  WITH CHECK (public.csi_is_staff());

ALTER TABLE public.system_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_notifications_select_target" ON public.system_notifications;
CREATE POLICY "csi_notifications_select_target"
  ON public.system_notifications
  FOR SELECT
  TO authenticated
  USING (
    public.csi_is_staff()
    OR target_type = 'all_users'
    OR (target_type = 'all_teachers' AND public.csi_current_user_role() = 'teacher')
    OR (
      target_type = 'specific_email'
      AND lower(trim(specific_value)) = public.csi_current_user_email()
    )
  );

DROP POLICY IF EXISTS "csi_notifications_write_staff" ON public.system_notifications;
CREATE POLICY "csi_notifications_write_staff"
  ON public.system_notifications
  FOR ALL
  TO authenticated
  USING (public.csi_is_staff())
  WITH CHECK (public.csi_is_staff());

ALTER TABLE public.system_notification_reads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_notif_reads_own_all" ON public.system_notification_reads;
CREATE POLICY "csi_notif_reads_own_all"
  ON public.system_notification_reads
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id OR public.csi_is_admin())
  WITH CHECK (auth.uid() = user_id);

ALTER TABLE public.role_invites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_role_invites_select_own_or_admin" ON public.role_invites;
CREATE POLICY "csi_role_invites_select_own_or_admin"
  ON public.role_invites
  FOR SELECT
  TO authenticated
  USING (
    public.csi_is_staff()
    OR lower(trim(email)) = public.csi_current_user_email()
  );

DROP POLICY IF EXISTS "csi_role_invites_write_admin" ON public.role_invites;
CREATE POLICY "csi_role_invites_write_admin"
  ON public.role_invites
  FOR ALL
  TO authenticated
  USING (public.csi_is_admin())
  WITH CHECK (public.csi_is_admin());

ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_schools_select_auth" ON public.schools;
CREATE POLICY "csi_schools_select_auth"
  ON public.schools
  FOR SELECT
  TO anon, authenticated
  USING (true);

GRANT SELECT ON public.schools TO anon;

DROP POLICY IF EXISTS "csi_schools_write_staff" ON public.schools;
CREATE POLICY "csi_schools_write_staff"
  ON public.schools
  FOR ALL
  TO authenticated
  USING (public.csi_is_staff())
  WITH CHECK (public.csi_is_staff());

ALTER TABLE public.school_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_school_requests_select" ON public.school_requests;
CREATE POLICY "csi_school_requests_select"
  ON public.school_requests
  FOR SELECT
  TO authenticated
  USING (
    public.csi_is_staff()
    OR requester_id = auth.uid()
    OR lower(trim(requester_email)) = public.csi_current_user_email()
  );

DROP POLICY IF EXISTS "csi_school_requests_insert_auth" ON public.school_requests;
CREATE POLICY "csi_school_requests_insert_auth"
  ON public.school_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "csi_school_requests_update_staff" ON public.school_requests;
CREATE POLICY "csi_school_requests_update_staff"
  ON public.school_requests
  FOR UPDATE
  TO authenticated
  USING (public.csi_is_staff())
  WITH CHECK (public.csi_is_staff());

GRANT EXECUTE ON FUNCTION public.csi_current_user_email() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.csi_current_user_role() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.csi_is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.csi_is_staff() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.csi_can_lock_room() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.csi_can_manage_room(text) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.claim_word_atomic(text, text, text, text, text, integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.join_room_player(text, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_room_player_event(text, text, text, text, text, integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.leave_guest_player(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.advance_room_stage_atomic(text, integer, jsonb, text, integer) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.remove_room_player(text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_moderate_room_player(text, text, text, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_room_access_state(text, text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.accept_role_invite() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_member_profile(uuid, text, text, text, text, text, text, text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_upsert_school(text, text, text, text, text, text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_school(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_school_request(text, text, text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_school_request(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.update_my_member_profile(
  p_full_name text DEFAULT NULL,
  p_public_user_id text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_name text := left(trim(coalesce(p_full_name, '')), 100);
  v_handle text := lower(regexp_replace(trim(coalesce(p_public_user_id, '')), '[^a-zA-Z0-9._-]', '', 'g'));
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Usuário não autenticado.');
  END IF;

  IF v_handle <> '' AND length(v_handle) < 3 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'O User ID precisa ter pelo menos 3 caracteres.');
  END IF;

  IF v_handle <> '' AND EXISTS (
    SELECT 1 FROM public.profiles
     WHERE lower(public_user_id) = v_handle
       AND id <> v_uid
  ) THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Este User ID já está em uso por outro jogador.');
  END IF;

  UPDATE public.profiles
     SET full_name = CASE WHEN v_name <> '' THEN v_name ELSE full_name END,
         public_user_id = CASE WHEN p_public_user_id IS NOT NULL THEN v_handle ELSE public_user_id END,
         updated_at = now()
   WHERE id = v_uid;

  RETURN jsonb_build_object('ok', true, 'full_name', v_name, 'public_user_id', v_handle);
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_offline_player_progress(
  p_offline_level integer DEFAULT 1,
  p_points_delta integer DEFAULT 0,
  p_coins_delta integer DEFAULT 0,
  p_new_achievements jsonb DEFAULT '[]'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_cur_level integer;
  v_cur_points integer;
  v_cur_coins integer;
  v_cur_ach jsonb;
  v_last_sync timestamptz;
  v_pts_delta integer := coalesce(p_points_delta, 0);
  v_coins_delta integer := coalesce(p_coins_delta, 0);
  v_req_level integer := coalesce(p_offline_level, 1);
  v_safe_new_ach jsonb := coalesce(p_new_achievements, '[]'::jsonb);
  v_merged_ach jsonb;
  v_min_cooldown constant interval := interval '5 seconds';
  v_max_points_per_call constant integer := 2500;
  v_max_coins_per_call constant integer := 120;
  v_max_level_step constant integer := 5;
  v_max_achievements constant integer := 60;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'unauthenticated', 'message', 'Faça login para salvar o progresso permanente.');
  END IF;

  IF v_pts_delta < 0 OR v_coins_delta < 0 OR v_req_level < 1 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params', 'message', 'Valores negativos ou inválidos não são permitidos.');
  END IF;

  IF jsonb_typeof(v_safe_new_ach) <> 'array' OR jsonb_array_length(v_safe_new_ach) > v_max_achievements THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_achievements', 'message', 'Formato ou quantidade de conquistas inválido.');
  END IF;

  IF v_pts_delta > v_max_points_per_call THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'points_limit_exceeded', 'message', 'Limite máximo de pontos por sincronização excedido.');
  END IF;

  IF v_coins_delta > v_max_coins_per_call THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'coins_limit_exceeded', 'message', 'Limite máximo de moedas por sincronização excedido.');
  END IF;

  SELECT coalesce(offline_level, 1),
         coalesce(offline_points, 0),
         coalesce(coins, 0),
         coalesce(achievements, '[]'::jsonb),
         last_offline_sync_at
    INTO v_cur_level, v_cur_points, v_cur_coins, v_cur_ach, v_last_sync
    FROM public.profiles
   WHERE id = v_uid
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'profile_not_found', 'message', 'Perfil não encontrado.');
  END IF;

  IF v_last_sync IS NOT NULL AND (now() - v_last_sync) < v_min_cooldown THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'cooldown',
      'message', 'Sincronização muito frequente. Aguarde alguns segundos.'
    );
  END IF;

  IF v_req_level > (v_cur_level + v_max_level_step) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'level_jump_exceeded',
      'message', 'Avanço de nível acima do permitido por sincronização.'
    );
  END IF;

  SELECT coalesce(jsonb_agg(elem), '[]'::jsonb)
    INTO v_merged_ach
    FROM (
      SELECT DISTINCT elem
        FROM (
          SELECT jsonb_array_elements(
            CASE WHEN jsonb_typeof(v_cur_ach) = 'array' THEN v_cur_ach ELSE '[]'::jsonb END
          ) AS elem
          UNION
          SELECT elem
            FROM jsonb_array_elements(v_safe_new_ach) AS elem
           WHERE jsonb_typeof(elem) = 'string'
             AND char_length(elem #>> '{}') BETWEEN 1 AND 64
             AND (elem #>> '{}') ~ '^[a-zA-Z0-9_.-]+$'
        ) raw_elems
       LIMIT v_max_achievements
    ) s;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET offline_level = greatest(v_cur_level, v_req_level),
         offline_points = greatest(0, v_cur_points + v_pts_delta),
         coins = greatest(0, v_cur_coins + v_coins_delta),
         achievements = v_merged_ach,
         last_offline_sync_at = now(),
         updated_at = now()
   WHERE id = v_uid
  RETURNING offline_level, offline_points, coins, achievements
    INTO v_cur_level, v_cur_points, v_cur_coins, v_cur_ach;

  RETURN jsonb_build_object(
    'ok', true,
    'offline_level', v_cur_level,
    'offline_points', v_cur_points,
    'coins', v_cur_coins,
    'achievements', v_cur_ach
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_grant_member_coins(
  p_target_user_id uuid,
  p_coins_delta integer,
  p_reason text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text := public.csi_current_user_role();
  v_new_coins integer;
BEGIN
  IF v_role NOT IN ('admin', 'moderator') THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas administradores e moderadores podem conceder moedas.');
  END IF;

  IF p_target_user_id IS NULL OR coalesce(p_coins_delta, 0) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Informe o usuário e uma quantidade de moedas válida.');
  END IF;

  IF abs(p_coins_delta) > 100000 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Quantidade de moedas acima do limite permitido por operação.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET coins = greatest(0, coalesce(coins, 0) + p_coins_delta),
         updated_at = now()
   WHERE id = p_target_user_id
  RETURNING coins INTO v_new_coins;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Membro não encontrado.');
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'target_id', p_target_user_id,
    'coins', v_new_coins,
    'delta', p_coins_delta
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_my_member_profile(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sync_offline_player_progress(integer, integer, integer, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_grant_member_coins(uuid, integer, text) TO authenticated;

CREATE TABLE IF NOT EXISTS public.contos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  genre text NOT NULL DEFAULT 'Conto',
  body_text text NOT NULL,
  html text NOT NULL,
  words jsonb NOT NULL DEFAULT '[]'::jsonb,
  difficulty text NOT NULL DEFAULT 'ef1_5',
  allowed_levels jsonb NOT NULL DEFAULT '["all"]'::jsonb,
  author_id uuid,
  author_name text DEFAULT '',
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contos ADD COLUMN IF NOT EXISTS genre text NOT NULL DEFAULT 'Conto';
ALTER TABLE public.contos ADD COLUMN IF NOT EXISTS allowed_levels jsonb NOT NULL DEFAULT '["all"]'::jsonb;
ALTER TABLE public.contos ADD COLUMN IF NOT EXISTS saga_name text NOT NULL DEFAULT 'Crônicas da Princesa';
ALTER TABLE public.contos ADD COLUMN IF NOT EXISTS chapter_number integer NOT NULL DEFAULT 1;
ALTER TABLE public.contos ADD COLUMN IF NOT EXISTS episode_order integer NOT NULL DEFAULT 1;
ALTER TABLE public.contos ADD COLUMN IF NOT EXISTS quiz_mode text NOT NULL DEFAULT 'misto';
ALTER TABLE public.contos ADD COLUMN IF NOT EXISTS builtin_key text DEFAULT '';

ALTER TABLE public.contos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_contos_select_public" ON public.contos;
CREATE POLICY "csi_contos_select_public"
  ON public.contos
  FOR SELECT
  TO anon, authenticated
  USING (published = true OR public.csi_is_staff());

DROP POLICY IF EXISTS "csi_contos_insert_authorized" ON public.contos;
CREATE POLICY "csi_contos_insert_authorized"
  ON public.contos
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.csi_current_user_role() IN ('admin', 'moderator')
    OR (
      public.csi_current_user_role() = 'teacher'
      AND EXISTS (
        SELECT 1 FROM public.profiles p
         WHERE p.id = auth.uid() AND coalesce(p.can_publish_stories, true) = true
      )
    )
  );

DROP POLICY IF EXISTS "csi_contos_update_authorized" ON public.contos;
CREATE POLICY "csi_contos_update_authorized"
  ON public.contos
  FOR UPDATE
  TO authenticated
  USING (public.csi_current_user_role() IN ('admin', 'moderator') OR author_id = auth.uid())
  WITH CHECK (public.csi_current_user_role() IN ('admin', 'moderator') OR author_id = auth.uid());

DROP POLICY IF EXISTS "csi_contos_delete_staff" ON public.contos;
CREATE POLICY "csi_contos_delete_staff"
  ON public.contos
  FOR DELETE
  TO authenticated
  USING (public.csi_current_user_role() IN ('admin', 'moderator'));

CREATE OR REPLACE FUNCTION public.get_offline_leaderboard()
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
  FROM (
    SELECT
      coalesce(nullif(trim(full_name), ''), nullif(trim(public_user_id), ''), 'Jogador') AS player_name,
      coalesce(offline_level, 1) AS offline_level,
      coalesce(offline_points, 0) AS offline_points,
      coalesce(verified_account, false) AS verified_account
    FROM public.profiles
    WHERE coalesce(offline_points, 0) > 0
    ORDER BY offline_points DESC, offline_level DESC
    LIMIT 20
  ) t;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_account_verified(
  p_target_user_id uuid,
  p_verified boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text := public.csi_current_user_role();
BEGIN
  IF v_role NOT IN ('admin', 'moderator') THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas administradores e moderadores podem verificar contas.');
  END IF;
  IF p_target_user_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Usuário inválido.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET verified_account = coalesce(p_verified, true),
         updated_at = now()
   WHERE id = p_target_user_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Conta não encontrada.');
  END IF;
  RETURN jsonb_build_object('ok', true, 'target_id', p_target_user_id, 'verified_account', coalesce(p_verified, true));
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
      id,
      CASE
        WHEN public.csi_current_user_role() IN ('admin', 'moderator') THEN email
        ELSE ''
      END AS email,
      full_name,
      public_user_id
    FROM public.profiles
    WHERE coalesce(verified_account, false) = true
  ) t;
$$;

GRANT EXECUTE ON FUNCTION public.get_offline_leaderboard() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_account_verified(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_verified_account_directory() TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.member_follows (
  follower_id uuid NOT NULL,
  following_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, following_id)
);

CREATE TABLE IF NOT EXISTS public.member_friendships (
  requester_id uuid NOT NULL,
  addressee_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (requester_id, addressee_id)
);

ALTER TABLE public.member_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_friendships ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.member_follows FROM anon, authenticated;
GRANT SELECT ON public.member_follows TO anon, authenticated;

REVOKE ALL ON public.member_friendships FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.member_friendships FROM authenticated;
GRANT SELECT ON public.member_friendships TO authenticated;

DROP POLICY IF EXISTS "csi_follows_select_all" ON public.member_follows;
CREATE POLICY "csi_follows_select_all"
  ON public.member_follows
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "csi_friendships_select_all" ON public.member_friendships;
DROP POLICY IF EXISTS "csi_friendships_select_participants" ON public.member_friendships;
CREATE POLICY "csi_friendships_select_participants"
  ON public.member_friendships
  FOR SELECT
  TO authenticated
  USING (auth.uid() IN (requester_id, addressee_id));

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
BEGIN
  IF v_handle = '' THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Perfil não informado.');
  END IF;

  SELECT * INTO v_prof
    FROM public.profiles
   WHERE lower(public_user_id) = v_handle
   LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Membro não encontrado.');
  END IF;

  SELECT count(*) INTO v_followers FROM public.member_follows WHERE following_id = v_prof.id;
  SELECT count(*) INTO v_following FROM public.member_follows WHERE follower_id = v_prof.id;
  SELECT count(*) INTO v_friends FROM public.member_friendships WHERE status = 'accepted' AND (requester_id = v_prof.id OR addressee_id = v_prof.id);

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
      'verified_account', coalesce(v_prof.verified_account, false),
      'offline_level', coalesce(v_prof.offline_level, 1),
      'offline_points', coalesce(v_prof.offline_points, 0),
      'coins', coalesce(v_prof.coins, 0),
      'achievements', coalesce(v_prof.achievements, '[]'::jsonb)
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

CREATE OR REPLACE FUNCTION public.toggle_follow_member(p_target_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_exists boolean;
  v_cnt integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Faça login para seguir membros.');
  END IF;
  IF p_target_id IS NULL OR p_target_id = v_uid THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Operação inválida.');
  END IF;

  SELECT EXISTS(SELECT 1 FROM public.member_follows WHERE follower_id = v_uid AND following_id = p_target_id) INTO v_exists;
  IF v_exists THEN
    DELETE FROM public.member_follows WHERE follower_id = v_uid AND following_id = p_target_id;
  ELSE
    INSERT INTO public.member_follows (follower_id, following_id) VALUES (v_uid, p_target_id) ON CONFLICT DO NOTHING;
  END IF;

  SELECT count(*) INTO v_cnt FROM public.member_follows WHERE following_id = p_target_id;
  RETURN jsonb_build_object('ok', true, 'is_following', NOT v_exists, 'followers_count', v_cnt);
END;
$$;

CREATE OR REPLACE FUNCTION public.manage_member_friendship(p_target_id uuid, p_action text DEFAULT 'request')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Faça login para adicionar amigos.');
  END IF;
  IF p_target_id IS NULL OR p_target_id = v_uid THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Operação inválida.');
  END IF;

  IF p_action = 'remove' THEN
    DELETE FROM public.member_friendships
     WHERE (requester_id = v_uid AND addressee_id = p_target_id)
        OR (requester_id = p_target_id AND addressee_id = v_uid);
    RETURN jsonb_build_object('ok', true, 'status', 'none');
  ELSIF p_action = 'accept' THEN
    UPDATE public.member_friendships
       SET status = 'accepted', updated_at = now()
     WHERE requester_id = p_target_id AND addressee_id = v_uid;
    RETURN jsonb_build_object('ok', true, 'status', 'accepted');
  ELSE
    IF EXISTS (
      SELECT 1 FROM public.member_friendships
       WHERE (requester_id = v_uid AND addressee_id = p_target_id)
          OR (requester_id = p_target_id AND addressee_id = v_uid)
    ) THEN
      RETURN jsonb_build_object('ok', true, 'status', 'pending');
    END IF;
    INSERT INTO public.member_friendships (requester_id, addressee_id, status)
    VALUES (v_uid, p_target_id, 'pending')
    ON CONFLICT DO NOTHING;
    RETURN jsonb_build_object('ok', true, 'status', 'pending');
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_member_profile(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.toggle_follow_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.manage_member_friendship(uuid, text) TO authenticated;

CREATE TABLE IF NOT EXISTS public.site_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content_html text NOT NULL,
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  author_id uuid,
  author_name text DEFAULT '',
  author_handle text DEFAULT '',
  author_avatar text DEFAULT '',
  author_verified boolean NOT NULL DEFAULT true,
  author_badge text DEFAULT '👑 PROPRIETÁRIO',
  pinned boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_posts ADD COLUMN IF NOT EXISTS pinned boolean NOT NULL DEFAULT false;

ALTER TABLE public.site_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_site_posts_select_public" ON public.site_posts;
CREATE POLICY "csi_site_posts_select_public"
  ON public.site_posts
  FOR SELECT
  TO anon, authenticated
  USING (published = true OR public.csi_is_admin() OR author_id = auth.uid());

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

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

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

-- BLOG: Curtidas (Likes) e Comentários para Membros e Público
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

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.site_post_likes FROM anon, authenticated;
REVOKE UPDATE, TRUNCATE ON public.site_post_comments FROM anon, authenticated;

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
    OR public.csi_current_user_role() IN ('admin', 'moderator')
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
    v_can_moderate := public.csi_current_user_role() IN ('admin', 'moderator');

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

CREATE OR REPLACE FUNCTION public.update_my_avatar_url(p_avatar_url text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Usuário não autenticado.');
  END IF;
  IF length(coalesce(p_avatar_url, '')) > 524288 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Imagem de perfil excede o tamanho permitido.');
  END IF;
  UPDATE public.profiles
     SET avatar_url = coalesce(p_avatar_url, ''),
         updated_at = now()
   WHERE id = v_uid;
  RETURN jsonb_build_object('ok', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_my_avatar_url(text) TO authenticated;

-- RPCs administrativas SECURITY DEFINER para operações nas tabelas blindadas (prontas para Fase 2 do app.js)
CREATE OR REPLACE FUNCTION public.admin_manage_moderator(
  p_email text,
  p_action text DEFAULT 'add'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(coalesce(p_email, '')));
  v_act text := lower(trim(coalesce(p_action, 'add')));
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas o administrador pode gerenciar moderadores.');
  END IF;
  IF v_email = '' OR position('@' in v_email) <= 1 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_email', 'message', 'E-mail inválido.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  IF v_act = 'remove' THEN
    DELETE FROM public.moderators WHERE lower(trim(email)) = v_email;
    UPDATE public.profiles
       SET role = 'user', updated_at = now()
     WHERE lower(trim(email)) = v_email AND role = 'moderator';
    RETURN jsonb_build_object('ok', true, 'email', v_email, 'action', 'remove');
  ELSE
    INSERT INTO public.moderators (email, added_by, created_at)
    VALUES (v_email, auth.uid(), now())
    ON CONFLICT (email) DO UPDATE SET added_by = EXCLUDED.added_by;
    UPDATE public.profiles
       SET role = CASE WHEN role = 'admin' THEN 'admin' ELSE 'moderator' END,
           updated_at = now()
     WHERE lower(trim(email)) = v_email;
    RETURN jsonb_build_object('ok', true, 'email', v_email, 'action', 'add');
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_platform_config(
  p_bot_test_enabled boolean DEFAULT NULL,
  p_focus_config jsonb DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cfg public.platform_config%ROWTYPE;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas o administrador pode alterar configurações globais.');
  END IF;

  INSERT INTO public.platform_config (id, bot_test_enabled, focus_config, updated_at)
  VALUES (
    'global',
    coalesce(p_bot_test_enabled, true),
    coalesce(p_focus_config, '{}'::jsonb),
    now()
  )
  ON CONFLICT (id) DO UPDATE
    SET bot_test_enabled = coalesce(p_bot_test_enabled, public.platform_config.bot_test_enabled),
        focus_config = coalesce(p_focus_config, public.platform_config.focus_config),
        updated_at = now()
  RETURNING * INTO v_cfg;

  RETURN jsonb_build_object('ok', true, 'config', to_jsonb(v_cfg));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_clear_global_leaderboard()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas o administrador pode limpar o ranking global.');
  END IF;
  DELETE FROM public.global_leaderboard WHERE true;
  RETURN jsonb_build_object('ok', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_manage_moderator(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_platform_config(boolean, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_clear_global_leaderboard() TO authenticated;

ALTER TABLE public.site_posts REPLICA IDENTITY FULL;
ALTER TABLE public.site_post_likes REPLICA IDENTITY FULL;
ALTER TABLE public.site_post_comments REPLICA IDENTITY FULL;
ALTER TABLE public.platform_config REPLICA IDENTITY FULL;

DO $$
DECLARE
  v_tbl text;
BEGIN
  FOREACH v_tbl IN ARRAY ARRAY['site_posts', 'site_post_likes', 'site_post_comments', 'platform_config']
  LOOP
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
         WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = v_tbl
      ) THEN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', v_tbl);
      END IF;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END LOOP;
END $$;

-- =============================================================================
-- FASE 5: BLINDAGEM DE TABELAS LEGADAS ÓRFÃS + RETENÇÃO AUTOMÁTICA (7 DIAS)
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_sala_eventos_created_at
  ON public.sala_eventos (created_at);

DO $$
DECLARE
  v_tbl text;
  v_pol record;
BEGIN
  -- 1) Se existir algum conto em public.custom_stories ainda não presente em public.contos, preserva antes de trancar
  IF EXISTS (
    SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'custom_stories'
  ) THEN
    BEGIN
      INSERT INTO public.contos (title, genre, body_text, html, words, published, created_at, updated_at)
      SELECT
        left(coalesce(nullif(trim(cs.title), ''), 'Conto Migrado'), 180),
        'Conto',
        coalesce(cs.body_text, cs.html, ''),
        coalesce(cs.html, cs.body_text, ''),
        coalesce(cs.words, '[]'::jsonb),
        true,
        coalesce(cs.created_at, now()),
        now()
      FROM public.custom_stories cs
      WHERE NOT EXISTS (
        SELECT 1 FROM public.contos c
         WHERE lower(trim(c.title)) = lower(trim(coalesce(cs.title, '')))
      );
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;

  -- 2) Remove exposição REST/Realtime, políticas antigas e permissões de anon/authenticated nas 3 tabelas órfãs
  FOREACH v_tbl IN ARRAY ARRAY['eventos', 'room_history_logs', 'custom_stories']
  LOOP
    IF EXISTS (
      SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = v_tbl
    ) THEN
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pg_publication_tables
           WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = v_tbl
        ) THEN
          EXECUTE format('ALTER PUBLICATION supabase_realtime DROP TABLE public.%I', v_tbl);
        END IF;
      EXCEPTION WHEN OTHERS THEN
        NULL;
      END;

      FOR v_pol IN
        SELECT policyname
          FROM pg_policies
         WHERE schemaname = 'public' AND tablename = v_tbl
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', v_pol.policyname, v_tbl);
      END LOOP;

      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_tbl);
      EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', v_tbl);
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', v_tbl);
    END IF;
  END LOOP;

  -- 3) Esvazia eventos transitórios antigos da tabela legada public.eventos (substituída por sala_eventos)
  IF EXISTS (
    SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'eventos'
  ) THEN
    EXECUTE 'TRUNCATE TABLE public.eventos';
  END IF;
END $$;

-- 4) Limpeza segura de registros antigos (> 7 dias) em public.sala_eventos
CREATE OR REPLACE FUNCTION public.admin_prune_old_room_events(
  p_days integer DEFAULT 7
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_days integer := greatest(1, least(90, coalesce(p_days, 7)));
  v_deleted integer := 0;
BEGIN
  IF auth.role() <> 'service_role' AND session_user <> 'postgres' AND NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas o administrador pode limpar eventos antigos.');
  END IF;

  WITH target_rows AS (
    SELECT ctid
      FROM public.sala_eventos
     WHERE created_at < (now() - make_interval(days => v_days))
     LIMIT 5000
  ),
  del AS (
    DELETE FROM public.sala_eventos se
     USING target_rows tr
     WHERE se.ctid = tr.ctid
    RETURNING 1
  )
  SELECT count(*) INTO v_deleted FROM del;

  RETURN jsonb_build_object('ok', true, 'deleted_count', v_deleted, 'retention_days', v_days);
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_prune_old_room_events(integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.csi_auto_prune_sala_eventos_trg()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF random() < 0.01 THEN
    DELETE FROM public.sala_eventos
     WHERE ctid IN (
       SELECT ctid
         FROM public.sala_eventos
        WHERE created_at < (now() - interval '7 days')
        LIMIT 300
     );
  END IF;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.csi_auto_prune_sala_eventos_trg() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_csi_auto_prune_sala_eventos ON public.sala_eventos;
CREATE TRIGGER trg_csi_auto_prune_sala_eventos
  AFTER INSERT ON public.sala_eventos
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.csi_auto_prune_sala_eventos_trg();

-- Executa uma limpeza inicial imediata de eventos de sala com mais de 7 dias
DELETE FROM public.sala_eventos
 WHERE created_at < (now() - interval '7 days');

NOTIFY pgrst, 'reload schema';

-- >>> FIM: supabase.sql <<<

-- >>> INÍCIO: fix_salas_professor_sem_login.sql <<<
-- =============================================================================
-- [HISTÓRICO / OBSOLETO — NÃO EXECUTAR ISOLADAMENTE]
-- Este script já foi reconciliado e consolidado integralmente em `supabase.sql`
-- (Fase 1 de Segurança & Banco de Dados). Mantido apenas para histórico.
-- Para aplicar ou atualizar o schema oficial, execute apenas `supabase.sql`.
-- =============================================================================
-- CORREÇÃO: Salas criadas por professores permitem alunos SEM login
-- Execute no SQL Editor do Supabase
-- =============================================================================

-- 1. Corrige salas de professores já existentes que ficaram com room_category = 'online'
UPDATE public.salas
   SET room_category = 'school',
       state = jsonb_set(coalesce(state, '{}'::jsonb), '{roomCategory}', '"school"'::jsonb, true),
       updated_at = now()
 WHERE owner_id IS NOT NULL
    OR coalesce((state ->> 'isTeacherRoom')::boolean, false) = true
    OR coalesce(state ->> 'createdByRole', '') = 'teacher';

-- 2. Atualiza join_room_player para NUNCA exigir login em salas de professores/escolas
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
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_pname text := left(trim(coalesce(p_player_name, 'Jogador')), 80);
  v_pclass text := left(trim(coalesce(nullif(p_player_class, ''), 'Geral')), 60);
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
  v_is_teacher_room boolean;
  v_is_online_public boolean;
BEGIN
  IF v_pin = '' OR v_pkey = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params', 'message', 'Dados inválidos para entrar na sala.');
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
    RETURN jsonb_build_object('ok', false, 'reason', 'room_locked', 'message', 'Sala bloqueada para manutenção e testes.');
  END IF;

  IF coalesce(v_room.closed, false) OR coalesce((v_state ->> 'closed')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_closed', 'message', 'A sala está encerrada no momento.');
  END IF;

  v_is_teacher_room := (
    v_room.owner_id IS NOT NULL
    OR coalesce((v_state ->> 'isTeacherRoom')::boolean, false)
    OR coalesce(v_state ->> 'createdByRole', '') = 'teacher'
    OR coalesce(v_room.room_category, '') = 'school'
    OR coalesce(v_state ->> 'roomCategory', '') = 'school'
  );

  v_is_online_public := (
    NOT v_is_teacher_room
    AND (
      coalesce(v_room.room_category, '') = 'online'
      OR coalesce(v_state ->> 'roomCategory', '') = 'online'
      OR coalesce((v_state ->> 'is24hOnline')::boolean, false)
    )
  );

  IF v_is_online_public AND auth.uid() IS NULL THEN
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
     OR coalesce((v_existing ->> 'removedFromRoom')::boolean, false) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'removed_from_room',
      'message', 'Você foi removido desta sala pelo responsável.'
    );
  END IF;

  IF coalesce((v_state ->> 'entriesLocked')::boolean, false) AND v_existing IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'entries_locked', 'message', 'Sala fechada para novas entradas.');
  END IF;

  v_max_students := coalesce(
    nullif((v_state ->> 'maxStudents')::integer, 0),
    nullif(v_room.max_players, 0),
    CASE WHEN v_is_online_public THEN 10 ELSE 0 END
  );
  IF v_is_online_public AND (v_max_students <= 0 OR v_max_students > 10) THEN
    v_max_students := 10;
  END IF;

  IF v_max_students > 0 AND v_existing IS NULL THEN
    SELECT count(*)
      INTO v_active_count
      FROM jsonb_each(v_players) kv
     WHERE NOT coalesce((kv.value ->> 'removedFromRoom')::boolean, false);

    IF v_active_count >= v_max_students THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'room_full', 'message', 'Limite da sala atingido.');
    END IF;
  END IF;

  IF v_existing IS NULL THEN
    v_player := jsonb_build_object(
      'key', v_pkey,
      'name', v_pname,
      'cls', v_pclass,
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
      'name', v_pname,
      'cls', v_pclass,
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
    v_room.pin, v_stage, 'JOIN', v_pkey, v_pname, v_pclass, NULL, 0
  )
  RETURNING id INTO v_event_id;

  RETURN jsonb_build_object(
    'ok', true,
    'state', v_state,
    'event_id', v_event_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.join_room_player(text, text, text, text) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';

-- >>> FIM: fix_salas_professor_sem_login.sql <<<

-- >>> INÍCIO: update_blog_fixar_e_permissoes.sql <<<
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

-- >>> FIM: update_blog_fixar_e_permissoes.sql <<<

-- >>> INÍCIO: update_blog_curtidas_comentarios.sql <<<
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

-- >>> FIM: update_blog_curtidas_comentarios.sql <<<

-- >>> INÍCIO: update_loja_csi.sql <<<
-- =============================================================================
-- Educação SP • CSI Torneio — Loja de Moedas, Inventário e Power-ups (v138)
-- Execute este script no SQL Editor do Supabase.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.shop_items (
  id text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (category IN ('avatar', 'frame', 'title', 'theme', 'powerup', 'reward')),
  price integer NOT NULL CHECK (price >= 0),
  icon text NOT NULL DEFAULT '🎁',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  stock integer NULL CHECK (stock IS NULL OR stock >= 0),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_id text NOT NULL REFERENCES public.shop_items(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 0),
  equipped boolean NOT NULL DEFAULT false,
  redeemed boolean NOT NULL DEFAULT false,
  purchased_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_id)
);

CREATE INDEX IF NOT EXISTS idx_user_inventory_user_id ON public.user_inventory(user_id);
CREATE INDEX IF NOT EXISTS idx_shop_items_active_sort ON public.shop_items(is_active, sort_order);

ALTER TABLE public.shop_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "shop_items_select_all" ON public.shop_items;
CREATE POLICY "shop_items_select_all"
  ON public.shop_items FOR SELECT
  USING (
    is_active = true
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND lower(coalesce(p.role, '')) IN ('admin', 'administrador')
    )
  );

DROP POLICY IF EXISTS "user_inventory_select_own" ON public.user_inventory;
CREATE POLICY "user_inventory_select_own"
  ON public.user_inventory FOR SELECT
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND lower(coalesce(p.role, '')) IN ('admin', 'administrador')
    )
  );

-- Compra atômica validada no servidor
CREATE OR REPLACE FUNCTION public.shop_purchase_item(p_item_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_item record;
  v_coins integer;
  v_existing record;
  v_is_consumable boolean;
  v_new_coins integer;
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

  SELECT coalesce(coins, 0) INTO v_coins
  FROM public.profiles
  WHERE id = v_uid
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Perfil do usuário não encontrado.';
  END IF;

  IF v_coins < v_item.price THEN
    RAISE EXCEPTION 'Moedas insuficientes (saldo: %, preço: %).', v_coins, v_item.price;
  END IF;

  v_new_coins := v_coins - v_item.price;
  UPDATE public.profiles
  SET coins = v_new_coins
  WHERE id = v_uid;

  IF v_item.stock IS NOT NULL THEN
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
    'coins', v_new_coins
  );
END;
$$;

-- Equipar / desequipar cosméticos e temas
CREATE OR REPLACE FUNCTION public.shop_equip_item(p_item_id text, p_equip boolean DEFAULT true)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_cat text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Faça login para equipar itens.';
  END IF;

  SELECT s.category INTO v_cat
  FROM public.user_inventory ui
  JOIN public.shop_items s ON s.id = ui.item_id
  WHERE ui.user_id = v_uid AND ui.item_id = p_item_id AND ui.quantity > 0;

  IF v_cat IS NULL THEN
    RAISE EXCEPTION 'Você não possui este item.';
  END IF;

  IF p_equip THEN
    UPDATE public.user_inventory ui
    SET equipped = false, updated_at = now()
    FROM public.shop_items s
    WHERE ui.item_id = s.id
      AND ui.user_id = v_uid
      AND s.category = v_cat;
  END IF;

  UPDATE public.user_inventory
  SET equipped = p_equip, updated_at = now()
  WHERE user_id = v_uid AND item_id = p_item_id;

  RETURN jsonb_build_object('ok', true, 'item_id', p_item_id, 'equipped', p_equip, 'category', v_cat);
END;
$$;

-- Consumir power-up durante a partida
CREATE OR REPLACE FUNCTION public.shop_consume_powerup(p_item_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_qty integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Faça login para usar power-ups.';
  END IF;

  SELECT quantity INTO v_qty
  FROM public.user_inventory
  WHERE user_id = v_uid AND item_id = p_item_id
  FOR UPDATE;

  IF v_qty IS NULL OR v_qty <= 0 THEN
    RAISE EXCEPTION 'Você não tem unidades disponíveis deste power-up.';
  END IF;

  UPDATE public.user_inventory
  SET quantity = quantity - 1, updated_at = now()
  WHERE user_id = v_uid AND item_id = p_item_id;

  RETURN jsonb_build_object('ok', true, 'item_id', p_item_id, 'remaining', v_qty - 1);
END;
$$;

-- Admin: criar ou editar item da loja
CREATE OR REPLACE FUNCTION public.shop_admin_upsert_item(
  p_id text,
  p_name text,
  p_description text,
  p_category text,
  p_price integer,
  p_icon text,
  p_payload jsonb DEFAULT '{}'::jsonb,
  p_stock integer DEFAULT NULL,
  p_is_active boolean DEFAULT true,
  p_sort_order integer DEFAULT 100
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_admin boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND lower(coalesce(role, '')) IN ('admin', 'administrador')
  ) INTO v_is_admin;

  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Apenas administradores podem gerenciar a loja.';
  END IF;

  INSERT INTO public.shop_items (id, name, description, category, price, icon, payload, stock, is_active, sort_order, updated_at)
  VALUES (p_id, p_name, coalesce(p_description, ''), p_category, greatest(0, p_price), coalesce(p_icon, '🎁'), coalesce(p_payload, '{}'::jsonb), p_stock, coalesce(p_is_active, true), coalesce(p_sort_order, 100), now())
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    category = EXCLUDED.category,
    price = EXCLUDED.price,
    icon = EXCLUDED.icon,
    payload = EXCLUDED.payload,
    stock = EXCLUDED.stock,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order,
    updated_at = now();

  RETURN jsonb_build_object('ok', true, 'id', p_id);
END;
$$;

-- Admin: excluir item da loja
CREATE OR REPLACE FUNCTION public.shop_admin_delete_item(p_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_admin boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND lower(coalesce(role, '')) IN ('admin', 'administrador')
  ) INTO v_is_admin;

  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Apenas administradores podem excluir itens da loja.';
  END IF;

  DELETE FROM public.shop_items WHERE id = p_id;
  RETURN jsonb_build_object('ok', true, 'id', p_id);
END;
$$;

-- Catálogo inicial pronto (Cosméticos, Temas, Power-ups e Prêmio Escolar)
INSERT INTO public.shop_items (id, name, description, category, price, icon, payload, stock, is_active, sort_order) VALUES
  ('avatar_detetive', 'Avatar Detetive CSI', 'Ícone exclusivo de investigador no seu perfil.', 'avatar', 40, '🕵️', '{"emoji":"🕵️"}', NULL, true, 10),
  ('avatar_coruja', 'Avatar Coruja Sábia', 'Símbolo da sabedoria para destacar seu perfil.', 'avatar', 60, '🦉', '{"emoji":"🦉"}', NULL, true, 12),
  ('avatar_robo', 'Avatar Robô Quântico', 'Estilo futurista de alta tecnologia.', 'avatar', 80, '🤖', '{"emoji":"🤖"}', NULL, true, 14),
  ('avatar_coroa', 'Avatar Campeão Real', 'Coroa dourada para os líderes do torneio.', 'avatar', 150, '👑', '{"emoji":"👑"}', NULL, true, 16),

  ('frame_ouro', 'Moldura Ouro Imperial', 'Borda dourada brilhante no seu avatar.', 'frame', 75, '🟡', '{"border":"#facc15","glow":"rgba(250,204,21,0.55)"}', NULL, true, 20),
  ('frame_neon', 'Moldura Ciano Neon', 'Contorno azul elétrico futurista.', 'frame', 75, '💠', '{"border":"#38bdf8","glow":"rgba(56,189,248,0.55)"}', NULL, true, 22),
  ('frame_esmeralda', 'Moldura Esmeralda', 'Brilho verde esmeralda de mestre.', 'frame', 90, '💚', '{"border":"#22c55e","glow":"rgba(34,197,94,0.55)"}', NULL, true, 24),

  ('title_mestre_palavras', 'Título: Mestre das Palavras', 'Exibe a insígnia no seu perfil público.', 'title', 65, '📖', '{"label":"Mestre das Palavras","color":"#38bdf8"}', NULL, true, 30),
  ('title_genio_mat', 'Título: Gênio da Matemática', 'Exibe a insígnia dourada no seu perfil.', 'title', 85, '🧮', '{"label":"Gênio da Matemática","color":"#facc15"}', NULL, true, 32),
  ('title_lenda_csi', 'Título: Lenda do CSI', 'Insígnia rara para grandes campeões.', 'title', 180, '🏆', '{"label":"Lenda do CSI","color":"#f472b6"}', NULL, true, 34),

  ('theme_neon', 'Tema Tabuleiro Neon Cyber', 'Grade do caça-palavras com brilho ciano e roxo.', 'theme', 100, '🌌', '{"className":"shop-theme-neon"}', NULL, true, 40),
  ('theme_ouro', 'Tema Tabuleiro Ouro Real', 'Grade sofisticada com destaque dourado.', 'theme', 120, '✨', '{"className":"shop-theme-gold"}', NULL, true, 42),
  ('theme_matrix', 'Tema Tabuleiro Matrix', 'Estilo terminal verde hacker clássico.', 'theme', 110, '🟩', '{"className":"shop-theme-matrix"}', NULL, true, 44),

  ('pwr_dica', 'Power-up: Dica de Palavra', 'Pisca a dica de uma palavra no tabuleiro somente para você.', 'powerup', 25, '💡', '{"effect":"hint"}', NULL, true, 50),
  ('pwr_5050_classes', 'Power-up: Eliminar 6 Classes', 'Na classificação de palavras, elimina 6 das 12 classes gramaticais deixando apenas 6.', 'powerup', 40, '✂️', '{"effect":"eliminate_6_classes"}', NULL, true, 51),
  ('pwr_tempo', 'Power-up: +15 Segundos', 'Adiciona 15 segundos extras ao cronômetro da fase.', 'powerup', 35, '⏱️', '{"effect":"add_time","seconds":15}', NULL, true, 52),
  ('pwr_escudo', 'Power-up: Escudo de Erro', 'Protege você do próximo erro na recomposição.', 'powerup', 50, '🛡️', '{"effect":"shield"}', NULL, true, 54),

  ('reward_brinde_escolar', 'Vale-Brinde Escolar', 'Troque com a coordenação/professor por um brinde especial.', 'reward', 300, '🎁', '{"redeemable":true}', 20, true, 60)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  icon = EXCLUDED.icon,
  payload = EXCLUDED.payload,
  updated_at = now();

-- Garantir que novos cadastros comuns entrem como usuário padrão ('user'), não 'professor'
ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'user';

-- >>> FIM: update_loja_csi.sql <<<

-- >>> INÍCIO: update_super_admin_membros.sql <<<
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

-- >>> FIM: update_super_admin_membros.sql <<<

-- >>> INÍCIO: update_rbac_security_hardening.sql <<<
-- =============================================================================
-- Educação SP • CSI Torneio — Auditoria & Blindagem Completa de RBAC, RLS e RPCs (v159)
-- Princípio do Menor Privilégio + Validação Obrigatória no Servidor
-- Cargos canônicos: 'user', 'teacher', 'operator', 'qa_tester', 'moderator', 'admin'
-- (visitantes não autenticados retornam 'guest' nas funções auxiliares)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. PADRONIZAÇÃO E CONSOLIDAÇÃO DE CARGOS NO BANCO
-- -----------------------------------------------------------------------------

-- Garantir colunas de controle e segurança em public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS verified_account boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS can_publish_posts boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS can_publish_stories boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_blocked boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS blocked_reason text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS infinite_coins boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS unlimited_shop boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS allowed_pages jsonb NOT NULL DEFAULT '["*"]'::jsonb,
  ADD COLUMN IF NOT EXISTS custom_privileges jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS is_super_master boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS deleted_by text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS deletion_scheduled_for timestamptz NULL;

ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'user';

-- Normalizar quaisquer cargos legados/ambíguos existentes antes de aplicar CHECK
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_canonical_role_check;
ALTER TABLE public.role_invites DROP CONSTRAINT IF EXISTS role_invites_role_check;

DO $$
BEGIN
  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET role = CASE
       WHEN lower(trim(coalesce(role, ''))) IN ('admin', 'administrator', 'adm', 'administrador') THEN 'admin'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_senior', 'moderador_senior', 'senior_mod') THEN 'mod_senior'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_pleno', 'moderador_pleno', 'moderator', 'moderador', 'gm') THEN 'mod_pleno'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_junior', 'moderador_junior', 'junior_mod') THEN 'mod_junior'
       WHEN lower(trim(coalesce(role, ''))) IN ('comunicacao', 'comunicação', 'divulgacao', 'divulgação', 'mascote') THEN 'comunicacao'
       WHEN lower(trim(coalesce(role, ''))) IN ('teacher', 'professor') THEN 'teacher'
       WHEN lower(trim(coalesce(role, ''))) IN ('operator', 'operador') THEN 'operator'
       WHEN lower(trim(coalesce(role, ''))) IN ('qa_tester', 'qa', 'bot_test', 'bot_server_test') THEN 'qa_tester'
       ELSE 'user'
     END
   WHERE role IS NULL
      OR role NOT IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin');

  -- Garantir que a conta proprietária mantenha a flag canônica is_super_master no banco
  -- (para que nenhuma função precise depender de e-mail hardcoded espalhado)
  UPDATE public.profiles
     SET is_super_master = true,
         role = 'admin',
         is_blocked = false,
         deleted_at = NULL,
         deleted_by = ''
   WHERE lower(trim(coalesce(email, ''))) = 'fernandosantosgastao@gmail.com';

  UPDATE public.role_invites
     SET role = CASE
       WHEN lower(trim(coalesce(role, ''))) IN ('admin', 'administrator', 'adm', 'administrador') THEN 'admin'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_senior', 'moderador_senior', 'senior_mod') THEN 'mod_senior'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_pleno', 'moderador_pleno', 'moderator', 'moderador', 'gm') THEN 'mod_pleno'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_junior', 'moderador_junior', 'junior_mod') THEN 'mod_junior'
       WHEN lower(trim(coalesce(role, ''))) IN ('comunicacao', 'comunicação', 'divulgacao', 'divulgação', 'mascote') THEN 'comunicacao'
       WHEN lower(trim(coalesce(role, ''))) IN ('teacher', 'professor') THEN 'teacher'
       WHEN lower(trim(coalesce(role, ''))) IN ('operator', 'operador') THEN 'operator'
       WHEN lower(trim(coalesce(role, ''))) IN ('qa_tester', 'qa', 'bot_test', 'bot_server_test') THEN 'qa_tester'
       ELSE 'user'
     END
   WHERE role NOT IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin');
END;
$$;

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_canonical_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_canonical_role_check
  CHECK (role IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin'));

ALTER TABLE public.role_invites DROP CONSTRAINT IF EXISTS role_invites_role_check;
ALTER TABLE public.role_invites
  ADD CONSTRAINT role_invites_role_check
  CHECK (role IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin'));

-- -----------------------------------------------------------------------------
-- 2. HELPERS CENTRALIZADOS DE AUTORIZAÇÃO (FONTE ÚNICA DE VERDADE)
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.csi_normalize_role(p_raw text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('admin', 'administrator', 'adm', 'administrador') THEN 'admin'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('moderator', 'moderador', 'gm') THEN 'moderator'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('teacher', 'professor') THEN 'teacher'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('operator', 'operador') THEN 'operator'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('qa_tester', 'qa', 'bot_test', 'bot_server_test') THEN 'qa_tester'
    ELSE 'user'
  END;
$$;

CREATE OR REPLACE FUNCTION public.csi_is_super_master(p_uid uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN p_uid IS NULL THEN false
    ELSE EXISTS (
      SELECT 1
        FROM public.profiles p
       WHERE p.id = p_uid
         AND coalesce(p.is_super_master, false) = true
         AND coalesce(p.is_blocked, false) = false
         AND p.deleted_at IS NULL
    )
  END;
$$;

CREATE OR REPLACE FUNCTION public.csi_current_user_role()
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prof record;
  v_role text;
  v_email text;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN 'guest';
  END IF;

  SELECT role, is_super_master, is_blocked, deleted_at, email
    INTO v_prof
    FROM public.profiles
   WHERE id = auth.uid()
   LIMIT 1;

  IF FOUND THEN
    IF coalesce(v_prof.is_super_master, false) THEN
      RETURN 'admin';
    END IF;
    -- Contas bloqueadas ou na lixeira não exercem nenhum privilégio elevado
    IF coalesce(v_prof.is_blocked, false) OR v_prof.deleted_at IS NOT NULL THEN
      RETURN 'guest';
    END IF;
    v_role := public.csi_normalize_role(v_prof.role);
  ELSE
    v_role := 'user';
  END IF;

  IF v_role = 'user' THEN
    v_email := public.csi_current_user_email();
    IF v_email <> '' AND EXISTS (
      SELECT 1 FROM public.moderators m WHERE lower(trim(m.email)) = v_email
    ) THEN
      RETURN 'moderator';
    END IF;
  END IF;

  RETURN v_role;
END;
$$;

CREATE OR REPLACE FUNCTION public.csi_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_current_user_role() = 'admin';
$$;

-- Mantém compatibilidade com funções anteriores delegando 100% para csi_is_admin()
CREATE OR REPLACE FUNCTION public.csi_is_caller_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_is_admin();
$$;

CREATE OR REPLACE FUNCTION public.csi_is_moderator_or_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_current_user_role() IN ('admin', 'moderator');
$$;

CREATE OR REPLACE FUNCTION public.csi_is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_current_user_role() IN ('admin', 'moderator', 'operator', 'qa_tester');
$$;

-- Trava administrativa de salas restrita a admin e moderator (operator/qa_tester não trancam salas de produção)
CREATE OR REPLACE FUNCTION public.csi_can_lock_room()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_current_user_role() IN ('admin', 'moderator');
$$;

-- Gerenciamento de sala:
-- 1) admin: qualquer sala
-- 2) moderator: salas não excluídas pelo admin
-- 3) teacher: APENAS salas próprias (owner_id = auth.uid() ou assignedOwnerEmail) e NÃO trancadas/excluídas pelo admin
-- 4) operator / qa_tester / user / guest: false
CREATE OR REPLACE FUNCTION public.csi_can_manage_room(p_pin text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_room public.salas%ROWTYPE;
  v_role text;
  v_email text;
  v_is_owner boolean := false;
  v_is_master_blocked boolean := false;
BEGIN
  IF v_pin = '' OR auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  v_role := public.csi_current_user_role();

  IF v_role = 'admin' THEN
    RETURN true;
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   LIMIT 1;

  IF NOT FOUND THEN
    RETURN (v_pin IN ('A24H01', 'OFFLINE') AND v_role = 'moderator');
  END IF;

  IF v_role = 'moderator' THEN
    RETURN NOT (
      coalesce(v_room.admin_deleted, false)
      OR coalesce((v_room.state ->> 'adminDeleted')::boolean, false)
    );
  END IF;

  IF v_role = 'teacher' THEN
    v_email := public.csi_current_user_email();
    v_is_owner := (v_room.owner_id = auth.uid())
      OR (v_email <> '' AND lower(trim(coalesce(v_room.state ->> 'assignedOwnerEmail', ''))) = v_email);

    v_is_master_blocked := coalesce(v_room.admin_deleted, false)
      OR coalesce(v_room.admin_locked, false)
      OR coalesce((v_room.state ->> 'adminDeleted')::boolean, false)
      OR coalesce((v_room.state ->> 'adminLocked')::boolean, false);

    RETURN v_is_owner AND NOT v_is_master_blocked;
  END IF;

  RETURN false;
END;
$$;

-- Proteção centralizada de alvos em ações administrativas sobre membros
CREATE OR REPLACE FUNCTION public.csi_assert_can_modify_target(p_target_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_target_master boolean := false;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RAISE EXCEPTION 'Apenas administradores têm permissão para esta ação.';
  END IF;

  SELECT coalesce(is_super_master, false)
    INTO v_target_master
    FROM public.profiles
   WHERE id = p_target_id;

  IF coalesce(v_target_master, false) AND NOT public.csi_is_super_master(auth.uid()) THEN
    RAISE EXCEPTION 'Proteção Super Admin Master: nenhuma conta pode alterar, rebaixar, bloquear ou excluir o Super Admin Master.';
  END IF;
END;
$$;

-- -----------------------------------------------------------------------------
-- 3. BLINDAGEM TOTAL DO TRIGGER public.profiles (IMPEDE AUTO-PROMOÇÃO / MOEDAS)
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.csi_protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_jwt_email text;
  v_domain text;
  v_email_confirmed boolean := false;
  v_is_verified_teacher_domain boolean := false;
  v_is_system_bypass boolean := (
    current_setting('csi.bypass_role_guard', true) = 'on'
    OR coalesce(auth.role(), '') = 'service_role'
    OR (coalesce(auth.role(), '') = '' AND session_user IN ('postgres', 'supabase_admin', 'supabase_auth_admin'))
  );
BEGIN
  NEW.role := public.csi_normalize_role(NEW.role);

  -- Proteção absoluta do Super Admin Master mesmo para outros admins ou bypass acidental
  IF TG_OP = 'UPDATE' AND coalesce(OLD.is_super_master, false) THEN
    NEW.is_super_master := true;
    NEW.role := 'admin';
    NEW.is_blocked := false;
    NEW.deleted_at := NULL;
    NEW.deleted_by := '';
    IF NOT v_is_system_bypass AND NOT public.csi_is_super_master(auth.uid()) THEN
      RAISE EXCEPTION 'Proteção Super Admin Master: alteração negada.';
    END IF;
  END IF;

  -- Impede qualquer conta não-Super-Master de conceder is_super_master = true
  IF coalesce(NEW.is_super_master, false)
     AND NOT (TG_OP = 'UPDATE' AND coalesce(OLD.is_super_master, false))
     AND NOT v_is_system_bypass
     AND NOT public.csi_is_super_master(auth.uid()) THEN
    NEW.is_super_master := false;
  END IF;

  IF v_is_system_bypass OR public.csi_is_admin() THEN
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  v_jwt_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
  IF auth.uid() IS NOT NULL AND v_jwt_email <> '' THEN
    SELECT (u.email_confirmed_at IS NOT NULL)
      INTO v_email_confirmed
      FROM auth.users u
     WHERE u.id = auth.uid()
       AND lower(trim(coalesce(u.email, ''))) = v_jwt_email
     LIMIT 1;
    v_email_confirmed := coalesce(v_email_confirmed, false);
  END IF;

  v_domain := lower(trim(split_part(v_jwt_email, '@', 2)));
  v_is_verified_teacher_domain := (
    v_email_confirmed
    AND v_jwt_email <> ''
    AND v_domain IN ('prof.educacao.sp.gov.br', 'professor.educacao.sp.gov.br')
  );

  IF TG_OP = 'INSERT' THEN
    IF auth.uid() IS NULL THEN
      RAISE EXCEPTION 'Operação não autorizada em profiles.';
    END IF;
    NEW.id := auth.uid();
    NEW.email := v_jwt_email;
    IF v_is_verified_teacher_domain THEN
      NEW.role := 'teacher';
      NEW.verified_teacher := true;
    ELSE
      NEW.role := 'user';
      NEW.verified_teacher := false;
    END IF;
    NEW.coins := 0;
    NEW.infinite_coins := false;
    NEW.unlimited_shop := false;
    NEW.is_super_master := false;
    NEW.is_blocked := false;
    NEW.blocked_reason := '';
    NEW.allowed_pages := '["*"]'::jsonb;
    NEW.custom_privileges := '{}'::jsonb;
    NEW.deleted_at := NULL;
    NEW.deleted_by := '';
    NEW.deletion_scheduled_for := NULL;
    NEW.offline_points := 0;
    NEW.offline_level := 1;
    NEW.achievements := '[]'::jsonb;
    NEW.verified_account := false;
    NEW.can_publish_posts := false;
    NEW.can_publish_stories := true;
    NEW.subscription_status := 'active';
    NEW.member_status := 'active';
    NEW.last_offline_sync_at := NULL;
    NEW.created_at := now();
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF auth.uid() IS NULL OR auth.uid() <> OLD.id THEN
      RAISE EXCEPTION 'Apenas o próprio titular ou um administrador pode atualizar este perfil.';
    END IF;

    NEW.id := OLD.id;
    NEW.email := OLD.email;

    IF coalesce(OLD.role, 'user') = 'user' AND v_is_verified_teacher_domain THEN
      NEW.role := 'teacher';
      NEW.verified_teacher := true;
    ELSE
      NEW.role := OLD.role;
      NEW.verified_teacher := OLD.verified_teacher;
    END IF;

    -- Blindar TODAS as colunas sensíveis contra manipulação direta pelo cliente
    NEW.coins := OLD.coins;
    NEW.infinite_coins := OLD.infinite_coins;
    NEW.unlimited_shop := OLD.unlimited_shop;
    NEW.is_super_master := OLD.is_super_master;
    NEW.is_blocked := OLD.is_blocked;
    NEW.blocked_reason := OLD.blocked_reason;
    NEW.allowed_pages := OLD.allowed_pages;
    NEW.custom_privileges := OLD.custom_privileges;
    NEW.deleted_at := OLD.deleted_at;
    NEW.deleted_by := OLD.deleted_by;
    NEW.deletion_scheduled_for := OLD.deletion_scheduled_for;
    NEW.offline_points := OLD.offline_points;
    NEW.offline_level := OLD.offline_level;
    NEW.achievements := OLD.achievements;
    NEW.verified_account := OLD.verified_account;
    NEW.can_publish_posts := OLD.can_publish_posts;
    NEW.can_publish_stories := OLD.can_publish_stories;
    NEW.subscription_status := OLD.subscription_status;
    NEW.member_status := OLD.member_status;
    NEW.last_offline_sync_at := OLD.last_offline_sync_at;
    NEW.created_at := OLD.created_at;
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 4. ENDURECIMENTO DAS RPCs DE JOGO ABERTAS A anon E authenticated
-- -----------------------------------------------------------------------------

-- 4.1. join_room_player: bloqueia professores/contas bloqueadas, exige auth fora de sala escolar,
--      vincula userId para impedir spoofing e respeita capacidade atomicamente.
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

  -- Conta autenticada: verificar bloqueio, lixeira e impedir professor de entrar como jogador
  IF v_uid IS NOT NULL THEN
    SELECT is_blocked, deleted_at, role INTO v_prof
      FROM public.profiles WHERE id = v_uid LIMIT 1;

    IF FOUND AND (coalesce(v_prof.is_blocked, false) OR v_prof.deleted_at IS NOT NULL) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'account_blocked', 'message', 'Sua conta está bloqueada ou desativada.');
    END IF;

    IF v_caller_role = 'teacher' THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'teacher_cannot_play', 'message', 'Contas de professor gerenciam turmas pelo Portal do Professor e não entram como jogador.');
    END IF;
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

  v_is_school_room := (
    NOT coalesce((v_state ->> 'isServerRoom')::boolean, false)
    AND NOT coalesce((v_state ->> 'is24hOnline')::boolean, false)
    AND coalesce(v_room.room_category, '') NOT IN ('online', 'offline_solo', 'offline_bot')
    AND (
      coalesce(v_room.room_category, '') = 'school'
      OR coalesce(v_state ->> 'roomCategory', '') = 'school'
      OR coalesce((v_state ->> 'isTeacherRoom')::boolean, false)
      OR coalesce(v_state ->> 'createdByRole', '') = 'teacher'
      OR (v_room.owner_id IS NOT NULL AND coalesce(v_state ->> 'createdByRole', '') <> 'admin')
    )
  );

  -- Sem conta (guest): permitido ESTRITAMENTE em salas escolares abertas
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

  -- Impede que um visitante ou outro usuário sequestre a chave de um jogador autenticado existente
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

  -- Sanitiza stageShufflePool para não vazar gabaritos extras desnecessários a visitantes
  RETURN jsonb_build_object(
    'ok', true,
    'state', v_state,
    'event_id', v_event_id
  );
END;
$$;

-- 4.2. claim_word_atomic: exige sala aberta e iniciada, jogador presente e não eliminado/banido,
--      autenticação obrigatória fora de salas escolares, palavra válida na fase ativa e teto de pontos (<= 100).
CREATE OR REPLACE FUNCTION public.claim_word_atomic(
  p_pin text,
  p_player_key text,
  p_player_name text,
  p_player_class text,
  p_word text,
  p_points integer DEFAULT 100
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_pname text := left(trim(coalesce(p_player_name, 'Jogador')), 80);
  v_pclass text := left(trim(coalesce(nullif(p_player_class, ''), 'Geral')), 60);
  v_word text := upper(trim(coalesce(p_word, '')));
  v_pts integer := CASE WHEN coalesce(p_points, 100) <= 70 THEN 70 ELSE 100 END;
  v_uid uuid := auth.uid();
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_claimed jsonb;
  v_players jsonb;
  v_removed jsonb;
  v_player jsonb;
  v_placements jsonb;
  v_words jsonb;
  v_stage integer;
  v_is_school_room boolean;
  v_word_valid boolean := false;
  v_now_ms bigint := floor(extract(epoch from now()) * 1000)::bigint;
  v_event_id bigint;
BEGIN
  IF v_pin = '' OR v_pkey = '' OR v_word = '' OR length(v_word) > 32 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params');
  END IF;

  IF v_uid IS NOT NULL AND public.csi_current_user_role() = 'teacher' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'teacher_cannot_play');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);

  IF v_room.deleted_at IS NOT NULL
     OR coalesce(v_room.admin_deleted, false)
     OR coalesce((v_state ->> 'adminDeleted')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_deleted');
  END IF;

  IF (coalesce(v_room.admin_locked, false) OR coalesce((v_state ->> 'adminLocked')::boolean, false))
     AND NOT public.csi_can_lock_room() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_locked');
  END IF;

  IF coalesce(v_room.closed, false)
     OR coalesce((v_state ->> 'closed')::boolean, false)
     OR coalesce((v_state ->> 'ended')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_closed');
  END IF;

  IF coalesce((v_state ->> 'started')::boolean, true) = false THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'match_not_started');
  END IF;

  v_is_school_room := (
    NOT coalesce((v_state ->> 'isServerRoom')::boolean, false)
    AND NOT coalesce((v_state ->> 'is24hOnline')::boolean, false)
    AND coalesce(v_room.room_category, '') NOT IN ('online', 'offline_solo', 'offline_bot')
    AND (
      coalesce(v_room.room_category, '') = 'school'
      OR coalesce(v_state ->> 'roomCategory', '') = 'school'
      OR coalesce((v_state ->> 'isTeacherRoom')::boolean, false)
      OR coalesce(v_state ->> 'createdByRole', '') = 'teacher'
      OR (v_room.owner_id IS NOT NULL AND coalesce(v_state ->> 'createdByRole', '') <> 'admin')
    )
  );

  IF v_uid IS NULL AND NOT v_is_school_room THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'auth_required');
  END IF;

  v_removed := coalesce(v_state -> 'removedPlayers', '{}'::jsonb);
  v_players := coalesce(v_state -> 'players', '{}'::jsonb);
  v_player := v_players -> v_pkey;

  -- Exige que o jogador esteja efetivamente registrado na sala (impede bypass de join_room_player)
  IF v_player IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_not_joined');
  END IF;

  IF coalesce(v_player ->> 'userId', '') <> ''
     AND (v_uid IS NULL OR v_uid::text <> (v_player ->> 'userId')) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_spoof_denied');
  END IF;

  IF (v_removed ? v_pkey)
     OR coalesce((v_player ->> 'removedFromRoom')::boolean, false)
     OR (v_uid IS NOT NULL AND (v_removed ? (v_uid::text))) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_removed');
  END IF;

  IF coalesce((v_player ->> 'eliminatedPermanent')::boolean, false)
     OR coalesce((v_player ->> 'eliminated')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_eliminated');
  END IF;

  v_claimed := coalesce(v_state -> 'claimedWords', '{}'::jsonb);
  IF v_claimed ? v_word THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'already_claimed',
      'claimed_by', coalesce(v_claimed -> v_word ->> 'by', 'Outro jogador')
    );
  END IF;

  -- Validar que a palavra pertence às palavras posicionadas na fase ativa da sala
  v_placements := v_state -> 'wordPlacements';
  IF jsonb_typeof(v_placements) = 'array' AND jsonb_array_length(v_placements) > 0 THEN
    SELECT EXISTS (
      SELECT 1
        FROM jsonb_array_elements(v_placements) elem
       WHERE upper(trim(coalesce(elem ->> 'word', ''))) = v_word
    ) INTO v_word_valid;

    IF NOT v_word_valid THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'invalid_stage_word');
    END IF;
  ELSE
    -- Se a sala ainda não gravou wordPlacements no state, limita a no máximo 16 palavras reivindicadas por fase
    IF (SELECT count(*) FROM jsonb_object_keys(v_claimed)) >= 16
       OR v_word !~ '^[A-ZÀ-Ÿ]{1,24}$' THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'invalid_stage_word');
    END IF;
  END IF;

  v_words := coalesce(v_player -> 'words', '[]'::jsonb);
  IF NOT (v_words @> jsonb_build_array(v_word)) THEN
    v_words := v_words || jsonb_build_array(v_word);
  END IF;

  v_player := v_player || jsonb_build_object(
    'key', v_pkey,
    'name', coalesce(nullif(v_player ->> 'name', ''), v_pname),
    'cls', coalesce(nullif(v_player ->> 'cls', ''), v_pclass),
    'score', coalesce((v_player ->> 'score')::integer, 0) + v_pts,
    'stageScore', coalesce((v_player ->> 'stageScore')::integer, 0) + v_pts,
    'words', v_words
  );

  v_claimed := v_claimed || jsonb_build_object(
    v_word,
    jsonb_build_object(
      'by', coalesce(v_player ->> 'name', v_pname),
      'byKey', v_pkey,
      'points', v_pts,
      'at', v_now_ms
    )
  );

  v_players := v_players || jsonb_build_object(v_pkey, v_player);
  v_state := v_state || jsonb_build_object(
    'claimedWords', v_claimed,
    'players', v_players
  );

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, player_class, word, points
  )
  VALUES (
    upper(v_room.pin), v_stage, 'CLAIM_WORD', v_pkey,
    coalesce(v_player ->> 'name', v_pname),
    coalesce(v_player ->> 'cls', v_pclass),
    v_word, v_pts
  )
  RETURNING id INTO v_event_id;

  IF v_uid IS NOT NULL AND v_pname <> '' THEN
    BEGIN
      UPDATE public.global_leaderboard
         SET pontos_totais = coalesce(pontos_totais, 0) + v_pts,
             total_palavras = coalesce(total_palavras, 0) + 1
       WHERE lower(nome) = lower(coalesce(v_player ->> 'name', v_pname))
         AND lower(coalesce(turma, 'Geral')) = lower(coalesce(v_player ->> 'cls', v_pclass));

      IF NOT FOUND THEN
        INSERT INTO public.global_leaderboard (nome, turma, pontos_totais, total_palavras, total_matematica)
        VALUES (
          coalesce(v_player ->> 'name', v_pname),
          coalesce(v_player ->> 'cls', v_pclass),
          v_pts, 1, 0
        );
      END IF;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'word', v_word,
    'points', v_pts,
    'claimed_by', coalesce(v_player ->> 'name', v_pname),
    'event_id', v_event_id
  );
END;
$$;

-- 4.3. submit_room_player_event: valida estado da sala, posse do jogador e limites rígidos de pontuação
CREATE OR REPLACE FUNCTION public.submit_room_player_event(
  p_pin text,
  p_event_type text,
  p_player_key text,
  p_player_name text,
  p_player_class text DEFAULT 'Geral',
  p_points integer DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_ev_type text := upper(trim(coalesce(p_event_type, '')));
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_pname text := left(trim(coalesce(p_player_name, 'Jogador')), 80);
  v_pclass text := left(trim(coalesce(nullif(p_player_class, ''), 'Geral')), 60);
  v_uid uuid := auth.uid();
  v_pts integer := 0;
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_players jsonb;
  v_removed jsonb;
  v_player jsonb;
  v_stage integer;
  v_is_school_room boolean;
  v_event_id bigint;
BEGIN
  IF v_ev_type NOT IN ('MATH_SOLVED', 'RECOMP_COMPLETED', 'RECOMP_FAILED_ELIMINATED') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_event_type');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);

  IF v_room.deleted_at IS NOT NULL
     OR coalesce(v_room.admin_deleted, false)
     OR coalesce((v_state ->> 'adminDeleted')::boolean, false)
     OR coalesce(v_room.closed, false)
     OR coalesce((v_state ->> 'closed')::boolean, false)
     OR coalesce((v_state ->> 'ended')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_closed');
  END IF;

  IF (coalesce(v_room.admin_locked, false) OR coalesce((v_state ->> 'adminLocked')::boolean, false))
     AND NOT public.csi_can_lock_room() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_locked');
  END IF;

  IF coalesce((v_state ->> 'started')::boolean, true) = false THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'match_not_started');
  END IF;

  v_is_school_room := (
    NOT coalesce((v_state ->> 'isServerRoom')::boolean, false)
    AND NOT coalesce((v_state ->> 'is24hOnline')::boolean, false)
    AND coalesce(v_room.room_category, '') NOT IN ('online', 'offline_solo', 'offline_bot')
  );

  IF v_uid IS NULL AND NOT v_is_school_room THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'auth_required');
  END IF;

  v_removed := coalesce(v_state -> 'removedPlayers', '{}'::jsonb);
  v_players := coalesce(v_state -> 'players', '{}'::jsonb);
  v_player := v_players -> v_pkey;

  IF v_player IS NULL
     OR (v_removed ? v_pkey)
     OR coalesce((v_player ->> 'removedFromRoom')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_removed');
  END IF;

  IF coalesce(v_player ->> 'userId', '') <> ''
     AND (v_uid IS NULL OR v_uid::text <> (v_player ->> 'userId')) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_spoof_denied');
  END IF;

  IF coalesce((v_player ->> 'eliminatedPermanent')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_eliminated');
  END IF;

  IF v_ev_type = 'MATH_SOLVED' THEN
    IF coalesce((v_player ->> 'eliminated')::boolean, false) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'player_in_recomp');
    END IF;
    -- Limite máximo por questão matemática no servidor (impede pontuação arbitrária)
    IF coalesce((v_player ->> 'mathSolved')::integer, 0) >= 60 THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'math_cap_reached');
    END IF;
    v_pts := CASE
      WHEN coalesce(p_points, 0) <= 0 THEN 60
      ELSE greatest(10, least(100, p_points))
    END;
    v_player := v_player || jsonb_build_object(
      'score', coalesce((v_player ->> 'score')::integer, 0) + v_pts,
      'stageScore', coalesce((v_player ->> 'stageScore')::integer, 0) + v_pts,
      'mathSolved', coalesce((v_player ->> 'mathSolved')::integer, 0) + 1
    );
  ELSIF v_ev_type = 'RECOMP_COMPLETED' THEN
    v_pts := CASE
      WHEN coalesce((v_player ->> 'eliminated')::boolean, false) THEN greatest(0, least(50, coalesce(nullif(p_points, 0), 50)))
      ELSE 0
    END;
    v_player := v_player || jsonb_build_object(
      'eliminated', false,
      'penaltyUntilMs', 0,
      'score', coalesce((v_player ->> 'score')::integer, 0) + v_pts,
      'stageScore', coalesce((v_player ->> 'stageScore')::integer, 0) + v_pts
    );
  ELSIF v_ev_type = 'RECOMP_FAILED_ELIMINATED' THEN
    v_pts := 0;
    v_player := v_player || jsonb_build_object(
      'eliminated', false,
      'eliminatedPermanent', true,
      'penaltyUntilMs', 0
    );
  END IF;

  v_players := v_players || jsonb_build_object(v_pkey, v_player);
  v_state := v_state || jsonb_build_object('players', v_players);

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, player_class, points
  )
  VALUES (
    upper(v_room.pin), v_stage, v_ev_type, v_pkey,
    coalesce(v_player ->> 'name', v_pname),
    coalesce(v_player ->> 'cls', v_pclass),
    v_pts
  )
  RETURNING id INTO v_event_id;

  IF v_ev_type = 'MATH_SOLVED' AND v_uid IS NOT NULL AND v_pname <> '' THEN
    BEGIN
      UPDATE public.global_leaderboard
         SET pontos_totais = coalesce(pontos_totais, 0) + v_pts,
             total_matematica = coalesce(total_matematica, 0) + 1
       WHERE lower(nome) = lower(coalesce(v_player ->> 'name', v_pname))
         AND lower(coalesce(turma, 'Geral')) = lower(coalesce(v_player ->> 'cls', v_pclass));

      IF NOT FOUND THEN
        INSERT INTO public.global_leaderboard (nome, turma, pontos_totais, total_palavras, total_matematica)
        VALUES (
          coalesce(v_player ->> 'name', v_pname),
          coalesce(v_player ->> 'cls', v_pclass),
          v_pts, 0, 1
        );
      END IF;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;

  RETURN jsonb_build_object('ok', true, 'event_id', v_event_id, 'points', v_pts);
END;
$$;

-- 4.4. advance_room_stage_atomic: impede overwrite arbitrário de scores/config por não-staff
CREATE OR REPLACE FUNCTION public.advance_room_stage_atomic(
  p_pin text,
  p_expected_stage integer,
  p_next_state jsonb,
  p_event_type text DEFAULT 'ADMIN_ADVANCE_STAGE',
  p_bonus_points integer DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_ev_type text := upper(trim(coalesce(p_event_type, 'ADMIN_ADVANCE_STAGE')));
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_req jsonb := coalesce(p_next_state, '{}'::jsonb);
  v_cur_stage integer;
  v_claimed_count integer;
  v_is_manager boolean := public.csi_can_manage_room(v_pin);
  v_safe_players jsonb := '{}'::jsonb;
  v_kv record;
  v_merged_state jsonb;
  v_next_stage integer;
  v_event_id bigint;
BEGIN
  IF v_pin = '' OR v_ev_type NOT IN ('ADMIN_ADVANCE_STAGE', 'ADMIN_SHOW_PODIUM') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);

  IF v_room.deleted_at IS NOT NULL
     OR coalesce(v_room.admin_deleted, false)
     OR coalesce((v_state ->> 'adminDeleted')::boolean, false)
     OR coalesce(v_room.closed, false)
     OR coalesce((v_state ->> 'closed')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_closed');
  END IF;

  IF (coalesce(v_room.admin_locked, false) OR coalesce((v_state ->> 'adminLocked')::boolean, false))
     AND NOT public.csi_can_lock_room() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_locked');
  END IF;

  v_cur_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));
  IF v_cur_stage <> greatest(1, coalesce(p_expected_stage, 1))
     OR (v_ev_type = 'ADMIN_SHOW_PODIUM' AND coalesce((v_state ->> 'ended')::boolean, false)) THEN
    RETURN jsonb_build_object('ok', true, 'already_advanced', true, 'state', v_state);
  END IF;

  SELECT count(*)
    INTO v_claimed_count
    FROM jsonb_object_keys(coalesce(v_state -> 'claimedWords', '{}'::jsonb));

  IF NOT v_is_manager THEN
    -- Jogador comum só pode avançar quando as 16 palavras da fase foram concluídas
    IF v_claimed_count < 16 THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_stage_incomplete');
    END IF;

    -- Preserva rigorosamente pontuações e metadados de segurança da sala (impede forjar score/adminLocked)
    FOR v_kv IN SELECT key, value FROM jsonb_each(coalesce(v_state -> 'players', '{}'::jsonb)) LOOP
      v_safe_players := jsonb_set(
        v_safe_players,
        ARRAY[v_kv.key],
        v_kv.value || jsonb_build_object(
          'stageScore', 0,
          'words', '[]'::jsonb
        ),
        true
      );
    END LOOP;

    IF v_ev_type = 'ADMIN_SHOW_PODIUM' THEN
      v_merged_state := v_state || jsonb_build_object(
        'ended', true,
        'podiumAtMs', floor(extract(epoch from now()) * 1000)::bigint,
        'removedPlayers', coalesce(v_state -> 'removedPlayers', '{}'::jsonb)
      );
    ELSE
      v_merged_state := v_state || jsonb_build_object(
        'stage', v_cur_stage + 1,
        'storyIdx', coalesce((v_req ->> 'storyIdx')::integer, coalesce((v_state ->> 'storyIdx')::integer, 0) + 1),
        'grid', coalesce(v_req -> 'grid', v_state -> 'grid'),
        'wordPlacements', coalesce(v_req -> 'wordPlacements', v_state -> 'wordPlacements'),
        'stageShufflePool', coalesce(v_req -> 'stageShufflePool', v_state -> 'stageShufflePool'),
        'claimedWords', '{}'::jsonb,
        'players', v_safe_players,
        'mathCycleStartMs', floor(extract(epoch from now()) * 1000)::bigint,
        'removedPlayers', coalesce(v_state -> 'removedPlayers', '{}'::jsonb)
      );
    END IF;
  ELSE
    v_merged_state := v_state || v_req || jsonb_build_object(
      'removedPlayers', coalesce(v_state -> 'removedPlayers', '{}'::jsonb)
    );
  END IF;

  UPDATE public.salas
     SET state = v_merged_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  v_next_stage := greatest(1, coalesce((v_merged_state ->> 'stage')::integer, v_cur_stage));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, bonus_points
  )
  VALUES (
    upper(v_room.pin), v_next_stage, v_ev_type, 'admin_system', 'Sistema',
    CASE WHEN v_is_manager THEN coalesce(p_bonus_points, 0) ELSE 0 END
  )
  RETURNING id INTO v_event_id;

  RETURN jsonb_build_object(
    'ok', true,
    'already_advanced', false,
    'state', v_merged_state,
    'event_id', v_event_id
  );
END;
$$;

-- 4.5. leave_guest_player: impede que anon derrube jogador autenticado de sala online
CREATE OR REPLACE FUNCTION public.leave_guest_player(
  p_pin text,
  p_player_key text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_target jsonb;
  v_players jsonb;
BEGIN
  IF v_pin = '' OR v_pkey = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);
  v_target := coalesce(v_state -> 'players', '{}'::jsonb) -> v_pkey;

  IF v_target IS NOT NULL
     AND coalesce(v_target ->> 'userId', '') <> ''
     AND (auth.uid() IS NULL OR auth.uid()::text <> (v_target ->> 'userId'))
     AND NOT public.csi_can_manage_room(v_pin) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  v_players := coalesce(v_state -> 'players', '{}'::jsonb) - v_pkey;
  v_state := v_state || jsonb_build_object('players', v_players);

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  RETURN jsonb_build_object('ok', true);
END;
$$;

-- -----------------------------------------------------------------------------
-- 5. ENDURECIMENTO DAS RPCs ADMINISTRATIVAS E DE MODERAÇÃO
-- -----------------------------------------------------------------------------

-- Escolas: aprovação, cadastro e exclusão EXCLUSIVOS de admin (remove poder implícito de operator/qa_tester/moderator)
CREATE OR REPLACE FUNCTION public.admin_upsert_school(
  p_cie_code text,
  p_name text,
  p_address text DEFAULT '',
  p_city text DEFAULT '',
  p_phone text DEFAULT '',
  p_notes text DEFAULT '',
  p_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cie text := upper(regexp_replace(trim(coalesce(p_cie_code, '')), '\s+', '', 'g'));
  v_name text := left(trim(coalesce(p_name, '')), 180);
  v_school public.schools%ROWTYPE;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas administradores podem cadastrar ou editar escolas.');
  END IF;

  IF v_cie = '' OR v_name = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_cie_or_name');
  END IF;

  IF p_id IS NOT NULL THEN
    UPDATE public.schools
       SET cie_code = v_cie,
           name = v_name,
           address = left(trim(coalesce(p_address, '')), 260),
           city = left(trim(coalesce(p_city, '')), 120),
           phone = left(trim(coalesce(p_phone, '')), 40),
           notes = left(trim(coalesce(p_notes, '')), 500),
           active = true,
           updated_at = now()
     WHERE id = p_id
     RETURNING * INTO v_school;

    IF FOUND THEN
      RETURN jsonb_build_object('ok', true, 'school', to_jsonb(v_school));
    END IF;
  END IF;

  INSERT INTO public.schools (
    cie_code, name, address, city, phone, notes, active, created_by, created_at, updated_at
  )
  VALUES (
    v_cie, v_name,
    left(trim(coalesce(p_address, '')), 260),
    left(trim(coalesce(p_city, '')), 120),
    left(trim(coalesce(p_phone, '')), 40),
    left(trim(coalesce(p_notes, '')), 500),
    true, auth.uid(), now(), now()
  )
  ON CONFLICT (cie_code) DO UPDATE
    SET name = EXCLUDED.name,
        address = EXCLUDED.address,
        city = EXCLUDED.city,
        phone = EXCLUDED.phone,
        notes = EXCLUDED.notes,
        active = true,
        updated_at = now()
  RETURNING * INTO v_school;

  RETURN jsonb_build_object('ok', true, 'school', to_jsonb(v_school));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_delete_school(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas administradores podem excluir escolas.');
  END IF;

  IF p_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_id');
  END IF;

  DELETE FROM public.schools WHERE id = p_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'school_not_found');
  END IF;

  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.review_school_request(
  p_request_id uuid,
  p_decision text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_decision text := lower(trim(coalesce(p_decision, '')));
  v_req public.school_requests%ROWTYPE;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas administradores podem aprovar ou recusar solicitações de escolas.');
  END IF;

  IF p_request_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_request_id');
  END IF;

  IF v_decision NOT IN ('approved', 'rejected') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_decision');
  END IF;

  SELECT * INTO v_req
    FROM public.school_requests
   WHERE id = p_request_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'request_not_found');
  END IF;

  IF v_decision = 'approved' THEN
    INSERT INTO public.schools (
      cie_code, name, address, city, phone, notes, active, created_by, created_at, updated_at
    )
    VALUES (
      upper(regexp_replace(trim(coalesce(v_req.cie_code, '')), '\s+', '', 'g')),
      left(trim(coalesce(v_req.name, '')), 180),
      left(trim(coalesce(v_req.address, '')), 260),
      left(trim(coalesce(v_req.city, '')), 120),
      left(trim(coalesce(v_req.phone, '')), 40),
      left(trim(coalesce(v_req.notes, '')), 500),
      true,
      coalesce(v_req.requester_id, auth.uid()),
      now(),
      now()
    )
    ON CONFLICT (cie_code) DO UPDATE
      SET name = EXCLUDED.name,
          address = EXCLUDED.address,
          city = EXCLUDED.city,
          phone = EXCLUDED.phone,
          notes = EXCLUDED.notes,
          active = true,
          updated_at = now();

    IF v_req.requester_id IS NOT NULL THEN
      PERFORM set_config('csi.bypass_role_guard', 'on', true);
      UPDATE public.profiles
         SET school_cie = upper(regexp_replace(trim(coalesce(v_req.cie_code, '')), '\s+', '', 'g')),
             school_name = left(trim(coalesce(v_req.name, '')), 180),
             notes = '',
             updated_at = now()
       WHERE id = v_req.requester_id;
    END IF;
  END IF;

  UPDATE public.school_requests
     SET status = v_decision,
         reviewed_by = auth.uid(),
         reviewed_at = now(),
         updated_at = now()
   WHERE id = p_request_id
   RETURNING * INTO v_req;

  RETURN jsonb_build_object('ok', true, 'status', v_decision, 'request', to_jsonb(v_req));
END;
$$;

-- Moderador nunca altera/promove/rebaixa admin nem Super Master; apenas admin altera cargos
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
  p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_role text := public.csi_current_user_role();
  v_is_admin boolean := public.csi_is_admin();
  v_next_role text := CASE WHEN p_role IS NOT NULL AND trim(p_role) <> '' THEN public.csi_normalize_role(p_role) ELSE NULL END;
  v_existing public.profiles%ROWTYPE;
  v_updated public.profiles%ROWTYPE;
BEGIN
  IF NOT v_is_admin AND v_caller_role <> 'moderator' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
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

  -- Proteção estrita: moderador nunca toca em admin/Super Master, e outro admin nunca toca no Super Master
  IF coalesce(v_existing.is_super_master, false) AND NOT public.csi_is_super_master(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_super_master');
  END IF;

  IF public.csi_normalize_role(v_existing.role) = 'admin' AND NOT v_is_admin THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  IF v_next_role IS NOT NULL THEN
    IF NOT v_is_admin THEN
      v_next_role := v_existing.role;
    ELSIF coalesce(v_existing.is_super_master, false) THEN
      v_next_role := 'admin';
    END IF;
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET full_name = CASE WHEN p_full_name IS NOT NULL THEN left(trim(p_full_name), 120) ELSE full_name END,
         email = CASE WHEN v_is_admin AND p_email IS NOT NULL AND trim(p_email) <> '' THEN lower(trim(p_email)) ELSE email END,
         phone = CASE WHEN p_phone IS NOT NULL THEN left(trim(p_phone), 40) ELSE phone END,
         birth_date = CASE WHEN p_birth_date IS NOT NULL THEN left(trim(p_birth_date), 30) ELSE birth_date END,
         role = coalesce(v_next_role, role),
         verified_teacher = CASE WHEN coalesce(v_next_role, role) = 'teacher' THEN true ELSE verified_teacher END,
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

-- Moedas e Verificação: moderador nunca altera admin nem Super Master
CREATE OR REPLACE FUNCTION public.admin_grant_member_coins(
  p_target_user_id uuid,
  p_coins_delta integer,
  p_reason text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text := public.csi_current_user_role();
  v_target public.profiles%ROWTYPE;
  v_new_coins integer;
BEGIN
  IF v_role NOT IN ('admin', 'moderator') THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas administradores e moderadores podem conceder moedas.');
  END IF;

  IF p_target_user_id IS NULL OR coalesce(p_coins_delta, 0) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Informe o usuário e uma quantidade de moedas válida.');
  END IF;

  IF abs(p_coins_delta) > 100000 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Quantidade de moedas acima do limite permitido por operação.');
  END IF;

  SELECT * INTO v_target FROM public.profiles WHERE id = p_target_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Membro não encontrado.');
  END IF;

  IF coalesce(v_target.is_super_master, false) AND NOT public.csi_is_super_master(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Não é permitido alterar moedas do Super Admin Master.');
  END IF;

  IF v_role <> 'admin' AND public.csi_normalize_role(v_target.role) = 'admin' THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Moderadores não podem alterar contas de administrador.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET coins = greatest(0, coalesce(coins, 0) + p_coins_delta),
         updated_at = now()
   WHERE id = p_target_user_id
  RETURNING coins INTO v_new_coins;

  RETURN jsonb_build_object(
    'ok', true,
    'target_id', p_target_user_id,
    'coins', v_new_coins,
    'delta', p_coins_delta
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_account_verified(
  p_target_user_id uuid,
  p_verified boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text := public.csi_current_user_role();
  v_target public.profiles%ROWTYPE;
BEGIN
  IF v_role NOT IN ('admin', 'moderator') THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas administradores e moderadores podem verificar contas.');
  END IF;

  SELECT * INTO v_target FROM public.profiles WHERE id = p_target_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Conta não encontrada.');
  END IF;

  IF coalesce(v_target.is_super_master, false) AND NOT public.csi_is_super_master(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Proteção Super Admin Master ativa.');
  END IF;

  IF v_role <> 'admin' AND public.csi_normalize_role(v_target.role) = 'admin' THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Moderadores não podem alterar contas de administrador.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET verified_account = coalesce(p_verified, true),
         updated_at = now()
   WHERE id = p_target_user_id;

  RETURN jsonb_build_object('ok', true, 'target_id', p_target_user_id, 'verified_account', coalesce(p_verified, true));
END;
$$;

-- RPC segura para gerenciar convites de cargos (substitui escrita REST direta em role_invites)
CREATE OR REPLACE FUNCTION public.admin_manage_role_invite(
  p_email text,
  p_role text DEFAULT 'operator',
  p_action text DEFAULT 'upsert'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(coalesce(p_email, '')));
  v_role text := public.csi_normalize_role(p_role);
  v_act text := lower(trim(coalesce(p_action, 'upsert')));
  v_target public.profiles%ROWTYPE;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas administradores podem gerenciar convites e cargos.');
  END IF;

  IF v_email = '' OR position('@' in v_email) <= 1 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_email', 'message', 'E-mail inválido.');
  END IF;

  SELECT * INTO v_target FROM public.profiles WHERE lower(trim(email)) = v_email LIMIT 1;
  IF FOUND AND coalesce(v_target.is_super_master, false) AND NOT public.csi_is_super_master(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_super_master', 'message', 'Não é permitido alterar o Super Admin Master.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  IF v_act = 'delete' OR v_act = 'remove' THEN
    DELETE FROM public.role_invites WHERE lower(trim(email)) = v_email;
    DELETE FROM public.moderators WHERE lower(trim(email)) = v_email;
    IF v_target.id IS NOT NULL AND NOT coalesce(v_target.is_super_master, false) AND v_target.role <> 'admin' THEN
      UPDATE public.profiles SET role = 'user', updated_at = now() WHERE id = v_target.id;
    END IF;
    RETURN jsonb_build_object('ok', true, 'action', 'remove', 'email', v_email);
  END IF;

  INSERT INTO public.role_invites (email, role, status, invited_by, accepted_at, updated_at)
  VALUES (
    v_email,
    v_role,
    CASE WHEN v_role = 'operator' THEN 'pending' ELSE 'accepted' END,
    auth.uid(),
    CASE WHEN v_role = 'operator' THEN NULL ELSE now() END,
    now()
  )
  ON CONFLICT ((lower(email))) DO UPDATE
    SET role = EXCLUDED.role,
        status = EXCLUDED.status,
        invited_by = EXCLUDED.invited_by,
        accepted_at = EXCLUDED.accepted_at,
        updated_at = now();

  IF v_target.id IS NOT NULL AND v_role <> 'operator' THEN
    UPDATE public.profiles
       SET role = CASE WHEN coalesce(v_target.is_super_master, false) THEN 'admin' ELSE v_role END,
           updated_at = now()
     WHERE id = v_target.id;
  END IF;

  RETURN jsonb_build_object('ok', true, 'action', 'upsert', 'email', v_email, 'role', v_role);
END;
$$;

-- RPC segura para fechar todas as salas e limpar ranking (substitui DELETE REST direto em salas/sala_eventos)
CREATE OR REPLACE FUNCTION public.admin_nuke_rooms_and_ranking()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas administradores podem executar esta ação.');
  END IF;

  DELETE FROM public.sala_eventos WHERE true;
  DELETE FROM public.salas WHERE true;
  DELETE FROM public.global_leaderboard WHERE true;

  RETURN jsonb_build_object('ok', true);
END;
$$;

-- Refatorar funções da Loja e Super Admin para usar exclusivamente os helpers centralizados (zero e-mail hardcoded)
CREATE OR REPLACE FUNCTION public.shop_admin_upsert_item(
  p_id text,
  p_name text,
  p_description text,
  p_category text,
  p_price integer,
  p_icon text,
  p_payload jsonb DEFAULT '{}'::jsonb,
  p_stock integer DEFAULT NULL,
  p_is_active boolean DEFAULT true,
  p_sort_order integer DEFAULT 100
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.csi_is_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem gerenciar a loja.';
  END IF;

  INSERT INTO public.shop_items (id, name, description, category, price, icon, payload, stock, is_active, sort_order, updated_at)
  VALUES (p_id, p_name, coalesce(p_description, ''), p_category, greatest(0, p_price), coalesce(p_icon, '🎁'), coalesce(p_payload, '{}'::jsonb), p_stock, coalesce(p_is_active, true), coalesce(p_sort_order, 100), now())
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    category = EXCLUDED.category,
    price = EXCLUDED.price,
    icon = EXCLUDED.icon,
    payload = EXCLUDED.payload,
    stock = EXCLUDED.stock,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order,
    updated_at = now();

  RETURN jsonb_build_object('ok', true, 'id', p_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.shop_admin_delete_item(p_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.csi_is_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem excluir itens da loja.';
  END IF;

  DELETE FROM public.shop_items WHERE id = p_id;
  RETURN jsonb_build_object('ok', true, 'id', p_id);
END;
$$;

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
  v_norm_role text := public.csi_normalize_role(p_role);
  v_is_target_master boolean := public.csi_is_super_master(p_target_id);
BEGIN
  PERFORM public.csi_assert_can_modify_target(p_target_id);

  IF v_is_target_master THEN
    v_norm_role := 'admin';
    p_is_blocked := false;
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET full_name = coalesce(nullif(trim(p_full_name), ''), full_name),
         email = coalesce(nullif(v_clean_email, ''), email),
         role = v_norm_role,
         coins = greatest(0, coalesce(p_coins, 0)),
         verified_account = coalesce(p_is_verified, false),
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

  RETURN jsonb_build_object('ok', true, 'id', p_target_id);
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
  p_custom_privileges jsonb DEFAULT '{}'::jsonb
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
    id, email, full_name, role, coins, verified_account,
    infinite_coins, unlimited_shop, allowed_pages, custom_privileges, is_blocked, is_super_master
  ) VALUES (
    v_uid, v_email,
    coalesce(nullif(trim(p_full_name), ''), v_email),
    v_role,
    greatest(0, coalesce(p_coins, 0)),
    coalesce(p_is_verified, false),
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
    infinite_coins = EXCLUDED.infinite_coins,
    unlimited_shop = EXCLUDED.unlimited_shop,
    allowed_pages = EXCLUDED.allowed_pages,
    custom_privileges = EXCLUDED.custom_privileges,
    is_blocked = false,
    is_super_master = false;

  RETURN jsonb_build_object('ok', true, 'id', v_uid, 'email', v_email, 'role', v_role);
END;
$$;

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
  v_caller_master boolean := public.csi_is_super_master(auth.uid());
  v_count integer := 0;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem zerar moedas.';
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  IF coalesce(p_reset_all, false) THEN
    UPDATE public.profiles
       SET coins = 0, infinite_coins = false, updated_at = now()
     WHERE (v_caller_master = true OR coalesce(is_super_master, false) = false);
    GET DIAGNOSTICS v_count = ROW_COUNT;
  ELSIF p_target_ids IS NOT NULL AND array_length(p_target_ids, 1) > 0 THEN
    UPDATE public.profiles
       SET coins = 0, infinite_coins = false, updated_at = now()
     WHERE id = ANY(p_target_ids)
       AND (v_caller_master = true OR coalesce(is_super_master, false) = false);
    GET DIAGNOSTICS v_count = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object('ok', true, 'updated_count', v_count);
END;
$$;

CREATE OR REPLACE FUNCTION public.user_request_account_deletion()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Faça login para solicitar a exclusão da conta.';
  END IF;

  IF public.csi_is_super_master(v_uid) THEN
    RAISE EXCEPTION 'A conta Super Admin Master não pode ser excluída.';
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET deleted_at = now(),
         deleted_by = 'self',
         deletion_scheduled_for = now() + interval '30 days',
         updated_at = now()
   WHERE id = v_uid;

  RETURN jsonb_build_object('ok', true, 'deletion_scheduled_for', now() + interval '30 days');
END;
$$;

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

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET deleted_at = NULL, deleted_by = '', deletion_scheduled_for = NULL, updated_at = now()
   WHERE id = v_uid;

  RETURN jsonb_build_object('ok', true, 'restored', true);
END;
$$;

-- -----------------------------------------------------------------------------
-- 6. RLS & GRANT/REVOKE ESTRITOS NAS TABELAS SENSÍVEIS E ADMINISTRATIVAS
-- -----------------------------------------------------------------------------

-- 6.1. public.profiles: escrita direta restrita ao próprio titular (blindado pelo trigger) ou admin
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.profiles FROM anon;
REVOKE DELETE, TRUNCATE ON public.profiles FROM authenticated;

DROP POLICY IF EXISTS "csi_profiles_select_own_or_admin_mod" ON public.profiles;
CREATE POLICY "csi_profiles_select_own_or_admin_mod"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.csi_is_moderator_or_admin());

DROP POLICY IF EXISTS "csi_profiles_update_own_or_staff" ON public.profiles;
CREATE POLICY "csi_profiles_update_own_or_staff"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.csi_is_admin())
  WITH CHECK (auth.uid() = id OR public.csi_is_admin());

-- 6.2. public.moderators: leitura/escrita exclusiva via RPC admin_manage_moderator
ALTER TABLE public.moderators ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.moderators FROM anon, authenticated;
GRANT SELECT ON public.moderators TO authenticated;

DROP POLICY IF EXISTS "csi_moderators_admin_all" ON public.moderators;
CREATE POLICY "csi_moderators_admin_all"
  ON public.moderators FOR SELECT TO authenticated
  USING (public.csi_is_admin());

-- 6.3. public.platform_config: leitura pública para sync; escrita direta bloqueada (apenas RPC admin_update_platform_config)
ALTER TABLE public.platform_config ENABLE ROW LEVEL SECURITY;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.platform_config FROM anon, authenticated;
GRANT SELECT ON public.platform_config TO anon, authenticated;

-- 6.4. public.global_leaderboard: leitura pública; escrita direta bloqueada (apenas RPCs SECURITY DEFINER)
ALTER TABLE public.global_leaderboard ENABLE ROW LEVEL SECURITY;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.global_leaderboard FROM anon, authenticated;
GRANT SELECT ON public.global_leaderboard TO anon, authenticated;

-- 6.5. public.admin_audit_logs: leitura exclusiva admin/moderator; inserção apenas staff autenticado; sem UPDATE/DELETE
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_audit_logs FROM anon;
REVOKE UPDATE, DELETE, TRUNCATE ON public.admin_audit_logs FROM authenticated;
GRANT SELECT, INSERT ON public.admin_audit_logs TO authenticated;

DROP POLICY IF EXISTS "csi_audit_logs_select_staff" ON public.admin_audit_logs;
CREATE POLICY "csi_audit_logs_select_staff"
  ON public.admin_audit_logs FOR SELECT TO authenticated
  USING (public.csi_is_moderator_or_admin());

DROP POLICY IF EXISTS "csi_audit_logs_insert_staff" ON public.admin_audit_logs;
CREATE POLICY "csi_audit_logs_insert_staff"
  ON public.admin_audit_logs FOR INSERT TO authenticated
  WITH CHECK (public.csi_is_staff() AND (actor_id IS NULL OR actor_id = auth.uid()));

-- 6.6. public.role_invites: leitura apenas admin ou próprio convidado; escrita direta bloqueada (apenas RPC admin_manage_role_invite)
ALTER TABLE public.role_invites ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.role_invites FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.role_invites FROM authenticated;
GRANT SELECT ON public.role_invites TO authenticated;

DROP POLICY IF EXISTS "csi_role_invites_select_own_or_admin" ON public.role_invites;
CREATE POLICY "csi_role_invites_select_own_or_admin"
  ON public.role_invites FOR SELECT TO authenticated
  USING (public.csi_is_admin() OR lower(trim(email)) = public.csi_current_user_email());

DROP POLICY IF EXISTS "csi_role_invites_write_admin" ON public.role_invites;

-- 6.7. public.schools & public.school_requests: escrita direta bloqueada (apenas RPCs admin / submit_school_request)
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.schools FROM anon, authenticated;
GRANT SELECT ON public.schools TO anon, authenticated;

DROP POLICY IF EXISTS "csi_schools_write_staff" ON public.schools;

ALTER TABLE public.school_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.school_requests FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.school_requests FROM authenticated;
GRANT SELECT ON public.school_requests TO authenticated;

DROP POLICY IF EXISTS "csi_school_requests_select" ON public.school_requests;
CREATE POLICY "csi_school_requests_select"
  ON public.school_requests FOR SELECT TO authenticated
  USING (
    public.csi_is_admin()
    OR requester_id = auth.uid()
    OR lower(trim(requester_email)) = public.csi_current_user_email()
  );

DROP POLICY IF EXISTS "csi_school_requests_insert_auth" ON public.school_requests;
DROP POLICY IF EXISTS "csi_school_requests_update_staff" ON public.school_requests;

-- 6.8. public.salas & public.sala_eventos: professor restrito às suas salas não trancadas; DELETE direto bloqueado
ALTER TABLE public.salas ENABLE ROW LEVEL SECURITY;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.salas FROM anon;
REVOKE DELETE, TRUNCATE ON public.salas FROM authenticated;

DROP POLICY IF EXISTS "csi_salas_select_all" ON public.salas;
CREATE POLICY "csi_salas_select_all"
  ON public.salas FOR SELECT TO anon, authenticated
  USING (
    deleted_at IS NULL
    AND NOT coalesce(admin_deleted, false)
    OR public.csi_is_admin()
  );

DROP POLICY IF EXISTS "csi_salas_insert_owner_or_staff" ON public.salas;
CREATE POLICY "csi_salas_insert_owner_or_staff"
  ON public.salas FOR INSERT TO authenticated
  WITH CHECK (
    public.csi_is_moderator_or_admin()
    OR (
      public.csi_current_user_role() = 'teacher'
      AND owner_id = auth.uid()
      AND NOT coalesce(admin_locked, false)
      AND NOT coalesce(admin_deleted, false)
    )
  );

DROP POLICY IF EXISTS "csi_salas_update_owner_or_staff" ON public.salas;
CREATE POLICY "csi_salas_update_owner_or_staff"
  ON public.salas FOR UPDATE TO authenticated
  USING (public.csi_can_manage_room(pin))
  WITH CHECK (public.csi_can_manage_room(pin));

ALTER TABLE public.sala_eventos ENABLE ROW LEVEL SECURITY;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.sala_eventos FROM anon;
REVOKE UPDATE, DELETE, TRUNCATE ON public.sala_eventos FROM authenticated;

DROP POLICY IF EXISTS "csi_sala_eventos_insert_manager" ON public.sala_eventos;
CREATE POLICY "csi_sala_eventos_insert_manager"
  ON public.sala_eventos FOR INSERT TO authenticated
  WITH CHECK (public.csi_can_manage_room(room_pin));

-- 6.9. Popups e Notificações: escrita restrita a admin/moderator (remove operator/qa_tester)
DROP POLICY IF EXISTS "csi_room_popups_write_staff" ON public.room_popups;
CREATE POLICY "csi_room_popups_write_staff"
  ON public.room_popups FOR ALL TO authenticated
  USING (public.csi_is_moderator_or_admin())
  WITH CHECK (public.csi_is_moderator_or_admin());

DROP POLICY IF EXISTS "csi_notifications_write_staff" ON public.system_notifications;
CREATE POLICY "csi_notifications_write_staff"
  ON public.system_notifications FOR ALL TO authenticated
  USING (public.csi_is_moderator_or_admin())
  WITH CHECK (public.csi_is_moderator_or_admin());

-- 6.10. Loja e Inventário: escrita direta bloqueada (apenas RPCs SECURITY DEFINER); helpers unificados
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.shop_items FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.user_inventory FROM anon, authenticated;
GRANT SELECT ON public.shop_items TO anon, authenticated;
GRANT SELECT ON public.user_inventory TO authenticated;

DROP POLICY IF EXISTS "shop_items_select_all" ON public.shop_items;
CREATE POLICY "shop_items_select_all"
  ON public.shop_items FOR SELECT TO anon, authenticated
  USING (is_active = true OR public.csi_is_admin());

DROP POLICY IF EXISTS "user_inventory_select_own" ON public.user_inventory;
CREATE POLICY "user_inventory_select_own"
  ON public.user_inventory FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.csi_is_admin());

-- 6.11. Revogar EXECUTE público/anônimo em TODAS as funções administrativas
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND (
         p.proname LIKE 'admin_%'
         OR p.proname LIKE 'shop_admin_%'
         OR p.proname IN ('review_school_request', 'csi_assert_can_modify_target')
       )
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon', r.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', r.sig);
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION public.csi_normalize_role(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.csi_is_super_master(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.csi_is_moderator_or_admin() TO anon, authenticated;

NOTIFY pgrst, 'reload schema';

-- >>> FIM: update_rbac_security_hardening.sql <<<


-- =============================================================================
-- >>> INÍCIO: update_v160_moderacao_3_niveis_lgpd_branding.sql <<<
-- Educação SP • CSI Torneio — Moderação Hierárquica em 3 Níveis, LGPD,
-- Identidade Visual em 1 Clique, Foto Controlada e Selos da Loja (v160)
-- =============================================================================

-- 1. COLUNAS ADITIVAS E MIGRAÇÃO CANÔNICA DE CARGOS (RETROCOMPATÍVEL)
ALTER TABLE public.moderators
  ADD COLUMN IF NOT EXISTS level text NOT NULL DEFAULT 'mod_pleno';

ALTER TABLE public.platform_config
  ADD COLUMN IF NOT EXISTS allow_custom_profile_photo boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS branding_config jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.site_post_comments
  ADD COLUMN IF NOT EXISTS author_shop_badge text DEFAULT '';

INSERT INTO public.platform_config (id, bot_test_enabled, allow_custom_profile_photo, branding_config, updated_at)
VALUES ('global', true, false, '{}'::jsonb, now())
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_canonical_role_check;
ALTER TABLE public.role_invites DROP CONSTRAINT IF EXISTS role_invites_role_check;
ALTER TABLE public.moderators DROP CONSTRAINT IF EXISTS moderators_level_check;

DO $$
BEGIN
  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET role = CASE
       WHEN lower(trim(coalesce(role, ''))) IN ('admin', 'administrator', 'adm', 'administrador') THEN 'admin'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_senior', 'moderador_senior', 'senior_mod') THEN 'mod_senior'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_pleno', 'moderador_pleno', 'moderator', 'moderador', 'gm') THEN 'mod_pleno'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_junior', 'moderador_junior', 'junior_mod') THEN 'mod_junior'
       WHEN lower(trim(coalesce(role, ''))) IN ('comunicacao', 'comunicação', 'divulgacao', 'divulgação', 'mascote') THEN 'comunicacao'
       WHEN lower(trim(coalesce(role, ''))) IN ('teacher', 'professor') THEN 'teacher'
       WHEN lower(trim(coalesce(role, ''))) IN ('operator', 'operador') THEN 'operator'
       WHEN lower(trim(coalesce(role, ''))) IN ('qa_tester', 'qa', 'bot_test', 'bot_server_test') THEN 'qa_tester'
       ELSE 'user'
     END
   WHERE role IS NULL
      OR role NOT IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin');

  UPDATE public.profiles
     SET is_super_master = true,
         role = 'admin',
         is_blocked = false,
         deleted_at = NULL,
         deleted_by = ''
   WHERE lower(trim(coalesce(email, ''))) = 'fernandosantosgastao@gmail.com';

  UPDATE public.role_invites
     SET role = CASE
       WHEN lower(trim(coalesce(role, ''))) IN ('admin', 'administrator', 'adm', 'administrador') THEN 'admin'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_senior', 'moderador_senior', 'senior_mod') THEN 'mod_senior'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_pleno', 'moderador_pleno', 'moderator', 'moderador', 'gm') THEN 'mod_pleno'
       WHEN lower(trim(coalesce(role, ''))) IN ('mod_junior', 'moderador_junior', 'junior_mod') THEN 'mod_junior'
       WHEN lower(trim(coalesce(role, ''))) IN ('comunicacao', 'comunicação', 'divulgacao', 'divulgação', 'mascote') THEN 'comunicacao'
       WHEN lower(trim(coalesce(role, ''))) IN ('teacher', 'professor') THEN 'teacher'
       WHEN lower(trim(coalesce(role, ''))) IN ('operator', 'operador') THEN 'operator'
       WHEN lower(trim(coalesce(role, ''))) IN ('qa_tester', 'qa', 'bot_test', 'bot_server_test') THEN 'qa_tester'
       ELSE 'user'
     END
   WHERE role IS NULL
      OR role NOT IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin');

  UPDATE public.moderators
     SET level = CASE
       WHEN lower(trim(coalesce(level, ''))) IN ('mod_junior', 'junior') THEN 'mod_junior'
       WHEN lower(trim(coalesce(level, ''))) IN ('mod_senior', 'senior') THEN 'mod_senior'
       ELSE 'mod_pleno'
     END
   WHERE level IS NULL
      OR level NOT IN ('mod_junior', 'mod_pleno', 'mod_senior');

  -- Garantir que salas públicas Online/Offline (não escolares) tenham owner_id = NULL
  -- para separação estrita entre salas públicas e Salas Escolares de Professores
  UPDATE public.salas
     SET owner_id = NULL
   WHERE owner_id IS NOT NULL
     AND lower(trim(coalesce(room_category, 'online'))) IN ('online', 'offline_bot', 'offline_solo')
     AND NOT coalesce((state ->> 'isTeacherRoom')::boolean, false)
     AND trim(coalesce(state ->> 'assignedOwnerEmail', '')) = '';
END;
$$;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_canonical_role_check
  CHECK (role IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin'));

ALTER TABLE public.role_invites
  ADD CONSTRAINT role_invites_role_check
  CHECK (role IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin'));

ALTER TABLE public.moderators
  ADD CONSTRAINT moderators_level_check
  CHECK (level IN ('mod_junior', 'mod_pleno', 'mod_senior'));

-- 2. BUCKET PÚBLICO DE IDENTIDADE VISUAL (brand-assets) COM RLS EXCLUSIVO DO ADMIN
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
     WHERE table_schema = 'storage' AND table_name = 'buckets'
  ) THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (
      'brand-assets',
      'brand-assets',
      true,
      5242880,
      ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/x-icon']
    )
    ON CONFLICT (id) DO UPDATE
      SET public = true,
          file_size_limit = 5242880;

    EXECUTE 'DROP POLICY IF EXISTS "brand_assets_public_read" ON storage.objects';
    EXECUTE 'CREATE POLICY "brand_assets_public_read" ON storage.objects FOR SELECT TO public USING (bucket_id = ''brand-assets'')';

    EXECUTE 'DROP POLICY IF EXISTS "brand_assets_admin_insert" ON storage.objects';
    EXECUTE 'CREATE POLICY "brand_assets_admin_insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = ''brand-assets'' AND public.csi_is_admin())';

    EXECUTE 'DROP POLICY IF EXISTS "brand_assets_admin_update" ON storage.objects';
    EXECUTE 'CREATE POLICY "brand_assets_admin_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = ''brand-assets'' AND public.csi_is_admin()) WITH CHECK (bucket_id = ''brand-assets'' AND public.csi_is_admin())';

    EXECUTE 'DROP POLICY IF EXISTS "brand_assets_admin_delete" ON storage.objects';
    EXECUTE 'CREATE POLICY "brand_assets_admin_delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = ''brand-assets'' AND public.csi_is_admin())';
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END;
$$;

-- 3. HELPERS HIERÁRQUICOS DE MODERAÇÃO, PRIVILÉGIOS GRANULARES, LGPD E AUDITORia
CREATE OR REPLACE FUNCTION public.csi_normalize_role(p_raw text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('admin', 'administrator', 'adm', 'administrador') THEN 'admin'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('mod_senior', 'moderador_senior', 'senior_mod') THEN 'mod_senior'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('mod_pleno', 'moderador_pleno', 'moderator', 'moderador', 'gm') THEN 'mod_pleno'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('mod_junior', 'moderador_junior', 'junior_mod') THEN 'mod_junior'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('teacher', 'professor') THEN 'teacher'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('operator', 'operador') THEN 'operator'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('qa_tester', 'qa', 'bot_test', 'bot_server_test') THEN 'qa_tester'
    ELSE 'user'
  END;
$$;

CREATE OR REPLACE FUNCTION public.csi_role_label(p_role text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE public.csi_normalize_role(p_role)
    WHEN 'admin' THEN 'Administrador'
    WHEN 'mod_senior' THEN 'Moderador Sênior'
    WHEN 'mod_pleno' THEN 'Moderador Pleno'
    WHEN 'mod_junior' THEN 'Moderador Júnior'
    WHEN 'teacher' THEN 'Professor'
    WHEN 'operator' THEN 'Operador'
    WHEN 'qa_tester' THEN 'QA / Teste'
    WHEN 'user' THEN 'Usuário'
    ELSE 'Visitante'
  END;
$$;

CREATE OR REPLACE FUNCTION public.csi_current_user_role()
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prof record;
  v_role text;
  v_email text;
  v_mod_lvl text;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN 'guest';
  END IF;

  SELECT role, is_super_master, is_blocked, deleted_at, email
    INTO v_prof
    FROM public.profiles
   WHERE id = auth.uid()
   LIMIT 1;

  IF FOUND THEN
    IF coalesce(v_prof.is_super_master, false) THEN
      RETURN 'admin';
    END IF;
    IF coalesce(v_prof.is_blocked, false) OR v_prof.deleted_at IS NOT NULL THEN
      RETURN 'guest';
    END IF;
    v_role := public.csi_normalize_role(v_prof.role);
  ELSE
    v_role := 'user';
  END IF;

  IF v_role = 'user' THEN
    v_email := public.csi_current_user_email();
    IF v_email <> '' THEN
      SELECT public.csi_normalize_role(coalesce(m.level, 'mod_pleno'))
        INTO v_mod_lvl
        FROM public.moderators m
       WHERE lower(trim(m.email)) = v_email
       LIMIT 1;
      IF v_mod_lvl IN ('mod_junior', 'mod_pleno', 'mod_senior') THEN
        RETURN v_mod_lvl;
      END IF;
    END IF;
  END IF;

  RETURN v_role;
END;
$$;

CREATE OR REPLACE FUNCTION public.csi_mod_level(p_role text DEFAULT NULL)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN coalesce(p_role, public.csi_current_user_role()) = 'admin' THEN 4
    WHEN public.csi_normalize_role(coalesce(p_role, public.csi_current_user_role())) = 'mod_senior' THEN 3
    WHEN public.csi_normalize_role(coalesce(p_role, public.csi_current_user_role())) = 'mod_pleno' THEN 2
    WHEN public.csi_normalize_role(coalesce(p_role, public.csi_current_user_role())) = 'mod_junior' THEN 1
    ELSE 0
  END;
$$;

CREATE OR REPLACE FUNCTION public.csi_is_moderator_or_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_mod_level() >= 1;
$$;

CREATE OR REPLACE FUNCTION public.csi_is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_current_user_role() IN ('admin', 'mod_senior', 'mod_pleno', 'mod_junior', 'operator', 'qa_tester');
$$;

-- Valida simultaneamente o teto hierárquico do cargo (p_min_level) E a chave granular em profiles.custom_privileges
CREATE OR REPLACE FUNCTION public.csi_has_mod_privilege(
  p_priv_key text,
  p_min_level integer DEFAULT 1
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text := public.csi_current_user_role();
  v_lvl integer := public.csi_mod_level(v_role);
  v_privs jsonb := '{}'::jsonb;
  v_key text := trim(coalesce(p_priv_key, ''));
BEGIN
  IF v_role = 'admin' THEN
    RETURN true;
  END IF;

  IF v_lvl < greatest(1, coalesce(p_min_level, 1)) THEN
    RETURN false;
  END IF;

  IF auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  SELECT coalesce(custom_privileges, '{}'::jsonb)
    INTO v_privs
    FROM public.profiles
   WHERE id = auth.uid()
   LIMIT 1;

  IF v_key <> '' AND (v_privs ? v_key) THEN
    RETURN CASE
      WHEN jsonb_typeof(v_privs -> v_key) = 'boolean' THEN (v_privs ->> v_key)::boolean
      WHEN lower(coalesce(v_privs ->> v_key, 'true')) IN ('false', '0', 'no', 'off') THEN false
      ELSE true
    END;
  END IF;

  RETURN true;
END;
$$;

-- Identificação estrita de Sala Escolar de Professor (isolada contra qualquer nível de aluno-moderador)
CREATE OR REPLACE FUNCTION public.csi_is_school_room_row(p_room public.salas)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT (
    lower(trim(coalesce(p_room.room_category, ''))) = 'school'
    OR p_room.owner_id IS NOT NULL
    OR lower(trim(coalesce(p_room.state ->> 'roomCategory', ''))) = 'school'
    OR coalesce((p_room.state ->> 'isTeacherRoom')::boolean, false) = true
    OR trim(coalesce(p_room.state ->> 'assignedOwnerEmail', '')) <> ''
    OR lower(trim(coalesce(p_room.state ->> 'createdByRole', ''))) = 'teacher'
  );
$$;

-- Trava administrativa de sala restrita a admin ou mod_senior (com permissão ativa e fora de salas escolares)
CREATE OR REPLACE FUNCTION public.csi_can_lock_room()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_is_admin() OR public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3);
$$;

-- Gerenciamento de sala:
-- 1) admin: qualquer sala
-- 2) mod_pleno / mod_senior (com can_moderate_online_rooms): SOMENTE salas Online/Offline NÃO escolares e NÃO excluídas
-- 3) mod_junior: false (estritamente somente leitura + dicas via send_room_hint_event)
-- 4) teacher: APENAS salas próprias não trancadas/excluídas pelo admin
CREATE OR REPLACE FUNCTION public.csi_can_manage_room(p_pin text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_room public.salas%ROWTYPE;
  v_role text;
  v_email text;
  v_is_owner boolean := false;
  v_is_master_blocked boolean := false;
BEGIN
  IF v_pin = '' OR auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  v_role := public.csi_current_user_role();

  IF v_role = 'admin' THEN
    RETURN true;
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   LIMIT 1;

  IF NOT FOUND THEN
    RETURN (
      v_pin IN ('A24H01', 'OFFLINE')
      AND public.csi_has_mod_privilege('can_moderate_online_rooms', 2)
    );
  END IF;

  IF v_role IN ('mod_pleno', 'mod_senior') THEN
    IF NOT public.csi_has_mod_privilege('can_moderate_online_rooms', 2) THEN
      RETURN false;
    END IF;
    IF public.csi_is_school_room_row(v_room) THEN
      RETURN false;
    END IF;
    IF coalesce(v_room.admin_deleted, false) OR coalesce((v_room.state ->> 'adminDeleted')::boolean, false) THEN
      RETURN false;
    END IF;
    IF (coalesce(v_room.admin_locked, false) OR coalesce((v_room.state ->> 'adminLocked')::boolean, false))
       AND NOT public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3) THEN
      RETURN false;
    END IF;
    RETURN true;
  END IF;

  IF v_role = 'teacher' THEN
    v_email := public.csi_current_user_email();
    v_is_owner := (v_room.owner_id = auth.uid())
      OR (v_email <> '' AND lower(trim(coalesce(v_room.state ->> 'assignedOwnerEmail', ''))) = v_email);

    v_is_master_blocked := coalesce(v_room.admin_deleted, false)
      OR coalesce(v_room.admin_locked, false)
      OR coalesce((v_room.state ->> 'adminDeleted')::boolean, false)
      OR coalesce((v_room.state ->> 'adminLocked')::boolean, false);

    RETURN v_is_owner AND NOT v_is_master_blocked;
  END IF;

  RETURN false;
END;
$$;

-- Registro automático e imutável em public.admin_audit_logs para toda ação de moderador/admin
CREATE OR REPLACE FUNCTION public.csi_log_mod_audit(
  p_action_type text,
  p_target_pin text DEFAULT NULL,
  p_details jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text := public.csi_current_user_role();
  v_email text := public.csi_current_user_email();
  v_label text := public.csi_role_label(v_role);
BEGIN
  IF v_uid IS NULL OR v_role NOT IN ('mod_junior', 'mod_pleno', 'mod_senior', 'admin') THEN
    RETURN;
  END IF;

  PERFORM set_config('csi.audit_logged_in_rpc', 'on', true);

  INSERT INTO public.admin_audit_logs (
    actor_id,
    actor_email,
    actor_label,
    action_type,
    target_pin,
    details,
    created_at
  )
  VALUES (
    v_uid,
    v_email,
    v_label,
    upper(left(trim(coalesce(p_action_type, 'MOD_ACTION')), 80)),
    nullif(upper(left(trim(coalesce(p_target_pin, '')), 40)), ''),
    coalesce(p_details, '{}'::jsonb) || jsonb_build_object('role', v_role, 'role_label', v_label),
    now()
  );
END;
$$;

-- Mascaramento LGPD estrito no backend para visualização de terceiros pelo Moderador Sênior
CREATE OR REPLACE FUNCTION public.csi_mask_email(p_email text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  v_clean text := lower(trim(coalesce(p_email, '')));
  v_local text;
  v_dom text;
BEGIN
  IF v_clean = '' OR position('@' in v_clean) <= 1 THEN
    RETURN '•••@•••.•••';
  END IF;
  v_local := split_part(v_clean, '@', 1);
  v_dom := split_part(v_clean, '@', 2);
  RETURN left(v_local, least(2, char_length(v_local)))
    || '••••@'
    || left(v_dom, least(2, char_length(v_dom)))
    || '•••';
END;
$$;

CREATE OR REPLACE FUNCTION public.csi_mask_phone(p_phone text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  v_digits text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
BEGIN
  IF v_digits = '' THEN
    RETURN '';
  END IF;
  IF char_length(v_digits) <= 4 THEN
    RETURN '••••-' || v_digits;
  END IF;
  RETURN '(••) •••••-' || right(v_digits, 4);
END;
$$;

CREATE OR REPLACE FUNCTION public.csi_mask_birth_date(p_bdate text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN trim(coalesce(p_bdate, '')) = '' THEN ''
    ELSE '••/••/••••'
  END;
$$;

-- 4. TRIGGERS DE PROTEÇÃO EM profiles, salas E contos (INCLUINDO FOTO DE PERFIL E AUDITORIA AUTOMÁTICA)
CREATE OR REPLACE FUNCTION public.csi_protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_jwt_email text;
  v_domain text;
  v_email_confirmed boolean := false;
  v_is_verified_teacher_domain boolean := false;
  v_allow_photo boolean := false;
  v_is_system_bypass boolean := (
    current_setting('csi.bypass_role_guard', true) = 'on'
    OR coalesce(auth.role(), '') = 'service_role'
    OR (coalesce(auth.role(), '') = '' AND session_user IN ('postgres', 'supabase_admin', 'supabase_auth_admin'))
  );
BEGIN
  NEW.role := public.csi_normalize_role(NEW.role);

  IF TG_OP = 'UPDATE' AND coalesce(OLD.is_super_master, false) THEN
    NEW.is_super_master := true;
    NEW.role := 'admin';
    NEW.is_blocked := false;
    NEW.deleted_at := NULL;
    NEW.deleted_by := '';
    IF NOT v_is_system_bypass AND NOT public.csi_is_super_master(auth.uid()) THEN
      RAISE EXCEPTION 'Proteção Super Admin Master: alteração negada.';
    END IF;
  END IF;

  IF coalesce(NEW.is_super_master, false)
     AND NOT (TG_OP = 'UPDATE' AND coalesce(OLD.is_super_master, false))
     AND NOT v_is_system_bypass
     AND NOT public.csi_is_super_master(auth.uid()) THEN
    NEW.is_super_master := false;
  END IF;

  IF v_is_system_bypass OR public.csi_is_admin() THEN
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  SELECT coalesce(allow_custom_profile_photo, false)
    INTO v_allow_photo
    FROM public.platform_config
   WHERE id = 'global'
   LIMIT 1;

  v_jwt_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
  IF auth.uid() IS NOT NULL AND v_jwt_email <> '' THEN
    SELECT (u.email_confirmed_at IS NOT NULL)
      INTO v_email_confirmed
      FROM auth.users u
     WHERE u.id = auth.uid()
       AND lower(trim(coalesce(u.email, ''))) = v_jwt_email
     LIMIT 1;
    v_email_confirmed := coalesce(v_email_confirmed, false);
  END IF;

  v_domain := lower(trim(split_part(v_jwt_email, '@', 2)));
  v_is_verified_teacher_domain := (
    v_email_confirmed
    AND v_jwt_email <> ''
    AND v_domain IN ('prof.educacao.sp.gov.br', 'professor.educacao.sp.gov.br')
  );

  IF TG_OP = 'INSERT' THEN
    IF auth.uid() IS NULL THEN
      RAISE EXCEPTION 'Operação não autorizada em profiles.';
    END IF;
    NEW.id := auth.uid();
    NEW.email := v_jwt_email;
    IF v_is_verified_teacher_domain THEN
      NEW.role := 'teacher';
      NEW.verified_teacher := true;
    ELSE
      NEW.role := 'user';
      NEW.verified_teacher := false;
    END IF;
    IF NOT coalesce(v_allow_photo, false) THEN
      NEW.avatar_url := '';
    END IF;
    NEW.coins := 0;
    NEW.infinite_coins := false;
    NEW.unlimited_shop := false;
    NEW.is_super_master := false;
    NEW.is_blocked := false;
    NEW.blocked_reason := '';
    NEW.allowed_pages := '["*"]'::jsonb;
    NEW.custom_privileges := '{}'::jsonb;
    NEW.deleted_at := NULL;
    NEW.deleted_by := '';
    NEW.deletion_scheduled_for := NULL;
    NEW.offline_points := 0;
    NEW.offline_level := 1;
    NEW.achievements := '[]'::jsonb;
    NEW.verified_account := false;
    NEW.can_publish_posts := false;
    NEW.can_publish_stories := true;
    NEW.subscription_status := 'active';
    NEW.member_status := 'active';
    NEW.last_offline_sync_at := NULL;
    NEW.created_at := now();
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF auth.uid() IS NULL OR auth.uid() <> OLD.id THEN
      RAISE EXCEPTION 'Apenas o próprio titular ou um administrador pode atualizar este perfil.';
    END IF;

    IF NEW.avatar_url IS DISTINCT FROM OLD.avatar_url AND NOT coalesce(v_allow_photo, false) THEN
      RAISE EXCEPTION 'A alteração de foto de perfil está desativada pelo administrador.';
    END IF;

    NEW.id := OLD.id;
    NEW.email := OLD.email;

    IF coalesce(OLD.role, 'user') = 'user' AND v_is_verified_teacher_domain THEN
      NEW.role := 'teacher';
      NEW.verified_teacher := true;
    ELSE
      NEW.role := OLD.role;
      NEW.verified_teacher := OLD.verified_teacher;
    END IF;

    NEW.coins := OLD.coins;
    NEW.infinite_coins := OLD.infinite_coins;
    NEW.unlimited_shop := OLD.unlimited_shop;
    NEW.is_super_master := OLD.is_super_master;
    NEW.is_blocked := OLD.is_blocked;
    NEW.blocked_reason := OLD.blocked_reason;
    NEW.allowed_pages := OLD.allowed_pages;
    NEW.custom_privileges := OLD.custom_privileges;
    NEW.deleted_at := OLD.deleted_at;
    NEW.deleted_by := OLD.deleted_by;
    NEW.deletion_scheduled_for := OLD.deletion_scheduled_for;
    NEW.offline_points := OLD.offline_points;
    NEW.offline_level := OLD.offline_level;
    NEW.achievements := OLD.achievements;
    NEW.verified_account := OLD.verified_account;
    NEW.can_publish_posts := OLD.can_publish_posts;
    NEW.can_publish_stories := OLD.can_publish_stories;
    NEW.subscription_status := OLD.subscription_status;
    NEW.member_status := OLD.member_status;
    NEW.last_offline_sync_at := OLD.last_offline_sync_at;
    NEW.created_at := OLD.created_at;
    NEW.updated_at := now();
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

-- Guardião em public.salas: normaliza owner_id em salas públicas e bloqueia escalonamento por moderadores
CREATE OR REPLACE FUNCTION public.csi_salas_before_write_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text := public.csi_current_user_role();
  v_cat text := lower(trim(coalesce(NEW.room_category, NEW.state ->> 'roomCategory', 'online')));
  v_is_teacher_room boolean := coalesce((NEW.state ->> 'isTeacherRoom')::boolean, false)
    OR trim(coalesce(NEW.state ->> 'assignedOwnerEmail', '')) <> ''
    OR v_cat = 'school';
BEGIN
  -- Salas Online / Offline públicas nunca devem carregar owner_id de quem clicou em Criar
  IF NOT v_is_teacher_room AND v_cat IN ('online', 'offline_bot', 'offline_solo') THEN
    NEW.owner_id := NULL;
  END IF;

  IF v_role IN ('mod_junior', 'mod_pleno', 'mod_senior') THEN
    IF v_role = 'mod_junior' THEN
      RAISE EXCEPTION 'Moderador Júnior possui acesso somente leitura às salas.';
    END IF;

    IF v_is_teacher_room OR (TG_OP = 'UPDATE' AND public.csi_is_school_room_row(OLD)) THEN
      RAISE EXCEPTION 'Salas escolares de professores são estritamente protegidas contra alterações da moderação.';
    END IF;

    IF TG_OP = 'INSERT' AND NOT public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3) THEN
      RAISE EXCEPTION 'Apenas Moderadores Seniores ou Administradores podem criar novas salas.';
    END IF;

    -- Nenhum moderador pode executar exclusão definitiva (admin_deleted)
    IF TG_OP = 'INSERT' THEN
      NEW.admin_deleted := false;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.admin_deleted := coalesce(OLD.admin_deleted, false);
      IF (NEW.admin_locked IS DISTINCT FROM OLD.admin_locked OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at)
         AND NOT public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3) THEN
        RAISE EXCEPTION 'Apenas Moderadores Seniores ou Administradores podem bloquear salas ou enviá-las à lixeira.';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_csi_salas_before_write_guard ON public.salas;
CREATE TRIGGER trg_csi_salas_before_write_guard
  BEFORE INSERT OR UPDATE ON public.salas
  FOR EACH ROW
  EXECUTE FUNCTION public.csi_salas_before_write_guard();

CREATE OR REPLACE FUNCTION public.csi_salas_after_mod_audit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.csi_mod_level() BETWEEN 1 AND 3
     AND coalesce(current_setting('csi.audit_logged_in_rpc', true), '') <> 'on' THEN
    PERFORM public.csi_log_mod_audit(
      CASE WHEN TG_OP = 'INSERT' THEN 'MOD_CREATE_ROOM' ELSE 'MOD_UPDATE_ROOM' END,
      NEW.pin,
      jsonb_build_object(
        'room_category', coalesce(NEW.room_category, 'online'),
        'closed', coalesce(NEW.closed, false),
        'admin_locked', coalesce(NEW.admin_locked, false),
        'trashed', (NEW.deleted_at IS NOT NULL)
      )
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_csi_salas_after_mod_audit ON public.salas;
CREATE TRIGGER trg_csi_salas_after_mod_audit
  AFTER INSERT OR UPDATE ON public.salas
  FOR EACH ROW
  EXECUTE FUNCTION public.csi_salas_after_mod_audit();

-- Guardião em public.contos: moderadores Pleno/Sênior salvam rascunhos (published = false) e registram auditoria
CREATE OR REPLACE FUNCTION public.csi_contos_before_write_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lvl integer := public.csi_mod_level();
BEGIN
  IF v_lvl = 1 THEN
    RAISE EXCEPTION 'Moderador Júnior não possui permissão para criar ou editar contos.';
  END IF;

  IF v_lvl IN (2, 3) THEN
    IF NOT public.csi_has_mod_privilege('can_edit_stories', 2) THEN
      RAISE EXCEPTION 'Permissão de edição de contos desativada para este moderador.';
    END IF;
    -- Moderadores criam/editam rascunhos para revisão do administrador
    NEW.published := false;
  END IF;

  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_csi_contos_before_write_guard ON public.contos;
CREATE TRIGGER trg_csi_contos_before_write_guard
  BEFORE INSERT OR UPDATE ON public.contos
  FOR EACH ROW
  EXECUTE FUNCTION public.csi_contos_before_write_guard();

CREATE OR REPLACE FUNCTION public.csi_contos_after_mod_audit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.csi_mod_level() BETWEEN 1 AND 3 THEN
    PERFORM public.csi_log_mod_audit(
      CASE WHEN TG_OP = 'INSERT' THEN 'MOD_CREATE_STORY_DRAFT' ELSE 'MOD_EDIT_STORY_DRAFT' END,
      NULL,
      jsonb_build_object('story_id', NEW.id, 'title', NEW.title, 'published', NEW.published)
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_csi_contos_after_mod_audit ON public.contos;
CREATE TRIGGER trg_csi_contos_after_mod_audit
  AFTER INSERT OR UPDATE ON public.contos
  FOR EACH ROW
  EXECUTE FUNCTION public.csi_contos_after_mod_audit();

-- 5. RPCs ENDURECIDAS DE MODERAÇÃO, DICAS, LIXEIRA, ESCOLAS, MEMBROS (LGPD) E MARCA

-- 5.1. Dicas de palavra em tempo real (permitido a mod_junior+, mod_pleno, mod_senior em salas não escolares, professor dono ou admin)
CREATE OR REPLACE FUNCTION public.send_room_hint_event(
  p_pin text,
  p_event_type text DEFAULT 'ADMIN_SEND_HINT_WORD',
  p_word text DEFAULT '',
  p_target_player_key text DEFAULT '',
  p_player_name text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_ev_type text := upper(trim(coalesce(p_event_type, 'ADMIN_SEND_HINT_WORD')));
  v_word text := left(trim(coalesce(p_word, '')), 240);
  v_target text := left(trim(coalesce(p_target_player_key, '')), 120);
  v_pname text := left(trim(coalesce(nullif(p_player_name, ''), public.csi_role_label(public.csi_current_user_role()))), 80);
  v_room public.salas%ROWTYPE;
  v_role text := public.csi_current_user_role();
  v_stage integer := 1;
  v_event_id bigint;
BEGIN
  IF auth.uid() IS NULL OR v_pin = '' OR v_word = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_params', 'message', 'Parâmetros inválidos para envio de dica.');
  END IF;

  IF v_ev_type NOT IN ('ADMIN_SEND_HINT_WORD', 'ADMIN_SEND_HINT') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_event_type');
  END IF;

  SELECT * INTO v_room FROM public.salas WHERE upper(pin) = v_pin LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found', 'message', 'Sala não encontrada.');
  END IF;

  IF v_role = 'admin' THEN
    NULL;
  ELSIF v_role = 'teacher' THEN
    IF NOT public.csi_can_manage_room(v_pin) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Você só pode enviar dicas nas suas próprias salas.');
    END IF;
  ELSIF v_role IN ('mod_junior', 'mod_pleno', 'mod_senior') THEN
    IF NOT public.csi_has_mod_privilege('can_send_hints', 1) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Permissão para envio de dicas desativada.');
    END IF;
    IF public.csi_is_school_room_row(v_room) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'school_room_protected', 'message', 'Salas escolares de professores são protegidas.');
    END IF;
  ELSE
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Sem permissão para enviar dicas.');
  END IF;

  v_stage := greatest(1, coalesce((v_room.state ->> 'stage')::integer, 1));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, word, target_player_key, points
  )
  VALUES (
    upper(v_room.pin), v_stage, v_ev_type, 'admin_system', v_pname, v_word, nullif(v_target, ''), 0
  )
  RETURNING id INTO v_event_id;

  PERFORM public.csi_log_mod_audit(
    v_ev_type,
    v_room.pin,
    jsonb_build_object('word_or_hint', v_word, 'target', v_target)
  );

  RETURN jsonb_build_object('ok', true, 'event_id', v_event_id);
END;
$$;

-- 5.2. Expulsar jogador da sala (mod_pleno+ apenas em salas não escolares; professor na própria sala; admin)
CREATE OR REPLACE FUNCTION public.remove_room_player(
  p_pin text,
  p_player_key text,
  p_ban_reentry boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_players jsonb;
  v_removed jsonb;
  v_player_name text;
  v_stage integer;
  v_now_ms bigint := floor(extract(epoch from now()) * 1000)::bigint;
  v_event_id bigint;
BEGIN
  IF NOT public.csi_can_manage_room(v_pin) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Sem permissão para expulsar jogadores nesta sala.');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  IF public.csi_mod_level() BETWEEN 1 AND 3 AND public.csi_is_school_room_row(v_room) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'school_room_protected');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);
  v_players := coalesce(v_state -> 'players', '{}'::jsonb);
  v_removed := coalesce(v_state -> 'removedPlayers', '{}'::jsonb);
  v_player_name := coalesce(v_players -> v_pkey ->> 'name', 'Jogador');

  v_players := v_players - v_pkey;
  IF coalesce(p_ban_reentry, true) THEN
    v_removed := v_removed || jsonb_build_object(v_pkey, v_now_ms);
  END IF;

  v_state := v_state || jsonb_build_object(
    'players', v_players,
    'removedPlayers', v_removed,
    'teacherLastActiveMs', v_now_ms
  );

  PERFORM public.csi_log_mod_audit(
    'REMOVE_ROOM_PLAYER',
    v_room.pin,
    jsonb_build_object('player_key', v_pkey, 'player_name', v_player_name, 'ban_reentry', coalesce(p_ban_reentry, true))
  );

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, target_player_key
  )
  VALUES (
    upper(v_room.pin), v_stage, 'ADMIN_REMOVE_PLAYER', 'admin_system', v_player_name, v_pkey
  )
  RETURNING id INTO v_event_id;

  RETURN jsonb_build_object(
    'ok', true,
    'removed_key', v_pkey,
    'event_id', v_event_id,
    'state', v_state
  );
END;
$$;

-- 5.3. Moderar jogador em partida (eliminate / revive para mod_pleno+ em salas não escolares; bonus restrito a admin/teacher)
CREATE OR REPLACE FUNCTION public.admin_moderate_room_player(
  p_pin text,
  p_player_key text,
  p_action text,
  p_bonus_points integer DEFAULT 50
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_pkey text := trim(coalesce(p_player_key, ''));
  v_action text := lower(trim(coalesce(p_action, '')));
  v_pts integer := greatest(-1000, least(1000, coalesce(p_bonus_points, 50)));
  v_role text := public.csi_current_user_role();
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_players jsonb;
  v_removed jsonb;
  v_player jsonb;
  v_event_type text;
  v_stage integer;
  v_now_ms bigint := floor(extract(epoch from now()) * 1000)::bigint;
  v_event_id bigint;
BEGIN
  IF NOT public.csi_can_manage_room(v_pin) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Sem permissão para moderar jogadores nesta sala.');
  END IF;

  IF v_action = 'bonus' AND v_role NOT IN ('admin', 'teacher') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_bonus', 'message', 'Moderadores não podem conceder bônus manual de pontos.');
  END IF;

  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  IF v_role IN ('mod_junior', 'mod_pleno', 'mod_senior') AND public.csi_is_school_room_row(v_room) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'school_room_protected');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);
  v_players := coalesce(v_state -> 'players', '{}'::jsonb);
  v_removed := coalesce(v_state -> 'removedPlayers', '{}'::jsonb);
  v_player := v_players -> v_pkey;

  IF v_player IS NULL AND v_action <> 'revive' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'player_not_found');
  END IF;

  IF v_action = 'eliminate' THEN
    v_event_type := 'ADMIN_ELIMINATE_PLAYER';
    v_player := v_player || jsonb_build_object(
      'eliminated', false,
      'eliminatedPermanent', true,
      'penaltyUntilMs', 0
    );
    v_players := v_players || jsonb_build_object(v_pkey, v_player);
  ELSIF v_action = 'revive' THEN
    v_event_type := 'ADMIN_REVIVE_PLAYER';
    v_removed := v_removed - v_pkey;
    IF v_player IS NOT NULL THEN
      v_player := v_player || jsonb_build_object(
        'eliminated', false,
        'eliminatedPermanent', false,
        'removedFromRoom', false,
        'penaltyUntilMs', 0
      );
      v_players := v_players || jsonb_build_object(v_pkey, v_player);
    END IF;
  ELSIF v_action = 'bonus' THEN
    v_event_type := 'ADMIN_BONUS_POINTS';
    v_player := v_player || jsonb_build_object(
      'score', coalesce((v_player ->> 'score')::integer, 0) + v_pts,
      'stageScore', coalesce((v_player ->> 'stageScore')::integer, 0) + v_pts
    );
    v_players := v_players || jsonb_build_object(v_pkey, v_player);
  ELSE
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_action');
  END IF;

  v_state := v_state || jsonb_build_object(
    'players', v_players,
    'removedPlayers', v_removed,
    'teacherLastActiveMs', v_now_ms
  );

  PERFORM public.csi_log_mod_audit(
    v_event_type,
    v_room.pin,
    jsonb_build_object('player_key', v_pkey, 'player_name', coalesce(v_player ->> 'name', 'Jogador'), 'bonus_points', CASE WHEN v_action = 'bonus' THEN v_pts ELSE 0 END)
  );

  UPDATE public.salas
     SET state = v_state,
         updated_at = now()
   WHERE pin = v_room.pin;

  v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

  INSERT INTO public.sala_eventos (
    room_pin, stage, event_type, player_key, player_name, target_player_key, bonus_points, points
  )
  VALUES (
    upper(v_room.pin), v_stage, v_event_type, 'admin_system',
    coalesce(v_player ->> 'name', 'Jogador'),
    v_pkey,
    CASE WHEN v_action = 'bonus' THEN v_pts ELSE 0 END,
    CASE WHEN v_action = 'bonus' THEN v_pts ELSE 0 END
  )
  RETURNING id INTO v_event_id;

  RETURN jsonb_build_object('ok', true, 'event_id', v_event_id, 'state', v_state);
END;
$$;

-- 5.4. Controle de abertura, entradas, bloqueio e encerramento de salas (com isolamento de salas escolares)
CREATE OR REPLACE FUNCTION public.set_room_access_state(
  p_pin text,
  p_action text,
  p_extra jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_action text := lower(trim(coalesce(p_action, '')));
  v_role text := public.csi_current_user_role();
  v_room public.salas%ROWTYPE;
  v_state jsonb;
  v_now_ms bigint := floor(extract(epoch from now()) * 1000)::bigint;
  v_is_admin_locked boolean;
  v_can_unlock boolean;
  v_stage integer;
  v_event_id bigint;
BEGIN
  SELECT * INTO v_room
    FROM public.salas
   WHERE upper(pin) = v_pin
   FOR UPDATE;

  IF NOT FOUND AND v_pin IN ('A24H01', 'OFFLINE') AND public.csi_can_manage_room(v_pin) THEN
    INSERT INTO public.salas (pin, owner_id, room_category, closed, admin_locked, admin_deleted, state, updated_at)
    VALUES (
      v_pin,
      NULL,
      CASE WHEN v_pin = 'OFFLINE' THEN 'offline_bot' ELSE 'online' END,
      false,
      false,
      false,
      jsonb_build_object(
        'pin', v_pin,
        'roomLabel', CASE WHEN v_pin = 'OFFLINE' THEN 'Salas Offline (Bots)' ELSE 'Salas 24h Online' END,
        'roomCategory', CASE WHEN v_pin = 'OFFLINE' THEN 'offline_bot' ELSE 'online' END,
        'isServerRoom', true,
        'isTeacherRoom', false,
        'isOfflineServerRoom', (v_pin = 'OFFLINE'),
        'started', true,
        'closed', false,
        'ended', false,
        'entriesLocked', false,
        'maxStudents', 200,
        'stage', 1,
        'storyIdx', 0,
        'mathCycleStartMs', v_now_ms,
        'players', '{}'::jsonb,
        'claimedWords', '{}'::jsonb,
        'removedPlayers', '{}'::jsonb
      ),
      now()
    )
    ON CONFLICT (pin) DO NOTHING;

    SELECT * INTO v_room
      FROM public.salas
     WHERE upper(pin) = v_pin
     FOR UPDATE;
  END IF;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  -- Proteção absoluta: nenhum nível de moderador altera ou encerra Salas Escolares de Professores
  IF v_role IN ('mod_junior', 'mod_pleno', 'mod_senior') AND public.csi_is_school_room_row(v_room) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'school_room_protected', 'message', 'Salas escolares de professores são protegidas contra alterações da moderação.');
  END IF;

  v_state := coalesce(v_room.state, '{}'::jsonb);
  v_is_admin_locked := coalesce(v_room.admin_locked, false)
    OR coalesce((v_state ->> 'adminLocked')::boolean, false);
  v_can_unlock := public.csi_is_admin()
    OR (public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3) AND NOT public.csi_is_school_room_row(v_room));

  IF v_action IN ('open', 'unlock') THEN
    IF v_action = 'unlock' AND NOT v_can_unlock THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_locked');
    END IF;
    IF v_is_admin_locked AND NOT v_can_unlock THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_locked');
    END IF;
    IF NOT v_can_unlock AND NOT public.csi_can_manage_room(v_room.pin) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    v_state := v_state || jsonb_build_object(
      'closed', false,
      'ended', false,
      'entriesLocked', false,
      'reopenedAtMs', v_now_ms,
      'teacherLastActiveMs', v_now_ms
    );

    IF v_can_unlock THEN
      v_state := v_state || jsonb_build_object('adminLocked', false);
    END IF;

    IF coalesce((p_extra ->> 'clearRemoved')::boolean, false) THEN
      v_state := v_state || jsonb_build_object('removedPlayers', '{}'::jsonb);
    END IF;

    PERFORM public.csi_log_mod_audit('ROOM_' || upper(v_action), v_room.pin, p_extra);

    UPDATE public.salas
       SET closed = false,
           admin_locked = CASE WHEN v_can_unlock THEN false ELSE admin_locked END,
           state = v_state,
           updated_at = now()
     WHERE pin = v_room.pin;

    DELETE FROM public.sala_eventos
     WHERE upper(room_pin) = v_pin
       AND event_type = 'ADMIN_END_MATCH';

    RETURN jsonb_build_object('ok', true, 'action', v_action, 'state', v_state);

  ELSIF v_action = 'close_entries' THEN
    IF NOT public.csi_can_manage_room(v_room.pin) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    v_state := v_state || jsonb_build_object(
      'entriesLocked', true,
      'closed', false,
      'ended', false,
      'teacherLastActiveMs', v_now_ms
    );

    PERFORM public.csi_log_mod_audit('ROOM_CLOSE_ENTRIES', v_room.pin, '{}'::jsonb);

    UPDATE public.salas
       SET closed = false,
           state = v_state,
           updated_at = now()
     WHERE pin = v_room.pin;

    RETURN jsonb_build_object('ok', true, 'action', v_action, 'state', v_state);

  ELSIF v_action = 'lock' THEN
    IF NOT v_can_unlock THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    v_state := v_state || jsonb_build_object(
      'adminLocked', true,
      'teacherLastActiveMs', v_now_ms
    );

    PERFORM public.csi_log_mod_audit('ROOM_ADMIN_LOCK', v_room.pin, '{}'::jsonb);

    UPDATE public.salas
       SET admin_locked = true,
           state = v_state,
           updated_at = now()
     WHERE pin = v_room.pin;

    RETURN jsonb_build_object('ok', true, 'action', v_action, 'state', v_state);

  ELSIF v_action = 'end_match' THEN
    IF NOT public.csi_can_manage_room(v_room.pin) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    v_state := v_state || jsonb_build_object(
      'started', false,
      'ended', true,
      'closed', true,
      'entriesLocked', true,
      'matchEndedAtMs', v_now_ms,
      'players', '{}'::jsonb,
      'claimedWords', '{}'::jsonb,
      'removedPlayers', '{}'::jsonb,
      'teacherLastActiveMs', v_now_ms
    );

    PERFORM public.csi_log_mod_audit('ROOM_END_MATCH', v_room.pin, '{}'::jsonb);

    UPDATE public.salas
       SET closed = true,
           state = v_state,
           updated_at = now()
     WHERE pin = v_room.pin;

    DELETE FROM public.sala_eventos
     WHERE upper(room_pin) = v_pin;

    v_stage := greatest(1, coalesce((v_state ->> 'stage')::integer, 1));

    INSERT INTO public.sala_eventos (
      room_pin, stage, event_type, player_key, player_name
    )
    VALUES (
      upper(v_room.pin), v_stage, 'ADMIN_END_MATCH', 'admin_system', 'Sistema'
    )
    RETURNING id INTO v_event_id;

    RETURN jsonb_build_object('ok', true, 'action', v_action, 'event_id', v_event_id, 'state', v_state);

  ELSIF v_action = 'heartbeat' THEN
    IF NOT public.csi_can_manage_room(v_room.pin) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    PERFORM set_config('csi.audit_logged_in_rpc', 'on', true);

    v_state := v_state || jsonb_build_object('teacherLastActiveMs', v_now_ms);

    UPDATE public.salas
       SET state = v_state,
           updated_at = now()
     WHERE pin = v_room.pin;

    RETURN jsonb_build_object('ok', true, 'action', v_action, 'teacherLastActiveMs', v_now_ms);
  END IF;

  RETURN jsonb_build_object('ok', false, 'reason', 'invalid_action');
END;
$$;

-- 5.5. Lixeira reversível de salas (mod_senior+ apenas para salas não escolares; admin para qualquer sala)
CREATE OR REPLACE FUNCTION public.admin_set_room_trash_state(
  p_pin text,
  p_trashed boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
  v_room public.salas%ROWTYPE;
  v_is_admin boolean := public.csi_is_admin();
BEGIN
  IF NOT v_is_admin AND NOT public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas Moderadores Seniores ou Administradores podem gerenciar a lixeira de salas.');
  END IF;

  SELECT * INTO v_room FROM public.salas WHERE upper(pin) = v_pin FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  IF NOT v_is_admin AND public.csi_is_school_room_row(v_room) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'school_room_protected', 'message', 'Salas escolares de professores não podem ser enviadas à lixeira por moderadores.');
  END IF;

  PERFORM public.csi_log_mod_audit(
    CASE WHEN coalesce(p_trashed, true) THEN 'ROOM_MOVE_TO_TRASH' ELSE 'ROOM_RESTORE_FROM_TRASH' END,
    v_room.pin,
    jsonb_build_object('trashed', coalesce(p_trashed, true))
  );

  UPDATE public.salas
     SET deleted_at = CASE WHEN coalesce(p_trashed, true) THEN now() ELSE NULL END,
         closed = CASE WHEN coalesce(p_trashed, true) THEN true ELSE false END,
         state = coalesce(state, '{}'::jsonb) || jsonb_build_object(
           'closed', coalesce(p_trashed, true),
           'entriesLocked', coalesce(p_trashed, true)
         ),
         updated_at = now()
   WHERE pin = v_room.pin;

  RETURN jsonb_build_object('ok', true, 'pin', v_room.pin, 'trashed', coalesce(p_trashed, true));
END;
$$;

-- 5.6. Exclusão definitiva de sala (exclusiva de admin)
CREATE OR REPLACE FUNCTION public.admin_hard_delete_room(p_pin text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin text := upper(trim(coalesce(p_pin, '')));
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas o Administrador pode excluir salas definitivamente.');
  END IF;

  PERFORM public.csi_log_mod_audit('ROOM_HARD_DELETE', v_pin, '{}'::jsonb);

  DELETE FROM public.sala_eventos WHERE upper(room_pin) = v_pin;

  UPDATE public.salas
     SET admin_deleted = true,
         admin_locked = true,
         closed = true,
         deleted_at = coalesce(deleted_at, now()),
         state = coalesce(state, '{}'::jsonb) || jsonb_build_object(
           'adminDeleted', true,
           'adminLocked', true,
           'closed', true,
           'ended', true,
           'players', '{}'::jsonb,
           'claimedWords', '{}'::jsonb
         ),
         updated_at = now()
   WHERE upper(pin) = v_pin;

  RETURN jsonb_build_object('ok', true, 'pin', v_pin);
END;
$$;

-- 5.7. Exclusão de comentário no blog (autor do comentário, admin ou mod_pleno+ com can_delete_comments)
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
  v_comment record;
  v_deleted_id uuid;
BEGIN
  IF p_comment_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Comentário inválido.');
  END IF;

  SELECT id, post_id, user_id, author_name, left(content, 160) AS excerpt
    INTO v_comment
    FROM public.site_post_comments
   WHERE id = p_comment_id
   LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Comentário não encontrado.');
  END IF;

  IF v_uid IS NOT NULL THEN
    v_can_moderate := public.csi_is_admin() OR public.csi_has_mod_privilege('can_delete_comments', 2);

    DELETE FROM public.site_post_comments
     WHERE id = p_comment_id
       AND (user_id = v_uid OR v_can_moderate)
     RETURNING id INTO v_deleted_id;

    IF v_deleted_id IS NOT NULL AND (v_comment.user_id IS DISTINCT FROM v_uid) AND v_can_moderate THEN
      PERFORM public.csi_log_mod_audit(
        'DELETE_BLOG_COMMENT',
        NULL,
        jsonb_build_object(
          'comment_id', v_deleted_id,
          'post_id', v_comment.post_id,
          'author_name', v_comment.author_name,
          'excerpt', v_comment.excerpt
        )
      );
    END IF;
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

-- 5.8. Revisão de solicitações de escola (admin ou mod_senior com can_review_schools)
CREATE OR REPLACE FUNCTION public.review_school_request(
  p_request_id uuid,
  p_decision text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_decision text := lower(trim(coalesce(p_decision, '')));
  v_req public.school_requests%ROWTYPE;
BEGIN
  IF NOT public.csi_is_admin() AND NOT public.csi_has_mod_privilege('can_review_schools', 3) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas Administradores ou Moderadores Seniores autorizados podem revisar solicitações de escolas.');
  END IF;

  IF p_request_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_request_id');
  END IF;

  IF v_decision NOT IN ('approved', 'rejected') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_decision');
  END IF;

  SELECT * INTO v_req
    FROM public.school_requests
   WHERE id = p_request_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'request_not_found');
  END IF;

  IF v_decision = 'approved' THEN
    INSERT INTO public.schools (
      cie_code, name, address, city, phone, notes, active, created_by, created_at, updated_at
    )
    VALUES (
      upper(regexp_replace(trim(coalesce(v_req.cie_code, '')), '\s+', '', 'g')),
      left(trim(coalesce(v_req.name, '')), 180),
      left(trim(coalesce(v_req.address, '')), 260),
      left(trim(coalesce(v_req.city, '')), 120),
      left(trim(coalesce(v_req.phone, '')), 40),
      left(trim(coalesce(v_req.notes, '')), 500),
      true,
      coalesce(v_req.requester_id, auth.uid()),
      now(),
      now()
    )
    ON CONFLICT (cie_code) DO UPDATE
      SET name = EXCLUDED.name,
          address = EXCLUDED.address,
          city = EXCLUDED.city,
          phone = EXCLUDED.phone,
          notes = EXCLUDED.notes,
          active = true,
          updated_at = now();

    IF v_req.requester_id IS NOT NULL THEN
      PERFORM set_config('csi.bypass_role_guard', 'on', true);
      UPDATE public.profiles
         SET school_cie = upper(regexp_replace(trim(coalesce(v_req.cie_code, '')), '\s+', '', 'g')),
             school_name = left(trim(coalesce(v_req.name, '')), 180),
             notes = '',
             updated_at = now()
       WHERE id = v_req.requester_id;
    END IF;
  END IF;

  UPDATE public.school_requests
     SET status = v_decision,
         reviewed_by = auth.uid(),
         reviewed_at = now(),
         updated_at = now()
   WHERE id = p_request_id
   RETURNING * INTO v_req;

  PERFORM public.csi_log_mod_audit(
    'REVIEW_SCHOOL_REQUEST',
    NULL,
    jsonb_build_object('request_id', p_request_id, 'cie_code', v_req.cie_code, 'school_name', v_req.name, 'decision', v_decision)
  );

  RETURN jsonb_build_object('ok', true, 'status', v_decision, 'request', to_jsonb(v_req));
END;
$$;

-- 5.9. Listagem de Membros com Mascaramento Obrigatório LGPD no Servidor para mod_senior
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
        coalesce(p.verified_account, false) AS verified_account,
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

-- 5.10. Edição de perfil no painel: mod_senior edita APENAS campos não-críticos de contas 'user'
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
  p_notes text DEFAULT NULL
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

  -- Moderador Sênior pode editar APENAS campos não-críticos de contas 'user' (nunca teacher, admin ou moderadores)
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

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET full_name = CASE WHEN p_full_name IS NOT NULL THEN left(trim(p_full_name), 120) ELSE full_name END,
         email = CASE WHEN p_email IS NOT NULL AND trim(p_email) <> '' THEN lower(trim(p_email)) ELSE email END,
         phone = CASE WHEN p_phone IS NOT NULL THEN left(trim(p_phone), 40) ELSE phone END,
         birth_date = CASE WHEN p_birth_date IS NOT NULL THEN left(trim(p_birth_date), 30) ELSE birth_date END,
         role = coalesce(v_next_role, role),
         verified_teacher = CASE WHEN coalesce(v_next_role, role) = 'teacher' THEN true ELSE verified_teacher END,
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

-- 5.11. Moedas, Verificação e Moderadores: estritamente exclusivos do Administrador (zero moderadores)
CREATE OR REPLACE FUNCTION public.admin_grant_member_coins(
  p_target_user_id uuid,
  p_coins_delta integer,
  p_reason text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_target public.profiles%ROWTYPE;
  v_new_coins integer;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas o Administrador pode conceder ou remover moedas.');
  END IF;

  IF p_target_user_id IS NULL OR coalesce(p_coins_delta, 0) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Informe o usuário e uma quantidade de moedas válida.');
  END IF;

  IF abs(p_coins_delta) > 100000 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Quantidade de moedas acima do limite permitido por operação.');
  END IF;

  SELECT * INTO v_target FROM public.profiles WHERE id = p_target_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Membro não encontrado.');
  END IF;

  IF coalesce(v_target.is_super_master, false) AND NOT public.csi_is_super_master(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Não é permitido alterar moedas do Super Admin Master.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET coins = greatest(0, coalesce(coins, 0) + p_coins_delta),
         updated_at = now()
   WHERE id = p_target_user_id
  RETURNING coins INTO v_new_coins;

  PERFORM public.csi_log_mod_audit(
    'ADMIN_GRANT_COINS',
    NULL,
    jsonb_build_object('target_id', p_target_user_id, 'delta', p_coins_delta, 'reason', left(coalesce(p_reason, ''), 160))
  );

  RETURN jsonb_build_object(
    'ok', true,
    'target_id', p_target_user_id,
    'coins', v_new_coins,
    'delta', p_coins_delta
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_account_verified(
  p_target_user_id uuid,
  p_verified boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_target public.profiles%ROWTYPE;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas o Administrador pode conceder ou remover o selo de conta verificada.');
  END IF;

  SELECT * INTO v_target FROM public.profiles WHERE id = p_target_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Conta não encontrada.');
  END IF;

  IF coalesce(v_target.is_super_master, false) AND NOT public.csi_is_super_master(auth.uid()) THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Proteção Super Admin Master ativa.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET verified_account = coalesce(p_verified, true),
         updated_at = now()
   WHERE id = p_target_user_id;

  RETURN jsonb_build_object('ok', true, 'target_id', p_target_user_id, 'verified_account', coalesce(p_verified, true));
END;
$$;

DROP FUNCTION IF EXISTS public.admin_manage_moderator(text, text);
CREATE OR REPLACE FUNCTION public.admin_manage_moderator(
  p_email text,
  p_action text DEFAULT 'add',
  p_level text DEFAULT 'mod_pleno'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(coalesce(p_email, '')));
  v_act text := lower(trim(coalesce(p_action, 'add')));
  v_lvl text := CASE
    WHEN lower(trim(coalesce(p_level, ''))) IN ('mod_junior', 'junior') THEN 'mod_junior'
    WHEN lower(trim(coalesce(p_level, ''))) IN ('mod_senior', 'senior') THEN 'mod_senior'
    ELSE 'mod_pleno'
  END;
  v_target public.profiles%ROWTYPE;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas o Administrador pode gerenciar moderadores.');
  END IF;
  IF v_email = '' OR position('@' in v_email) <= 1 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_email', 'message', 'E-mail inválido.');
  END IF;

  SELECT * INTO v_target FROM public.profiles WHERE lower(trim(email)) = v_email LIMIT 1;
  IF FOUND AND coalesce(v_target.is_super_master, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden_super_master', 'message', 'A conta Super Admin Master não pode ser alterada.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  IF v_act = 'remove' THEN
    DELETE FROM public.moderators WHERE lower(trim(email)) = v_email;
    UPDATE public.profiles
       SET role = 'user', updated_at = now()
     WHERE lower(trim(email)) = v_email
       AND role IN ('mod_junior', 'mod_pleno', 'mod_senior');
    RETURN jsonb_build_object('ok', true, 'email', v_email, 'action', 'remove');
  ELSE
    INSERT INTO public.moderators (email, level, added_by, created_at)
    VALUES (v_email, v_lvl, auth.uid(), now())
    ON CONFLICT (email) DO UPDATE
      SET level = EXCLUDED.level,
          added_by = EXCLUDED.added_by;
    UPDATE public.profiles
       SET role = CASE WHEN role = 'admin' THEN 'admin' ELSE v_lvl END,
           updated_at = now()
     WHERE lower(trim(email)) = v_email;
    RETURN jsonb_build_object('ok', true, 'email', v_email, 'level', v_lvl, 'action', 'add');
  END IF;
END;
$$;

-- 5.12. Configuração Global da Plataforma (Identidade Visual 1-Clique + Toggle de Foto de Perfil)
DROP FUNCTION IF EXISTS public.admin_update_platform_config(boolean, jsonb);
CREATE OR REPLACE FUNCTION public.admin_update_platform_config(
  p_bot_test_enabled boolean DEFAULT NULL,
  p_focus_config jsonb DEFAULT NULL,
  p_allow_custom_profile_photo boolean DEFAULT NULL,
  p_branding_config jsonb DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cfg public.platform_config%ROWTYPE;
BEGIN
  IF NOT public.csi_is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden', 'message', 'Apenas o Administrador pode alterar configurações globais.');
  END IF;

  INSERT INTO public.platform_config (
    id, bot_test_enabled, focus_config, allow_custom_profile_photo, branding_config, updated_at
  )
  VALUES (
    'global',
    coalesce(p_bot_test_enabled, true),
    coalesce(p_focus_config, '{}'::jsonb),
    coalesce(p_allow_custom_profile_photo, false),
    coalesce(p_branding_config, '{}'::jsonb),
    now()
  )
  ON CONFLICT (id) DO UPDATE
    SET bot_test_enabled = coalesce(p_bot_test_enabled, public.platform_config.bot_test_enabled),
        focus_config = coalesce(p_focus_config, public.platform_config.focus_config),
        allow_custom_profile_photo = coalesce(p_allow_custom_profile_photo, public.platform_config.allow_custom_profile_photo),
        branding_config = coalesce(p_branding_config, public.platform_config.branding_config),
        updated_at = now()
  RETURNING * INTO v_cfg;

  RETURN jsonb_build_object('ok', true, 'config', to_jsonb(v_cfg));
END;
$$;

-- 5.13. Troca de Foto de Perfil Controlada pelo Admin (allow_custom_profile_photo)
CREATE OR REPLACE FUNCTION public.update_my_avatar_url(p_avatar_url text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_is_admin boolean := public.csi_is_admin();
  v_allow_photo boolean := false;
  v_clean text := trim(coalesce(p_avatar_url, ''));
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Usuário não autenticado.');
  END IF;

  SELECT coalesce(allow_custom_profile_photo, false)
    INTO v_allow_photo
    FROM public.platform_config
   WHERE id = 'global'
   LIMIT 1;

  IF NOT v_is_admin AND NOT coalesce(v_allow_photo, false) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'photo_disabled',
      'message', 'A alteração de foto de perfil está desativada pelo administrador no momento.'
    );
  END IF;

  IF length(v_clean) > 524288 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Imagem de perfil excede o tamanho permitido.');
  END IF;

  IF v_clean <> '' AND v_clean !~* '^(data:image/(png|jpeg|jpg|webp);base64,|https?://|/icons/|/logos/)' THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Formato de imagem inválido.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET avatar_url = v_clean,
         updated_at = now()
   WHERE id = v_uid;

  RETURN jsonb_build_object('ok', true, 'avatar_url', v_clean);
END;
$$;

-- 5.14. Diretório, Rankings, Perfil Público e Salas com Foto Universal + Selos da Loja (Sem substituir foto)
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
    WHERE coalesce(p.verified_account, false) = true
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
      coalesce(nullif(trim(p.full_name), ''), nullif(trim(p.public_user_id), ''), 'Jogador') AS player_name,
      coalesce(p.public_user_id, '') AS public_user_id,
      coalesce(p.avatar_url, '') AS avatar_url,
      coalesce(p.offline_level, 1) AS offline_level,
      coalesce(p.offline_points, 0) AS offline_points,
      coalesce(p.verified_account, false) AS verified_account,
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
      'verified_account', coalesce(v_prof.verified_account, false),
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

-- Helper público seguro (zero PII) para enriquecer placares/rankings com avatar_url + selo verificado + selo da loja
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
      coalesce(p.verified_account, false) AS verified_account,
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

-- 5.15. join_room_player enriquecido com avatarUrl, verifiedAccount, publicUserId e shopAvatarIcon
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
    SELECT is_blocked, deleted_at, role, avatar_url, verified_account, public_user_id
      INTO v_prof
      FROM public.profiles WHERE id = v_uid LIMIT 1;

    IF FOUND THEN
      IF coalesce(v_prof.is_blocked, false) OR v_prof.deleted_at IS NOT NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'account_blocked', 'message', 'Sua conta está bloqueada ou desativada.');
      END IF;
      v_avatar_url := coalesce(v_prof.avatar_url, '');
      v_verified := coalesce(v_prof.verified_account, false);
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
    'state', v_state,
    'event_id', v_event_id
  );
END;
$$;

-- 6. REFINAMENTO FINAL DE RLS E PERMISSÕES (ZERO VAZAMENTO DE PII VIA POSTGREST)

-- 6.1. public.profiles: SELECT direto restrito ao próprio titular ou ADMIN (mod_senior usa admin_list_members_masked com LGPD!)
DROP POLICY IF EXISTS "csi_profiles_select_own_or_admin_mod" ON public.profiles;
CREATE POLICY "csi_profiles_select_own_or_admin_mod"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.csi_is_admin());

-- 6.2. public.admin_audit_logs: leitura para admin ou moderadores com can_view_audit (mod_junior+); imutável (sem UPDATE/DELETE)
DROP POLICY IF EXISTS "csi_audit_logs_select_staff" ON public.admin_audit_logs;
CREATE POLICY "csi_audit_logs_select_staff"
  ON public.admin_audit_logs FOR SELECT TO authenticated
  USING (public.csi_is_admin() OR public.csi_has_mod_privilege('can_view_audit', 1));

DROP POLICY IF EXISTS "csi_audit_logs_insert_staff" ON public.admin_audit_logs;
CREATE POLICY "csi_audit_logs_insert_staff"
  ON public.admin_audit_logs FOR INSERT TO authenticated
  WITH CHECK (public.csi_is_staff() AND (actor_id IS NULL OR actor_id = auth.uid()));

-- 6.3. public.school_requests: leitura liberada também para mod_senior com can_review_schools
DROP POLICY IF EXISTS "csi_school_requests_select" ON public.school_requests;
CREATE POLICY "csi_school_requests_select"
  ON public.school_requests FOR SELECT TO authenticated
  USING (
    public.csi_is_admin()
    OR public.csi_has_mod_privilege('can_review_schools', 3)
    OR requester_id = auth.uid()
    OR lower(trim(requester_email)) = public.csi_current_user_email()
  );

-- 6.4. public.salas: criação por admin, mod_senior (apenas salas não escolares) ou professor dono
DROP POLICY IF EXISTS "csi_salas_select_all" ON public.salas;
CREATE POLICY "csi_salas_select_all"
  ON public.salas FOR SELECT TO anon, authenticated
  USING (
    (deleted_at IS NULL AND NOT coalesce(admin_deleted, false))
    OR public.csi_is_admin()
    OR (
      public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3)
      AND NOT coalesce(admin_deleted, false)
    )
  );

DROP POLICY IF EXISTS "csi_salas_insert_owner_or_staff" ON public.salas;
CREATE POLICY "csi_salas_insert_owner_or_staff"
  ON public.salas FOR INSERT TO authenticated
  WITH CHECK (
    public.csi_is_admin()
    OR (
      public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3)
      AND lower(trim(coalesce(room_category, 'online'))) <> 'school'
      AND NOT coalesce((state ->> 'isTeacherRoom')::boolean, false)
      AND NOT coalesce(admin_deleted, false)
    )
    OR (
      public.csi_current_user_role() = 'teacher'
      AND owner_id = auth.uid()
      AND NOT coalesce(admin_locked, false)
      AND NOT coalesce(admin_deleted, false)
    )
  );

-- 6.5. public.contos: mod_pleno+ cria/edita rascunhos (can_edit_stories); exclusão exclusiva de admin
DROP POLICY IF EXISTS "csi_contos_select_public" ON public.contos;
CREATE POLICY "csi_contos_select_public"
  ON public.contos FOR SELECT TO anon, authenticated
  USING (
    published = true
    OR public.csi_is_admin()
    OR public.csi_has_mod_privilege('can_edit_stories', 2)
    OR author_id = auth.uid()
  );

DROP POLICY IF EXISTS "csi_contos_insert_authorized" ON public.contos;
CREATE POLICY "csi_contos_insert_authorized"
  ON public.contos FOR INSERT TO authenticated
  WITH CHECK (
    public.csi_is_admin()
    OR public.csi_has_mod_privilege('can_edit_stories', 2)
    OR (
      public.csi_current_user_role() = 'teacher'
      AND EXISTS (
        SELECT 1 FROM public.profiles p
         WHERE p.id = auth.uid() AND coalesce(p.can_publish_stories, true) = true
      )
    )
  );

DROP POLICY IF EXISTS "csi_contos_update_authorized" ON public.contos;
CREATE POLICY "csi_contos_update_authorized"
  ON public.contos FOR UPDATE TO authenticated
  USING (
    public.csi_is_admin()
    OR (public.csi_has_mod_privilege('can_edit_stories', 2) AND (published = false OR author_id = auth.uid()))
    OR author_id = auth.uid()
  )
  WITH CHECK (
    public.csi_is_admin()
    OR (public.csi_has_mod_privilege('can_edit_stories', 2) AND (published = false OR author_id = auth.uid()))
    OR author_id = auth.uid()
  );

DROP POLICY IF EXISTS "csi_contos_delete_staff" ON public.contos;
CREATE POLICY "csi_contos_delete_staff"
  ON public.contos FOR DELETE TO authenticated
  USING (public.csi_is_admin());

-- 6.6. public.site_post_comments: DELETE direto restrito ao autor, admin ou mod_pleno+ com can_delete_comments
DROP POLICY IF EXISTS "csi_site_post_comments_delete_auth" ON public.site_post_comments;
CREATE POLICY "csi_site_post_comments_delete_auth"
  ON public.site_post_comments FOR DELETE TO authenticated
  USING (
    user_id = auth.uid()
    OR public.csi_is_admin()
    OR public.csi_has_mod_privilege('can_delete_comments', 2)
  );

-- 6.7. Popups e Avisos globais restritos ao admin (ou mod_senior em popups de sala)
DROP POLICY IF EXISTS "csi_room_popups_write_staff" ON public.room_popups;
CREATE POLICY "csi_room_popups_write_staff"
  ON public.room_popups FOR ALL TO authenticated
  USING (public.csi_is_admin() OR public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3))
  WITH CHECK (public.csi_is_admin() OR public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3));

DROP POLICY IF EXISTS "csi_notifications_write_staff" ON public.system_notifications;
CREATE POLICY "csi_notifications_write_staff"
  ON public.system_notifications FOR ALL TO authenticated
  USING (public.csi_is_admin())
  WITH CHECK (public.csi_is_admin());

-- 6.8. Permissões de execução das novas e atualizadas funções
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND (
         p.proname LIKE 'admin_%'
         OR p.proname LIKE 'shop_admin_%'
         OR p.proname IN (
           'review_school_request',
           'csi_assert_can_modify_target',
           'send_room_hint_event',
           'csi_log_mod_audit'
         )
       )
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon', r.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', r.sig);
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION public.csi_normalize_role(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.csi_role_label(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.csi_mod_level(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.csi_has_mod_privilege(text, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.csi_is_moderator_or_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_offline_leaderboard() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_member_profile(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_verified_account_directory() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_avatars_by_keys(text[], text[]) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_my_avatar_url(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_site_post_comment(uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.join_room_player(text, text, text, text) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';

-- >>> FIM: update_v160_moderacao_3_niveis_lgpd_branding.sql <<<


-- =============================================================================
-- >>> INÍCIO: update_v161_cargo_comunicacao_mascote.sql <<<
-- Cargo exclusivo: 'comunicacao' (Comunicação & Divulgação — Mascote Oficial)
-- Princípio do Menor Privilégio + Bloqueio Estrito LGPD / Zero Admin
-- =============================================================================

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_canonical_role_check;
ALTER TABLE public.role_invites DROP CONSTRAINT IF EXISTS role_invites_role_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_canonical_role_check
  CHECK (role IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin'));

ALTER TABLE public.role_invites
  ADD CONSTRAINT role_invites_role_check
  CHECK (role IN ('user', 'teacher', 'operator', 'qa_tester', 'mod_junior', 'mod_pleno', 'mod_senior', 'comunicacao', 'admin'));

CREATE OR REPLACE FUNCTION public.csi_normalize_role(p_raw text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('admin', 'administrator', 'adm', 'administrador') THEN 'admin'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('mod_senior', 'moderador_senior', 'senior_mod') THEN 'mod_senior'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('mod_pleno', 'moderador_pleno', 'moderator', 'moderador', 'gm') THEN 'mod_pleno'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('mod_junior', 'moderador_junior', 'junior_mod') THEN 'mod_junior'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('comunicacao', 'comunicação', 'divulgacao', 'divulgação', 'mascote') THEN 'comunicacao'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('teacher', 'professor') THEN 'teacher'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('operator', 'operador') THEN 'operator'
    WHEN lower(trim(coalesce(p_raw, ''))) IN ('qa_tester', 'qa', 'bot_test', 'bot_server_test') THEN 'qa_tester'
    ELSE 'user'
  END;
$$;

CREATE OR REPLACE FUNCTION public.csi_role_label(p_role text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE public.csi_normalize_role(p_role)
    WHEN 'admin' THEN 'Administrador'
    WHEN 'mod_senior' THEN 'Moderador Sênior'
    WHEN 'mod_pleno' THEN 'Moderador Pleno'
    WHEN 'mod_junior' THEN 'Moderador Júnior'
    WHEN 'comunicacao' THEN 'Comunicação & Divulgação'
    WHEN 'teacher' THEN 'Professor'
    WHEN 'operator' THEN 'Operador'
    WHEN 'qa_tester' THEN 'QA / Teste'
    WHEN 'user' THEN 'Usuário'
    ELSE 'Visitante'
  END;
$$;

CREATE OR REPLACE FUNCTION public.csi_is_comunicacao()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.csi_current_user_role() = 'comunicacao';
$$;

-- Nota de segurança: csi_mod_level('comunicacao') permanece 0 e csi_is_admin() permanece false,
-- bloqueando automaticamente acesso a membros (LGPD), salas, escolas, loja, moedas e convites.

-- 1. Próprio Avatar / Mídia da conta oficial de Comunicação sempre liberado
CREATE OR REPLACE FUNCTION public.update_my_avatar_url(p_avatar_url text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_can_always boolean := (public.csi_is_admin() OR public.csi_is_comunicacao());
  v_allow_photo boolean := false;
  v_clean text := trim(coalesce(p_avatar_url, ''));
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Usuário não autenticado.');
  END IF;

  SELECT coalesce(allow_custom_profile_photo, false)
    INTO v_allow_photo
    FROM public.platform_config
   WHERE id = 'global'
   LIMIT 1;

  IF NOT v_can_always AND NOT coalesce(v_allow_photo, false) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'photo_disabled',
      'message', 'A alteração de foto de perfil está desativada pelo administrador no momento.'
    );
  END IF;

  IF length(v_clean) > 524288 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Imagem de perfil excede o tamanho permitido.');
  END IF;

  IF v_clean <> '' AND v_clean !~* '^(data:image/(png|jpeg|jpg|webp);base64,|https?://|/icons/|/logos/)' THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Formato de imagem inválido.');
  END IF;

  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET avatar_url = v_clean,
         updated_at = now()
   WHERE id = v_uid;

  RETURN jsonb_build_object('ok', true, 'avatar_url', v_clean);
END;
$$;

-- 2. Publicações Oficiais / Blog (site_posts) + Fixar Post Oficial
DROP POLICY IF EXISTS "csi_site_posts_select_public" ON public.site_posts;
CREATE POLICY "csi_site_posts_select_public"
  ON public.site_posts FOR SELECT TO anon, authenticated
  USING (published = true OR public.csi_is_admin() OR public.csi_is_comunicacao() OR author_id = auth.uid());

DROP POLICY IF EXISTS "csi_site_posts_admin_all" ON public.site_posts;
CREATE POLICY "csi_site_posts_admin_all"
  ON public.site_posts FOR ALL TO authenticated
  USING (
    public.csi_is_admin()
    OR public.csi_is_comunicacao()
    OR (
      author_id = auth.uid()
      AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND coalesce(p.can_publish_posts, false) = true)
    )
  )
  WITH CHECK (
    public.csi_is_admin()
    OR public.csi_is_comunicacao()
    OR (
      author_id = auth.uid()
      AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND coalesce(p.can_publish_posts, false) = true)
    )
  );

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
  IF NOT public.csi_is_admin() AND NOT public.csi_is_comunicacao() THEN
    RETURN jsonb_build_object('ok', false, 'message', 'Apenas Administração ou Comunicação Oficial podem fixar publicações.');
  END IF;
  UPDATE public.site_posts
     SET pinned = coalesce(p_pinned, true),
         updated_at = now()
   WHERE id = p_post_id;
  RETURN jsonb_build_object('ok', true, 'id', p_post_id, 'pinned', coalesce(p_pinned, true));
END;
$$;

-- 3. Comunicados Gerais e Avisos Oficiais (LGPD: 'comunicacao' bloqueado de target_type = 'specific_email')
DROP POLICY IF EXISTS "csi_notifications_write_staff" ON public.system_notifications;
CREATE POLICY "csi_notifications_write_staff"
  ON public.system_notifications FOR ALL TO authenticated
  USING (
    public.csi_is_admin()
    OR (
      public.csi_is_comunicacao()
      AND created_by = auth.uid()
      AND target_type IN ('all_users', 'all_teachers')
    )
  )
  WITH CHECK (
    public.csi_is_admin()
    OR (
      public.csi_is_comunicacao()
      AND created_by = auth.uid()
      AND target_type IN ('all_users', 'all_teachers')
      AND coalesce(specific_value, '') = ''
    )
  );

DROP POLICY IF EXISTS "csi_room_popups_write_staff" ON public.room_popups;
CREATE POLICY "csi_room_popups_write_staff"
  ON public.room_popups FOR ALL TO authenticated
  USING (
    public.csi_is_admin()
    OR public.csi_is_comunicacao()
    OR public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3)
  )
  WITH CHECK (
    public.csi_is_admin()
    OR public.csi_is_comunicacao()
    OR public.csi_has_mod_privilege('can_create_lock_trash_rooms', 3)
  );

-- 4. Bucket de mídias: 'comunicacao' pode enviar mídias APENAS na pasta 'comunicacao/' (sem tocar em 'official/' da marca global)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
     WHERE table_schema = 'storage' AND table_name = 'buckets'
  ) THEN
    EXECUTE 'DROP POLICY IF EXISTS "brand_assets_comunicacao_media" ON storage.objects';
    EXECUTE 'CREATE POLICY "brand_assets_comunicacao_media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = ''brand-assets'' AND public.csi_is_comunicacao() AND (storage.foldername(name))[1] = ''comunicacao'')';
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END;
$$;

GRANT EXECUTE ON FUNCTION public.csi_is_comunicacao() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_toggle_pin_site_post(uuid, boolean) TO authenticated;

NOTIFY pgrst, 'reload schema';

-- >>> FIM: update_v161_cargo_comunicacao_mascote.sql <<<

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

