export async function verifyTurnstileToken(
  token?: string | null,
  remoteIp?: string
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true, skipped: true };
  }

  const cleanToken = token?.trim();
  if (!cleanToken) {
    return { ok: false, error: "Please complete the human verification check." };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: cleanToken,
      ...(remoteIp && remoteIp !== "unknown" ? { remoteip: remoteIp } : {}),
    });

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      return { ok: false, error: "Verification service unavailable." };
    }

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, error: "Verification failed. Please try again." };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: "Verification request timed out." };
  }
}
