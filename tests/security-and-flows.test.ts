import { describe, expect, it } from "vitest";
import { checkRateLimit } from "@/lib/rateLimit";
import { POST as ordersPost } from "@/app/api/orders/route";
import { POST as emailPost } from "@/app/api/email/route";
import { POST as revalidatePost } from "@/app/api/revalidate/route";
import { POST as forgotPasswordPost } from "@/app/api/auth/forgot-password/route";
import { GET as exportGet } from "@/app/api/account/export/route";
import { GET as healthGet } from "@/app/api/health/route";
import { uploadCmsMedia } from "@/components/AdminSectionShell";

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

describe("Auth Enforcement, ACID & Brute-Force Protection", () => {
  it("rejects unauthenticated /api/orders checkout with 401", async () => {
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "2.2.2.1",
      },
      body: JSON.stringify({ items: [{ productId: 1, qty: 1 }] }),
    });
    const res = await ordersPost(req);
    expect(res.status).toBe(401);
  });

  it("enforces 429 rate limit on repeated checkout spam", async () => {
    let lastStatus = 200;
    for (let i = 0; i < 12; i++) {
      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "3.3.3.99",
        },
        body: JSON.stringify({ items: [] }),
      });
      lastStatus = (await ordersPost(req)).status;
    }
    expect(lastStatus).toBe(429);
  });
});

describe("CDN Cache-Control & Upload Validation", () => {
  it("sets Cache-Control no-store on /api/health", async () => {
    const res = await healthGet();
    expect(res.headers.get("cache-control")).toContain("no-store");
  });

  it("rejects SVG/HTML uploads to protect against stored XSS", async () => {
    const svgFile = new File(["<svg onload=alert(1)/>"], "evil.svg", {
      type: "image/svg+xml",
    });
    const result = await uploadCmsMedia(svgFile, "products");
    expect(result).toBeNull();
  });
});
