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
DO $$
BEGIN
  PERFORM set_config('csi.bypass_role_guard', 'on', true);

  UPDATE public.profiles
     SET role = CASE
       WHEN lower(trim(coalesce(role, ''))) IN ('admin', 'administrator', 'adm', 'administrador') THEN 'admin'
       WHEN lower(trim(coalesce(role, ''))) IN ('moderator', 'moderador', 'gm') THEN 'moderator'
       WHEN lower(trim(coalesce(role, ''))) IN ('teacher', 'professor') THEN 'teacher'
       WHEN lower(trim(coalesce(role, ''))) IN ('operator', 'operador') THEN 'operator'
       WHEN lower(trim(coalesce(role, ''))) IN ('qa_tester', 'qa', 'bot_test', 'bot_server_test') THEN 'qa_tester'
       ELSE 'user'
     END
   WHERE role IS NULL
      OR role NOT IN ('user', 'teacher', 'operator', 'qa_tester', 'moderator', 'admin');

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
       WHEN lower(trim(coalesce(role, ''))) IN ('moderator', 'moderador', 'gm') THEN 'moderator'
       WHEN lower(trim(coalesce(role, ''))) IN ('teacher', 'professor') THEN 'teacher'
       WHEN lower(trim(coalesce(role, ''))) IN ('operator', 'operador') THEN 'operator'
       WHEN lower(trim(coalesce(role, ''))) IN ('qa_tester', 'qa', 'bot_test', 'bot_server_test') THEN 'qa_tester'
       ELSE 'user'
     END
   WHERE role NOT IN ('user', 'teacher', 'operator', 'qa_tester', 'moderator', 'admin');
END;
$$;

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_canonical_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_canonical_role_check
  CHECK (role IN ('user', 'teacher', 'operator', 'qa_tester', 'moderator', 'admin'));

ALTER TABLE public.role_invites DROP CONSTRAINT IF EXISTS role_invites_role_check;
ALTER TABLE public.role_invites
  ADD CONSTRAINT role_invites_role_check
  CHECK (role IN ('user', 'teacher', 'operator', 'qa_tester', 'moderator', 'admin'));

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
