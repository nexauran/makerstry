import { describe, expect, it } from "vitest";
import { checkRateLimit } from "@/lib/rateLimit";
import { POST as ordersPost } from "@/app/api/orders/route";
import { POST as emailPost } from "@/app/api/email/route";
import { POST as revalidatePost } from "@/app/api/revalidate/route";
import { POST as forgotPasswordPost } from "@/app/api/auth/forgot-password/route";
import { GET as exportGet } from "@/app/api/account/export/route";

describe("Rate Limiting", () => {
  it("allows up to limit and blocks excess requests with Retry-After", () => {
    const key = `test-bucket-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });
});

describe("Permissions & Auth Guards", () => {
  it("rejects unauthenticated /api/revalidate calls with 401", async () => {
    const req = new Request("http://localhost:3000/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "1.1.1.1" },
      body: JSON.stringify({ paths: ["/shop"] }),
    });
    const res = await revalidatePost(req);
    expect(res.status).toBe(401);
  });

  it("rejects unauthenticated /api/account/export calls with 401", async () => {
    const req = new Request("http://localhost:3000/api/account/export", {
      method: "GET",
      headers: { "x-forwarded-for": "1.1.1.2" },
    });
    const res = await exportGet(req);
    expect(res.status).toBe(401);
  });

  it("rejects unauthenticated welcome emails on /api/email with 401", async () => {
    const req = new Request("http://localhost:3000/api/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "1.1.1.3" },
      body: JSON.stringify({
        type: "welcome",
        name: "Test Maker",
        email: "test-unauth@example.com",
      }),
    });
    const res = await emailPost(req);
    expect(res.status).toBe(401);
  });
});

describe("Orders & Server-Side Pricing Validation", () => {
  it("rejects empty or invalid cart payloads with 400", async () => {
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "1.1.1.4" },
      body: JSON.stringify({ items: [] }),
    });
    const res = await ordersPost(req);
    expect(res.status).toBe(400);
  });

  it("rejects tampered quantities (> 50) with 400", async () => {
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "1.1.1.5" },
      body: JSON.stringify({ items: [{ productId: 1, qty: 999 }] }),
    });
    const res = await ordersPost(req);
    expect(res.status).toBe(400);
  });
});

describe("Auth OTP Input Validation", () => {
  it("rejects invalid OTP format on verify with 400", async () => {
    const req = new Request("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "1.1.1.6" },
      body: JSON.stringify({
        action: "verify",
        email: "maker@example.com",
        otp: "abc",
        newPassword: "StrongPassword123",
      }),
    });
    const res = await forgotPasswordPost(req);
    expect(res.status).toBe(400);
  });
});
