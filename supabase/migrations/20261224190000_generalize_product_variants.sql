ALTER TABLE public.product_variants
  ALTER COLUMN waist_size DROP NOT NULL,
  DROP CONSTRAINT product_variants_waist_size_check,
  ADD CONSTRAINT product_variants_waist_size_check
    CHECK (waist_size IS NULL OR waist_size IN (30, 32, 34, 36, 38, 40, 42, 44, 46)),
  ADD CONSTRAINT product_variants_id_product_id_key UNIQUE (id, product_id);

CREATE UNIQUE INDEX product_variants_one_default_per_product
  ON public.product_variants (product_id)
  WHERE waist_size IS NULL;

INSERT INTO public.product_variants (product_id, waist_size, stock)
SELECT products.id, NULL, 0
FROM public.products
WHERE products.product_type IN ('watch', 'sunglasses')
ON CONFLICT (product_id) WHERE waist_size IS NULL DO NOTHING;

DROP POLICY "Active belt variants are publicly readable"
  ON public.product_variants;

CREATE POLICY "Active product variants are publicly readable"
  ON public.product_variants
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.products
      WHERE products.id = product_variants.product_id
        AND products.is_active
    )
  );

CREATE OR REPLACE FUNCTION public.validate_product_variant_type()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  parent_product_type public.product_type;
BEGIN
  SELECT product_type
  INTO parent_product_type
  FROM public.products
  WHERE id = NEW.product_id;

  IF parent_product_type IS NULL THEN
    RAISE EXCEPTION 'Product % does not exist', NEW.product_id;
  END IF;

  IF (parent_product_type = 'belt' AND NEW.waist_size IS NULL)
    OR (parent_product_type <> 'belt' AND NEW.waist_size IS NOT NULL) THEN
    RAISE EXCEPTION 'Variant waist size does not match product type';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER product_variants_validate_product_type
  BEFORE INSERT OR UPDATE ON public.product_variants
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_product_variant_type();

CREATE OR REPLACE FUNCTION public.create_initial_product_variants()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.product_type = 'belt' THEN
    INSERT INTO public.product_variants (product_id, waist_size, stock)
    SELECT NEW.id, sizes.waist_size, 5
    FROM generate_series(30, 46, 2) AS sizes(waist_size);
  ELSE
    INSERT INTO public.product_variants (product_id, waist_size, stock)
    VALUES (NEW.id, NULL, 0);
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER products_create_initial_variants
  AFTER INSERT ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.create_initial_product_variants();

ALTER TABLE public.cart_items
  ADD COLUMN variant_id uuid;

ALTER TABLE public.order_items
  ADD COLUMN variant_id uuid;

UPDATE public.cart_items AS cart_items
SET variant_id = product_variants.id
FROM public.product_variants AS product_variants
WHERE cart_items.product_id = product_variants.product_id
  AND cart_items.waist_size IS NOT DISTINCT FROM product_variants.waist_size;

UPDATE public.order_items AS order_items
SET variant_id = product_variants.id
FROM public.product_variants AS product_variants
WHERE order_items.product_id = product_variants.product_id
  AND order_items.waist_size = product_variants.waist_size;

ALTER TABLE public.cart_items
  ADD CONSTRAINT cart_items_variant_product_fkey
  FOREIGN KEY (variant_id, product_id)
  REFERENCES public.product_variants (id, product_id);

ALTER TABLE public.order_items
  ADD CONSTRAINT order_items_variant_product_fkey
  FOREIGN KEY (variant_id, product_id)
  REFERENCES public.product_variants (id, product_id);

CREATE UNIQUE INDEX cart_items_user_variant_id_key
  ON public.cart_items (user_id, variant_id)
  WHERE variant_id IS NOT NULL;

DROP TRIGGER IF EXISTS order_items_decrement_belt_variant_stock
  ON public.order_items;
DROP TRIGGER IF EXISTS order_items_restore_belt_variant_stock
  ON public.order_items;
DROP FUNCTION IF EXISTS public.decrement_belt_variant_stock();
DROP FUNCTION IF EXISTS public.restore_belt_variant_stock();

CREATE OR REPLACE FUNCTION public.decrement_product_variant_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.variant_id IS NULL THEN
    RAISE EXCEPTION 'Product variant is required to place an order'
      USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.product_variants
  SET stock = stock - NEW.quantity,
      updated_at = now()
  WHERE id = NEW.variant_id
    AND product_id = NEW.product_id
    AND stock >= NEW.quantity;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient stock for product variant %', NEW.variant_id
      USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER order_items_decrement_product_variant_stock
  BEFORE INSERT ON public.order_items
  FOR EACH ROW
  EXECUTE FUNCTION public.decrement_product_variant_stock();

CREATE OR REPLACE FUNCTION public.restore_product_variant_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF OLD.variant_id IS NOT NULL THEN
    UPDATE public.product_variants
    SET stock = stock + OLD.quantity,
        updated_at = now()
    WHERE id = OLD.variant_id
      AND product_id = OLD.product_id;
  END IF;

  RETURN OLD;
END;
$$;

CREATE TRIGGER order_items_restore_product_variant_stock
  AFTER DELETE ON public.order_items
  FOR EACH ROW
  EXECUTE FUNCTION public.restore_product_variant_stock();
