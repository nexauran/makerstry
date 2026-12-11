# MakersArk Production Operations Runbook

## 1. Health & Readiness
- **Health endpoint:** `GET /api/health`
  - `200 OK`: Supabase reachable (`checks.supabase === "ok"`).
  - `503 Service Unavailable`: Supabase degraded or unconfigured.
- **Recommended monitor:** Point Vercel Monitoring / UptimeRobot at `https://makersark.in/api/health` every 5 minutes.

## 2. Rollback Procedure
1. Open **Vercel Dashboard → Deployments**.
2. Locate the previous healthy deployment on `main`.
3. Click **⋯ → Instant Rollback** (restores production traffic in < 30s).
4. For database schema rollbacks, inspect applied migrations in Supabase Dashboard → **Database → Migrations**.

## 3. Common Incident Playbooks
### A. Emails (OTP, Orders, Welcome) Not Sending
1. Check `GET /api/health` → verify `checks.resend === "configured"`.
2. Verify `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in Vercel Environment Variables.
3. Check **Resend Dashboard → Emails / Logs** for domain verification or rate-limit errors.
4. For OTP password reset (`/api/auth/forgot-password`), verify `SUPABASE_SERVICE_ROLE_KEY` is set in Vercel.

### B. Google OAuth Login Failing
1. Verify **Supabase → Authentication → Providers → Google** is enabled with matching Client ID & Secret.
2. Verify **Google Cloud Console** Authorized Redirect URI is `https://ogrvuroqtckbqabasdbz.supabase.co/auth/v1/callback`.
3. Verify **Supabase → Authentication → URL Configuration → Redirect URLs** includes `https://makersark.in/auth/callback`.

### C. Checkout / Order Errors
1. Checkout runs server-side via `POST /api/orders` (computes prices from `cms_products`).
2. Check **Vercel Function Logs** for `/api/orders` and **Supabase Logs** for `orders` / `order_items` inserts.

## 4. Key Rotation
- **Supabase Secret Key (`SUPABASE_SERVICE_ROLE_KEY`):** Rotate in Supabase → Settings → API Keys, update Vercel **Sensitive** env var, and redeploy.
- **Resend API Key (`RESEND_API_KEY`):** Create new key in Resend, update Vercel **Sensitive** env var, redeploy, then revoke old key.
