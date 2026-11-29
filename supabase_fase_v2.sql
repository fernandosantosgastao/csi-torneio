-- =============================================================================
-- Educação SP • CSI Torneio — Fase V2 (Atualização Idempotente Complementar)
-- Versão Corrigida: RLS de INSERT em public.salas endurecida e clock inicial
-- nas salas de servidor (A24H01 e OFFLINE).
-- Execute no SQL Editor do Supabase.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. COLUNAS ADITIVAS EM public.profiles E public.salas
-- -----------------------------------------------------------------------------

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS school_cie text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS school_name text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS member_status text DEFAULT 'active';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS notes text DEFAULT '';

ALTER TABLE public.salas ADD COLUMN IF NOT EXISTS school_cie text DEFAULT '';

-- -----------------------------------------------------------------------------
-- 2. NOVA TABELA: public.schools (Cadastro e Gestão de Escolas / Código CIE)
-- -----------------------------------------------------------------------------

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

ALTER TABLE public.schools REPLICA IDENTITY FULL;

-- -----------------------------------------------------------------------------
-- 2B. NOVA TABELA: public.school_requests (Solicitações "Cadastrar minha escola")
-- -----------------------------------------------------------------------------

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

ALTER TABLE public.school_requests REPLICA IDENTITY FULL;

DO $do$
DECLARE
  v_tbl text;
BEGIN
  FOREACH v_tbl IN ARRAY ARRAY['schools', 'school_requests']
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
-- 3. BACKFILL DE CONTAS AUSENTES EM public.profiles A PARTIR DE auth.users
--    Garante que todas as contas já cadastradas apareçam em "Contas / Membros".
-- -----------------------------------------------------------------------------

DO $backfill$
BEGIN
  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    role,
    verified_teacher,
    subscription_status,
    member_status,
    created_at,
    updated_at
  )
  SELECT
    u.id,
    coalesce(lower(trim(u.email)), ''),
    coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(u.email, 'usuario'), '@', 1)),
    CASE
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
END;
$backfill$;

-- -----------------------------------------------------------------------------
-- 4. SEED IDEMPOTENTE DAS SALAS DE SERVIDOR (A24H01 E OFFLINE)
--    Salas de servidor nunca fecham por inatividade e ficam sempre visíveis
--    para moderação universal de Admins e Moderadores.
-- -----------------------------------------------------------------------------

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
-- 5. ACESSO UNIVERSAL DE MODERADORES/ADMINS E INATIVIDADE SEGURA NAS RPCS
-- -----------------------------------------------------------------------------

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

  -- Moderadores e equipe com permissão de trava possuem acesso universal a todas as salas
  -- (24h Online, Offline e Salas com Código), desde que não excluídas definitivamente.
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

-- -----------------------------------------------------------------------------
-- 6. POLÍTICAS RLS ALINHADAS (profiles, salas, role_invites, schools)
-- -----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "csi_profiles_select_own_or_staff" ON public.profiles;
CREATE POLICY "csi_profiles_select_own_or_staff"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR public.csi_is_staff()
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

-- -----------------------------------------------------------------------------
-- 7. RPCS DE GESTÃO COMPLETA DE MEMBROS E ESCOLAS (SECURITY DEFINER)
-- -----------------------------------------------------------------------------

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
         email = CASE WHEN p_email IS NOT NULL AND trim(p_email) <> '' THEN lower(trim(p_email)) ELSE email END,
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
    cie_code,
    name,
    address,
    city,
    phone,
    notes,
    requester_id,
    requester_email,
    requester_name,
    status,
    created_at,
    updated_at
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

GRANT EXECUTE ON FUNCTION public.admin_update_member_profile(uuid, text, text, text, text, text, text, text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_upsert_school(text, text, text, text, text, text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_school(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_school_request(text, text, text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_school_request(uuid, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
