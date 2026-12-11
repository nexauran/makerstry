# MakersArk Security Checklist

## Automated Protections in Place
- **Secrets & Environment Hygiene:** `.env*` ignored in `.gitignore`; `.env.example` provides placeholders; `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` are strictly server-only.
- **Input Validation:** All API routes (`/api/orders`, `/api/email`, `/api/auth/forgot-password`, `/api/revalidate`) validate payloads with `zod`.
- **Rate Limiting & Lockout:** Sliding-window IP/email rate limiting in `src/lib/rateLimit.ts`; 5-attempt OTP lockout on password resets.
- **Server-Side Checkout Pricing:** `POST /api/orders` computes totals authoritatively from `cms_products` / `catalog.ts` and generates random 8-char hex `order_code`s.
- **Admin & Auth Guards:** `/api/revalidate` requires a valid Supabase Bearer token in `admin_users`; `/api/email` `type: "welcome"` requires a matching authenticated user token.
- **File Upload Restrictions:** `uploadCmsMedia` enforces strict MIME/extension allowlists (`jpg`, `png`, `webp` ≤ 5 MB; `mp4`, `webm` ≤ 25 MB; SVG/HTML blocked).
- **Security Headers:** `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy` configured in `next.config.ts`.

## Manual Actions Required
1. **Tighten Supabase `orders` & `order_items` RLS Policies:** Run the SQL below in **Supabase Dashboard → SQL Editor** once `SUPABASE_SERVICE_ROLE_KEY` is set in Vercel:
   ```sql
   DROP POLICY IF EXISTS "orders_insert_own_or_guest" ON public.orders;
   CREATE POLICY "orders_insert_authenticated_only"
     ON public.orders FOR INSERT
     TO authenticated
     WITH CHECK ((SELECT auth.uid()) = user_id);

   DROP POLICY IF EXISTS "order_items_insert_any" ON public.order_items;
   CREATE POLICY "order_items_insert_own_order"
     ON public.order_items FOR INSERT
     TO authenticated
     WITH CHECK (
       EXISTS (
         SELECT 1 FROM public.orders o
         WHERE o.id = order_items.order_id
           AND o.user_id = (SELECT auth.uid())
       )
     );
   ```
2. **Vercel Environment Variables:** Store `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` as **Sensitive** variables.
3. **Billing & Quota Alerts:** Set monthly spending/usage limits in **Resend** and **Supabase** dashboards.
4. **Domain & OAuth:** Keep **Resend** domain DNS verified and **Supabase → Authentication → URL Configuration** restricted to your production, `localhost:3000`, and authorized mobile dev origins.
5. **Key Rotation:** Rotate `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` immediately if `.env.local` is ever shared.
