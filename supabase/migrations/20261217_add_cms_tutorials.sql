-- Dedicated Tutorial Reels table (separate from Spotlight Reels)
CREATE TABLE IF NOT EXISTS public.cms_tutorials (
  id serial PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  tag text NOT NULL DEFAULT 'Tutorial',
  handle text NOT NULL DEFAULT '@makersark.in',
  duration text NOT NULL DEFAULT '0:45',
  image text NOT NULL DEFAULT '/hero/hero-bg-1.jpg',
  video_url text,
  instagram_url text,
  description text NOT NULL DEFAULT '',
  steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  required_product_slugs text[] NOT NULL DEFAULT '{}',
  linked_idea_slugs text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.cms_tutorials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read cms_tutorials" ON public.cms_tutorials;
CREATE POLICY "Public read cms_tutorials"
ON public.cms_tutorials FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins manage cms_tutorials" ON public.cms_tutorials;
CREATE POLICY "Admins manage cms_tutorials"
ON public.cms_tutorials FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users a
    WHERE lower(a.email) = lower(auth.jwt() ->> 'email')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.admin_users a
    WHERE lower(a.email) = lower(auth.jwt() ->> 'email')
  )
);
