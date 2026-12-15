-- Complete Row Level Security (RLS) hardening for all MakersArk tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_saved_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_reels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_otps ENABLE ROW LEVEL SECURITY;

-- Private per-user tables
DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users read own orders" ON public.orders;
CREATE POLICY "Users read own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users read own order items" ON public.order_items;
CREATE POLICY "Users read own order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users manage own cart items" ON public.user_cart_items;
CREATE POLICY "Users manage own cart items" ON public.user_cart_items
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own saved items" ON public.user_saved_items;
CREATE POLICY "Users manage own saved items" ON public.user_saved_items
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Public read-only catalog tables
DROP POLICY IF EXISTS "Public read cms_products" ON public.cms_products;
CREATE POLICY "Public read cms_products" ON public.cms_products FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read cms_ideas" ON public.cms_ideas;
CREATE POLICY "Public read cms_ideas" ON public.cms_ideas FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read cms_reels" ON public.cms_reels;
CREATE POLICY "Public read cms_reels" ON public.cms_reels FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read cms_categories" ON public.cms_categories;
CREATE POLICY "Public read cms_categories" ON public.cms_categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read cms_badges" ON public.cms_badges;
CREATE POLICY "Public read cms_badges" ON public.cms_badges FOR SELECT USING (true);

-- Admin allowlist self-check
DROP POLICY IF EXISTS "Users check own admin status" ON public.admin_users;
CREATE POLICY "Users check own admin status" ON public.admin_users
  FOR SELECT USING (lower(email) = lower(auth.jwt() ->> 'email'));
