ALTER TABLE public.products
  ADD COLUMN discount_percent smallint NOT NULL DEFAULT 0
  CHECK (discount_percent BETWEEN 0 AND 100);
