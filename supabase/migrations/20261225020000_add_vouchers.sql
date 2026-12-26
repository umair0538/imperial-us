CREATE TABLE public.vouchers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (
    code = upper(btrim(code))
    AND length(code) BETWEEN 1 AND 64
  ),
  discount_percent smallint NOT NULL CHECK (discount_percent BETWEEN 1 AND 100),
  is_open boolean NOT NULL DEFAULT true,
  product_type public.product_type,
  quantity integer NOT NULL CHECK (quantity > 0),
  quantity_used integer NOT NULL DEFAULT 0
    CHECK (quantity_used >= 0 AND quantity_used <= quantity),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT vouchers_scope_check
    CHECK ((is_open AND product_type IS NULL) OR (NOT is_open AND product_type IS NOT NULL))
);

CREATE TABLE public.voucher_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  voucher_id uuid NOT NULL REFERENCES public.vouchers(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  quantity integer NOT NULL CHECK (quantity > 0),
  discount_amount numeric NOT NULL CHECK (discount_amount > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (voucher_id, order_id)
);

ALTER TABLE public.order_items
  ADD COLUMN voucher_id uuid REFERENCES public.vouchers(id) ON DELETE RESTRICT,
  ADD COLUMN voucher_original_unit_price numeric,
  ADD COLUMN voucher_quantity integer NOT NULL DEFAULT 0
    CHECK (voucher_quantity >= 0),
  ADD COLUMN voucher_discount_amount numeric NOT NULL DEFAULT 0
    CHECK (voucher_discount_amount >= 0),
  ADD CONSTRAINT order_items_voucher_price_check CHECK (
    (
      voucher_id IS NULL
      AND voucher_original_unit_price IS NULL
      AND voucher_quantity = 0
      AND voucher_discount_amount = 0
    )
    OR (
      voucher_id IS NOT NULL
      AND voucher_original_unit_price IS NOT NULL
      AND voucher_original_unit_price = unit_price
      AND voucher_quantity BETWEEN 1 AND quantity
      AND voucher_discount_amount > 0
    )
  );

ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voucher_redemptions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.vouchers, public.voucher_redemptions
  FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.vouchers, public.voucher_redemptions TO service_role;

CREATE OR REPLACE FUNCTION public.get_voucher_by_code(p_code text)
RETURNS TABLE (
  id uuid,
  discount_percent smallint,
  is_open boolean,
  product_type public.product_type,
  remaining_quantity integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    vouchers.id,
    vouchers.discount_percent,
    vouchers.is_open,
    vouchers.product_type,
    vouchers.quantity - vouchers.quantity_used
  FROM public.vouchers AS vouchers
  WHERE vouchers.code = upper(btrim(p_code))
    AND vouchers.is_active
    AND vouchers.quantity_used < vouchers.quantity
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_voucher_by_code(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_voucher_by_code(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.consume_voucher_for_order(
  p_voucher_id uuid,
  p_order_id uuid
)
RETURNS TABLE (
  quantity_consumed integer,
  discount_amount numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  selected_voucher public.vouchers%ROWTYPE;
  consumed_items integer;
  total_voucher_discount numeric;
BEGIN
  IF auth.role() <> 'service_role' AND (
    auth.uid() IS NULL
    OR NOT EXISTS (
      SELECT 1
      FROM public.orders AS orders
      WHERE orders.id = p_order_id
        AND orders.user_id = auth.uid()
    )
  ) THEN
    RAISE EXCEPTION 'Order not found or not owned by caller'
      USING ERRCODE = '42501';
  END IF;

  SELECT *
  INTO selected_voucher
  FROM public.vouchers AS vouchers
  WHERE vouchers.id = p_voucher_id
    AND vouchers.is_active
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Voucher is no longer available'
      USING ERRCODE = 'P0001';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.orders AS orders
    WHERE orders.id = p_order_id
  ) THEN
    RAISE EXCEPTION 'Order not found'
      USING ERRCODE = 'P0001';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.voucher_redemptions AS redemptions
    WHERE redemptions.voucher_id = p_voucher_id
      AND redemptions.order_id = p_order_id
  ) THEN
    RAISE EXCEPTION 'Voucher has already been applied to this order'
      USING ERRCODE = 'P0001';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.order_items AS discounted_items
    JOIN public.products AS discounted_products
      ON discounted_products.id = discounted_items.product_id
    WHERE discounted_items.order_id = p_order_id
      AND discounted_items.voucher_id = p_voucher_id
      AND (
        discounted_items.unit_price
          <> discounted_items.voucher_original_unit_price
        OR discounted_items.voucher_discount_amount
          <> (
            discounted_items.voucher_original_unit_price
              - round(
                discounted_items.voucher_original_unit_price
                  * (100 - selected_voucher.discount_percent) / 100,
                2
              )
          ) * discounted_items.voucher_quantity
        OR discounted_items.voucher_quantity NOT BETWEEN 1 AND discounted_items.quantity
        OR (
          NOT selected_voucher.is_open
          AND discounted_products.product_type <> selected_voucher.product_type
        )
      )
  ) THEN
    RAISE EXCEPTION 'Voucher discount does not match eligible order items'
      USING ERRCODE = 'P0001';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.order_items AS discounted_items
    JOIN public.products AS discounted_products
      ON discounted_products.id = discounted_items.product_id
    JOIN public.order_items AS full_price_items
      ON full_price_items.order_id = discounted_items.order_id
      AND (
        full_price_items.voucher_id IS NULL
        OR full_price_items.voucher_quantity < full_price_items.quantity
      )
    JOIN public.products AS full_price_products
      ON full_price_products.id = full_price_items.product_id
    WHERE discounted_items.order_id = p_order_id
      AND discounted_items.voucher_id = p_voucher_id
      AND (selected_voucher.is_open
        OR discounted_products.product_type = selected_voucher.product_type)
      AND (selected_voucher.is_open
        OR full_price_products.product_type = selected_voucher.product_type)
      AND full_price_items.unit_price
        > discounted_items.voucher_original_unit_price
  ) THEN
    RAISE EXCEPTION 'Voucher must be applied to the highest-priced eligible items'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT
    COALESCE(sum(order_items.voucher_quantity), 0)::integer,
    COALESCE(sum(order_items.voucher_discount_amount), 0)
  INTO consumed_items, total_voucher_discount
  FROM public.order_items AS order_items
  WHERE order_items.order_id = p_order_id
    AND order_items.voucher_id = p_voucher_id;

  IF consumed_items <= 0 OR total_voucher_discount <= 0 THEN
    RAISE EXCEPTION 'No eligible items were discounted by this voucher'
      USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.vouchers AS vouchers
  SET quantity_used = vouchers.quantity_used + consumed_items
  WHERE vouchers.id = p_voucher_id
    AND vouchers.is_active
    AND vouchers.quantity_used + consumed_items <= vouchers.quantity;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Voucher quantity is no longer available'
      USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.orders AS orders
  SET discount = orders.discount + total_voucher_discount,
      total = orders.total - total_voucher_discount
  WHERE orders.id = p_order_id;

  INSERT INTO public.voucher_redemptions (
    voucher_id,
    order_id,
    quantity,
    discount_amount
  )
  VALUES (
    p_voucher_id,
    p_order_id,
    consumed_items,
    total_voucher_discount
  );

  RETURN QUERY SELECT consumed_items, total_voucher_discount;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_voucher_for_order(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_voucher_for_order(uuid, uuid)
  TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.discard_unredeemed_order(p_order_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  order_user_id uuid;
BEGIN
  SELECT orders.user_id
  INTO order_user_id
  FROM public.orders AS orders
  WHERE orders.id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF auth.role() <> 'service_role' AND (
    auth.uid() IS NULL
    OR order_user_id IS DISTINCT FROM auth.uid()
  ) THEN
    RAISE EXCEPTION 'Order not found or not owned by caller'
      USING ERRCODE = '42501';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.voucher_redemptions AS redemptions
    WHERE redemptions.order_id = p_order_id
  ) THEN
    RAISE EXCEPTION 'A redeemed order cannot be discarded'
      USING ERRCODE = 'P0001';
  END IF;

  DELETE FROM public.order_items
  WHERE order_id = p_order_id;

  DELETE FROM public.orders
  WHERE id = p_order_id;
END;
$$;

REVOKE ALL ON FUNCTION public.discard_unredeemed_order(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.discard_unredeemed_order(uuid)
  TO authenticated, service_role;
