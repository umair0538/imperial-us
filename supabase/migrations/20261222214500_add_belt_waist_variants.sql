CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  waist_size smallint NOT NULL CHECK (waist_size IN (30, 32, 34, 36, 38, 40, 42, 44, 46)),
  stock integer NOT NULL DEFAULT 5 CHECK (stock >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, waist_size)
);

INSERT INTO public.product_variants (product_id, waist_size, stock)
SELECT products.id, sizes.waist_size, 5
FROM public.products
CROSS JOIN generate_series(30, 46, 2) AS sizes(waist_size)
WHERE products.product_type = 'belt'
ON CONFLICT (product_id, waist_size) DO NOTHING;

ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active belt variants are publicly readable"
ON public.product_variants
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.products
    WHERE products.id = product_variants.product_id
      AND products.product_type = 'belt'
      AND products.is_active
  )
);

ALTER TABLE public.cart_items
  ADD COLUMN waist_size smallint
    CHECK (waist_size IS NULL OR waist_size IN (30, 32, 34, 36, 38, 40, 42, 44, 46));

ALTER TABLE public.cart_items
  ADD CONSTRAINT cart_items_product_waist_size_fkey
  FOREIGN KEY (product_id, waist_size)
  REFERENCES public.product_variants (product_id, waist_size);

DO $$
DECLARE
  constraint_name text;
BEGIN
  FOR constraint_name IN
    SELECT constraints.conname
    FROM pg_constraint AS constraints
    WHERE constraints.conrelid = 'public.cart_items'::regclass
      AND constraints.contype = 'u'
      AND (
        SELECT array_agg(attributes.attname::text ORDER BY attributes.attname::text)
        FROM unnest(constraints.conkey) AS columns(attnum)
        JOIN pg_attribute AS attributes
          ON attributes.attrelid = constraints.conrelid
          AND attributes.attnum = columns.attnum
      ) = ARRAY['product_id', 'user_id']::text[]
  LOOP
    EXECUTE format('ALTER TABLE public.cart_items DROP CONSTRAINT %I', constraint_name);
  END LOOP;
END;
$$;

CREATE UNIQUE INDEX cart_items_user_product_waist_size_key
ON public.cart_items (user_id, product_id, COALESCE(waist_size, -1));

ALTER TABLE public.order_items
  ADD COLUMN waist_size smallint
    CHECK (waist_size IS NULL OR waist_size IN (30, 32, 34, 36, 38, 40, 42, 44, 46));

CREATE OR REPLACE FUNCTION public.decrement_belt_variant_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.waist_size IS NULL THEN
    RETURN NEW;
  END IF;

  UPDATE public.product_variants
  SET stock = stock - NEW.quantity,
      updated_at = now()
  WHERE product_id = NEW.product_id
    AND waist_size = NEW.waist_size
    AND stock >= NEW.quantity;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient stock for waist size %', NEW.waist_size
      USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER order_items_decrement_belt_variant_stock
BEFORE INSERT ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.decrement_belt_variant_stock();

CREATE OR REPLACE FUNCTION public.restore_belt_variant_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF OLD.waist_size IS NOT NULL THEN
    UPDATE public.product_variants
    SET stock = stock + OLD.quantity,
        updated_at = now()
    WHERE product_id = OLD.product_id
      AND waist_size = OLD.waist_size;
  END IF;

  RETURN OLD;
END;
$$;

CREATE TRIGGER order_items_restore_belt_variant_stock
AFTER DELETE ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.restore_belt_variant_stock();
