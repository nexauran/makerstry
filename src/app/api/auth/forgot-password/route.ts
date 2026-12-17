import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { EMAIL_SENDERS, resend } from "@/lib/resend";
import { buildPasswordResetOtpEmail } from "@/lib/email-templates";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { verifyTurnstileToken } from "@/lib/turnstile";

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHash("sha256")
    .update(`${email.toLowerCase().trim()}:${otp}`)
    .digest("hex");
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function findUserIdByEmail(
  supabaseAdmin: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  email: string
): Promise<string | null> {
  // Fast O(1) lookup via profiles table first
  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .ilike("email", email)
    .maybeSingle();
  if (profile?.id) return profile.id as string;

  // Paginated fallback across auth.users
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error || !data?.users?.length) break;
    const match = data.users.find((u) => u.email?.toLowerCase() === email);
    if (match) return match.id;
    if (data.users.length < 200) break;
  }
  return null;
}

const ForgotPasswordSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("send"),
    email: z.string().trim().email().max(180),
    turnstileToken: z.string().trim().max(2048).optional(),
  }),
  z.object({
    action: z.literal("verify"),
    email: z.string().trim().email().max(180),
    otp: z.string().trim().regex(/^\d{6}$/),
    newPassword: z.string().min(8).max(128),
  }),
]);

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const parsed = ForgotPasswordSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid request parameters." },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const email = body.email.toLowerCase();

    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      console.error("Forgot password failed: missing SUPABASE_SERVICE_ROLE_KEY");
      return NextResponse.json(
        { ok: false, error: "Password reset service is temporarily unavailable." },
        { status: 503 }
      );
    }

    if (body.action === "send") {
      const turnstile = await verifyTurnstileToken(body.turnstileToken, ip);
      if (!turnstile.ok) {
        return NextResponse.json(
          { ok: false, error: turnstile.error || "Verification failed." },
          { status: 400 }
        );
      }
      const ipLimit = checkRateLimit(`otp-send:ip:${ip}`, 5, 15 * 60 * 1000);
      if (!ipLimit.allowed) {
        return NextResponse.json(
          { ok: false, error: "Too many OTP requests. Try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(ipLimit.retryAfterSec) },
          }
        );
      }
      const emailLimit = checkRateLimit(`otp-send:email:${email}`, 1, 60 * 1000);
      if (!emailLimit.allowed) {
        return NextResponse.json(
          {
            ok: false,
            error: `Please wait ${emailLimit.retryAfterSec}s before requesting another OTP.`,
          },
          {
            status: 429,
            headers: { "Retry-After": String(emailLimit.retryAfterSec) },
          }
        );
      }

      if (!resend) {
        console.error("Forgot password failed: missing RESEND_API_KEY");
        return NextResponse.json(
          { ok: false, error: "Email delivery service is temporarily unavailable." },
          { status: 503 }
        );
      }

      const otp = String(crypto.randomInt(100000, 1000000));
      const otpHash = hashOtp(email, otp);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      await supabaseAdmin
        .from("password_reset_otps")
        .update({ used: true })
        .eq("email", email)
        .eq("used", false);

      const { error: insertError } = await supabaseAdmin
        .from("password_reset_otps")
        .insert({
          email,
          otp_hash: otpHash,
          expires_at: expiresAt,
          attempts: 0,
        });

      if (insertError) {
        console.error("OTP insert error:", insertError.message);
        return NextResponse.json(
          { ok: false, error: "Could not generate OTP. Please try again." },
          { status: 500 }
        );
      }

      const { error: mailError } = await resend.emails.send({
        from: EMAIL_SENDERS.welcome,
        to: [email],
        subject: `${otp} is your MakersArk password reset code`,
        html: buildPasswordResetOtpEmail(otp),
        text: `Your MakersArk password reset OTP is ${otp}. It expires in 10 minutes.`,
      });

      if (mailError) {
        console.error("OTP email send error:", mailError.message);
        return NextResponse.json(
          { ok: false, error: "Could not send OTP email. Please try again." },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    if (body.action === "verify") {
      const verifyLimit = checkRateLimit(
        `otp-verify:${ip}:${email}`,
        10,
        15 * 60 * 1000
      );
      if (!verifyLimit.allowed) {
        return NextResponse.json(
          { ok: false, error: "Too many verification attempts. Try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(verifyLimit.retryAfterSec) },
          }
        );
      }

      const otp = (body.otp ?? "").trim();
      const newPassword = body.newPassword ?? "";

      if (!/^\d{6}$/.test(otp)) {
        return NextResponse.json(
          { ok: false, error: "Enter a valid 6-digit OTP code." },
          { status: 400 }
        );
      }
      if (newPassword.length < 8) {
        return NextResponse.json(
          { ok: false, error: "New password must be at least 8 characters." },
          { status: 400 }
        );
      }

      const { data: otpRow, error: fetchError } = await supabaseAdmin
        .from("password_reset_otps")
        .select("*")
        .eq("email", email)
        .eq("used", false)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (fetchError || !otpRow) {
        return NextResponse.json(
          { ok: false, error: "No active OTP found. Please request a new code." },
          { status: 400 }
        );
      }

      if (new Date(otpRow.expires_at).getTime() < Date.now()) {
        await supabaseAdmin
          .from("password_reset_otps")
          .update({ used: true })
          .eq("id", otpRow.id);
        return NextResponse.json(
          { ok: false, error: "This OTP has expired. Please request a new one." },
          { status: 400 }
        );
      }

      const currentAttempts = Number(otpRow.attempts ?? 0);
      if (currentAttempts >= 5) {
        await supabaseAdmin
          .from("password_reset_otps")
          .update({ used: true })
          .eq("id", otpRow.id);
        return NextResponse.json(
          {
            ok: false,
            error: "Too many incorrect attempts. Please request a new OTP.",
          },
          { status: 429 }
        );
      }

      if (otpRow.otp_hash !== hashOtp(email, otp)) {
        const nextAttempts = currentAttempts + 1;
        await supabaseAdmin
          .from("password_reset_otps")
          .update({
            attempts: nextAttempts,
            used: nextAttempts >= 5,
          })
          .eq("id", otpRow.id);
        return NextResponse.json(
          { ok: false, error: "Incorrect OTP code. Please check and try again." },
          { status: 400 }
        );
      }

      const targetUserId = await findUserIdByEmail(supabaseAdmin, email);
      if (!targetUserId) {
        return NextResponse.json(
          { ok: false, error: "No MakersArk account found with that email." },
          { status: 404 }
        );
      }

      const { error: updateError } =
        await supabaseAdmin.auth.admin.updateUserById(targetUserId, {
          password: newPassword,
        });

      if (updateError) {
        console.error("Password update error:", updateError.message);
        return NextResponse.json(
          { ok: false, error: "Unable to update password. Please try again." },
          { status: 500 }
        );
      }

      await supabaseAdmin
        .from("password_reset_otps")
        .update({ used: true })
        .eq("id", otpRow.id);

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { ok: false, error: "Invalid action." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to process OTP.",
      },
      { status: 500 }
    );
  }
}
