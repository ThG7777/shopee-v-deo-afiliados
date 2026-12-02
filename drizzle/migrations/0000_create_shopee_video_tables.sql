CREATE TABLE public.selection_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  daily_total integer NOT NULL DEFAULT 20,
  score_count integer NOT NULL DEFAULT 16,
  trending_count integer NOT NULL DEFAULT 4,
  min_price numeric(10,2) NOT NULL DEFAULT 30.00,
  max_price numeric(10,2) NOT NULL DEFAULT 150.00,
  min_rating numeric(3,2) NOT NULL DEFAULT 4.70,
  cooldown_days integer NOT NULL DEFAULT 14,
  category_mix jsonb NOT NULL DEFAULT '{"Casa/Decoração":5,"Eletrodomésticos":3,"Beleza":3,"Moda Feminina":3,"Pet":2,"Auto/Moto":2,"Saúde":2}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.selection_rules TO authenticated;
GRANT ALL ON public.selection_rules TO service_role;

ALTER TABLE public.selection_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own selection rules"
  ON public.selection_rules
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE TABLE public.product_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  snapshot_date date NOT NULL DEFAULT current_date,
  item_id text NOT NULL,
  shop_id text NOT NULL DEFAULT '',
  product_name text NOT NULL,
  category text NOT NULL,
  price numeric(10,2) NOT NULL,
  commission_rate numeric(6,4) NOT NULL DEFAULT 0,
  estimated_commission numeric(10,2) NOT NULL DEFAULT 0,
  sales integer NOT NULL DEFAULT 0,
  rating_star numeric(3,2) NOT NULL DEFAULT 0,
  image_url text NOT NULL DEFAULT '',
  product_link text NOT NULL DEFAULT '',
  offer_link text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, snapshot_date, item_id)
);

CREATE INDEX product_snapshots_user_date_idx ON public.product_snapshots (user_id, snapshot_date DESC);
CREATE INDEX product_snapshots_user_item_idx ON public.product_snapshots (user_id, item_id, snapshot_date DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_snapshots TO authenticated;
GRANT ALL ON public.product_snapshots TO service_role;

ALTER TABLE public.product_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own product snapshots"
  ON public.product_snapshots
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE TABLE public.daily_queue_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  queue_date date NOT NULL DEFAULT current_date,
  item_id text NOT NULL,
  shop_id text NOT NULL DEFAULT '',
  product_name text NOT NULL,
  category text NOT NULL,
  selection_type text NOT NULL DEFAULT 'score',
  score_value numeric(12,2) NOT NULL DEFAULT 0,
  sales_velocity numeric(12,2) NOT NULL DEFAULT 0,
  price numeric(10,2) NOT NULL,
  commission_rate numeric(6,4) NOT NULL DEFAULT 0,
  estimated_commission numeric(10,2) NOT NULL DEFAULT 0,
  sales integer NOT NULL DEFAULT 0,
  rating_star numeric(3,2) NOT NULL DEFAULT 0,
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  benefits jsonb NOT NULL DEFAULT '[]'::jsonb,
  caption text NOT NULL DEFAULT '',
  hashtags text NOT NULL DEFAULT '',
  affiliate_link text NOT NULL DEFAULT '',
  product_link text NOT NULL DEFAULT '',
  sub_id_1 text NOT NULL DEFAULT '',
  sub_id_2 text NOT NULL DEFAULT '',
  sub_id_3 text NOT NULL DEFAULT '',
  sub_id_4 text NOT NULL DEFAULT '',
  video_template text NOT NULL DEFAULT 'zoom-dinamico',
  music_track text NOT NULL DEFAULT 'upbeat-pop',
  suggested_slot text NOT NULL DEFAULT 'manha',
  suggested_time text NOT NULL DEFAULT '09:00',
  ai_content_marked boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'pendente',
  posted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, queue_date, item_id)
);

CREATE INDEX daily_queue_items_user_date_idx ON public.daily_queue_items (user_id, queue_date DESC);
CREATE INDEX daily_queue_items_user_item_idx ON public.daily_queue_items (user_id, item_id, queue_date DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.daily_queue_items TO authenticated;
GRANT ALL ON public.daily_queue_items TO service_role;

ALTER TABLE public.daily_queue_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own daily queue items"
  ON public.daily_queue_items
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE TABLE public.conversion_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  conversion_id text NOT NULL,
  purchase_time timestamptz NOT NULL,
  item_id text NOT NULL DEFAULT '',
  product_name text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  video_template text NOT NULL DEFAULT '',
  suggested_slot text NOT NULL DEFAULT '',
  sub_id_1 text NOT NULL DEFAULT '',
  sub_id_2 text NOT NULL DEFAULT '',
  sub_id_3 text NOT NULL DEFAULT '',
  sub_id_4 text NOT NULL DEFAULT '',
  order_amount numeric(10,2) NOT NULL DEFAULT 0,
  net_commission numeric(10,2) NOT NULL DEFAULT 0,
  conversion_status text NOT NULL DEFAULT 'PENDING',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, conversion_id)
);

CREATE INDEX conversion_reports_user_time_idx ON public.conversion_reports (user_id, purchase_time DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.conversion_reports TO authenticated;
GRANT ALL ON public.conversion_reports TO service_role;

ALTER TABLE public.conversion_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own conversion reports"
  ON public.conversion_reports
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);