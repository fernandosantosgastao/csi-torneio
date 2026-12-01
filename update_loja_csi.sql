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
