ALTER TABLE public.cart_items
  ALTER COLUMN user_id DROP NOT NULL,
  ADD COLUMN guest_cart_id uuid;

ALTER TABLE public.cart_items
  ADD CONSTRAINT cart_items_exactly_one_owner_check
  CHECK (
    (user_id IS NOT NULL AND guest_cart_id IS NULL)
    OR (user_id IS NULL AND guest_cart_id IS NOT NULL)
  );

CREATE UNIQUE INDEX cart_items_guest_variant_id_key
  ON public.cart_items (guest_cart_id, variant_id)
  WHERE guest_cart_id IS NOT NULL AND variant_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.merge_guest_cart_into_user(
  p_guest_cart_id uuid,
  p_user_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.cart_items (
    user_id,
    guest_cart_id,
    product_id,
    variant_id,
    quantity,
    waist_size
  )
  SELECT
    p_user_id,
    NULL,
    guest.product_id,
    guest.variant_id,
    guest.quantity,
    guest.waist_size
  FROM public.cart_items AS guest
  WHERE guest.guest_cart_id = p_guest_cart_id
    AND guest.variant_id IS NOT NULL
  ON CONFLICT (user_id, variant_id)
    WHERE variant_id IS NOT NULL
  DO UPDATE
    SET quantity = CASE
      WHEN (
        SELECT variants.stock
        FROM public.product_variants AS variants
        WHERE variants.id = EXCLUDED.variant_id
      ) > 0
      THEN LEAST(
        public.cart_items.quantity + EXCLUDED.quantity,
        (
          SELECT variants.stock
          FROM public.product_variants AS variants
          WHERE variants.id = EXCLUDED.variant_id
        )
      )
      ELSE public.cart_items.quantity
    END,
    updated_at = now();

  DELETE FROM public.cart_items
  WHERE guest_cart_id = p_guest_cart_id;
END;
$$;

REVOKE ALL ON FUNCTION public.merge_guest_cart_into_user(uuid, uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.merge_guest_cart_into_user(uuid, uuid)
  TO service_role;
