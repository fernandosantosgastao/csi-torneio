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
