ALTER TABLE public.reviews
  ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS delivered_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS reviews_order_item_id_unique
  ON public.reviews (order_item_id)
  WHERE order_item_id IS NOT NULL;
