-- Verified Buyer Reviews & Craft Photos
CREATE TABLE IF NOT EXISTS public.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id integer NOT NULL,
  user_id uuid NOT NULL,
  reviewer_name text NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text,
  comment text NOT NULL,
  photo_urls text[] NOT NULL DEFAULT '{}',
  verified_purchase boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_product_reviews_product_created
ON public.product_reviews (product_id, created_at DESC);

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read product reviews" ON public.product_reviews;
CREATE POLICY "Public can read product reviews"
ON public.product_reviews
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Users can insert own product reviews" ON public.product_reviews;
CREATE POLICY "Users can insert own product reviews"
ON public.product_reviews
FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own product reviews" ON public.product_reviews;
CREATE POLICY "Users can update own product reviews"
ON public.product_reviews
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own product reviews" ON public.product_reviews;
CREATE POLICY "Users can delete own product reviews"
ON public.product_reviews
FOR DELETE
USING (auth.uid() = user_id);
