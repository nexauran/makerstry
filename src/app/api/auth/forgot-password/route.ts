import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { EMAIL_SENDERS, resend } from "@/lib/resend";
import { buildPasswordResetOtpEmail } from "@/lib/email-templates";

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

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action: "send" | "verify";
      email?: string;
      otp?: string;
      newPassword?: string;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { ok: false, error: "Email address is required." },
        { status: 400 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "SUPABASE_SERVICE_ROLE_KEY is missing in .env.local. Add it to enable OTP password resets.",
        },
        { status: 500 }
      );
    }

    if (body.action === "send") {
      if (!resend) {
        return NextResponse.json(
          { ok: false, error: "RESEND_API_KEY is not configured." },
          { status: 500 }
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
        });

      if (insertError) {
        return NextResponse.json(
          { ok: false, error: insertError.message },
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
        return NextResponse.json(
          { ok: false, error: mailError.message },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    if (body.action === "verify") {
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
        return NextResponse.json(
          { ok: false, error: "This OTP has expired. Please request a new one." },
          { status: 400 }
        );
      }

      if (otpRow.otp_hash !== hashOtp(email, otp)) {
        return NextResponse.json(
          { ok: false, error: "Incorrect OTP code. Please check and try again." },
          { status: 400 }
        );
      }

      const { data: usersData, error: listError } =
        await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
      if (listError) {
        return NextResponse.json(
          { ok: false, error: listError.message },
          { status: 500 }
        );
      }

      const targetUser = usersData.users.find(
        (u) => u.email?.toLowerCase() === email
      );
      if (!targetUser) {
        return NextResponse.json(
          { ok: false, error: "No MakersArk account found with that email." },
          { status: 404 }
        );
      }

      const { error: updateError } =
        await supabaseAdmin.auth.admin.updateUserById(targetUser.id, {
          password: newPassword,
        });

      if (updateError) {
        return NextResponse.json(
          { ok: false, error: updateError.message },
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
