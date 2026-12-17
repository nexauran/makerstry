import { describe, expect, it, vi } from "vitest";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { POST as ordersPost } from "@/app/api/orders/route";
import { POST as emailPost } from "@/app/api/email/route";
import { POST as revalidatePost } from "@/app/api/revalidate/route";
import { POST as forgotPasswordPost } from "@/app/api/auth/forgot-password/route";
import { GET as exportGet } from "@/app/api/account/export/route";
import { GET as healthGet } from "@/app/api/health/route";
import { uploadCmsMedia } from "@/components/AdminSectionShell";
import { buildOrderReceivedMessage, buildWaLink } from "@/lib/whatsapp-templates";
import { sendCustomerTelegramUpdate, sendTelegramOrderAlert } from "@/lib/telegram";
import { POST as telegramWebhookPost } from "@/app/api/telegram/webhook/route";
import { GET as dailyDigestGet } from "@/app/api/cron/daily-digest/route";
import { POST as adminNotifyPost } from "@/app/api/admin/orders/notify/route";
import { GET as reviewsGet, POST as reviewsPost } from "@/app/api/reviews/route";
import { POST as reviewsUploadPost } from "@/app/api/reviews/upload/route";
import { POST as accountDeletePost } from "@/app/api/account/delete/route";
import { POST as feedbackPost } from "@/app/api/feedback/route";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { calculateShippingQuote, haversineDistanceKm } from "@/lib/shipping";
import { GET as shippingQuoteGet } from "@/app/api/shipping/quote/route";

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

describe("WhatsApp Templates & Telegram Order Alerts", () => {
  it("builds a valid wa.me link and Order Received template", () => {
    const msg = buildOrderReceivedMessage({
      order_code: "MA-1001",
      customer_name: "Aria",
      total_amount: 649,
      payment_method: "upi",
      order_items: [{ product_id: 1, qty: 1, unit_price: 649, title: "Clay Mug" }],
    });
    expect(msg).toContain("MAKERSARK STUDIO · KANNUR");
    expect(msg).toContain("#MA-1001");
    expect(msg).toContain("Clay Mug × 1");

    const link = buildWaLink("9495217987", msg);
    expect(link.startsWith("https://wa.me/919495217987?text=")).toBe(true);
  });

  it("skips Telegram alert cleanly when credentials are not configured", async () => {
    const prevToken = process.env.TELEGRAM_BOT_TOKEN;
    const prevChat = process.env.TELEGRAM_CHAT_ID;
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;

    const result = await sendTelegramOrderAlert({
      orderCode: "MA-1002",
      totalAmount: 500,
      items: [],
    });
    expect(result).toEqual({ ok: false, skipped: true });

    if (prevToken !== undefined) process.env.TELEGRAM_BOT_TOKEN = prevToken;
    if (prevChat !== undefined) process.env.TELEGRAM_CHAT_ID = prevChat;
  });

  it("sends Telegram alert with inline WhatsApp action buttons when configured", async () => {
    const prevToken = process.env.TELEGRAM_BOT_TOKEN;
    const prevChat = process.env.TELEGRAM_CHAT_ID;
    process.env.TELEGRAM_BOT_TOKEN = "test-bot-token";
    process.env.TELEGRAM_CHAT_ID = "123456";

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const result = await sendTelegramOrderAlert({
      orderCode: "MA-1003",
      customerName: "Aarav <Test>",
      customerPhone: "9876543210",
      paymentMethod: "upi",
      totalAmount: 1200,
      items: [{ productId: 2, title: "Brass & Clay Lamp", qty: 2, unitPrice: 600 }],
    });

    expect(result).toEqual({ ok: true });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.telegram.org/bottest-bot-token/sendMessage");
    const parsedBody = JSON.parse(String(init.body));
    expect(parsedBody.text).toContain("Aarav &lt;Test&gt;");
    expect(parsedBody.reply_markup.inline_keyboard).toHaveLength(5);
    expect(parsedBody.reply_markup.inline_keyboard[0][0].url).toContain("https://wa.me/919876543210?text=");

    fetchSpy.mockRestore();
    if (prevToken !== undefined) process.env.TELEGRAM_BOT_TOKEN = prevToken;
    else delete process.env.TELEGRAM_BOT_TOKEN;
    if (prevChat !== undefined) process.env.TELEGRAM_CHAT_ID = prevChat;
    else delete process.env.TELEGRAM_CHAT_ID;
  });

  it("rejects Telegram webhook with invalid secret token", async () => {
    const prevSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    process.env.TELEGRAM_WEBHOOK_SECRET = "super-secret";

    const req = new Request("http://localhost/api/telegram/webhook", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-telegram-bot-api-secret-token": "wrong-secret",
      },
      body: JSON.stringify({ message: { chat: { id: 123 }, text: "/today" } }),
    });
    const res = await telegramWebhookPost(req);
    expect(res.status).toBe(401);

    if (prevSecret !== undefined) process.env.TELEGRAM_WEBHOOK_SECRET = prevSecret;
    else delete process.env.TELEGRAM_WEBHOOK_SECRET;
  });

  it("ignores Telegram webhook messages from non-owner chat IDs", async () => {
    const prevSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    const prevChat = process.env.TELEGRAM_CHAT_ID;
    process.env.TELEGRAM_WEBHOOK_SECRET = "test-webhook-secret";
    process.env.TELEGRAM_CHAT_ID = "6750988449";

    const req = new Request("http://localhost/api/telegram/webhook", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-telegram-bot-api-secret-token": "test-webhook-secret",
      },
      body: JSON.stringify({ message: { chat: { id: 9999999 }, text: "/pending" } }),
    });
    const res = await telegramWebhookPost(req);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data).toEqual({ ok: true, ignored: true });

    if (prevSecret !== undefined) process.env.TELEGRAM_WEBHOOK_SECRET = prevSecret;
    else delete process.env.TELEGRAM_WEBHOOK_SECRET;
    if (prevChat !== undefined) process.env.TELEGRAM_CHAT_ID = prevChat;
    else delete process.env.TELEGRAM_CHAT_ID;
  });

  it("fails closed on Telegram webhook and daily cron when secrets are unset", async () => {
    const prevSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    const prevCron = process.env.CRON_SECRET;
    delete process.env.TELEGRAM_WEBHOOK_SECRET;
    delete process.env.CRON_SECRET;

    const tgRes = await telegramWebhookPost(
      new Request("http://localhost/api/telegram/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: { chat: { id: 6750988449 }, text: "/today" } }),
      })
    );
    expect(tgRes.status).toBe(401);

    const cronRes = await dailyDigestGet(
      new Request("http://localhost/api/cron/daily-digest")
    );
    expect(cronRes.status).toBe(401);

    if (prevSecret !== undefined) process.env.TELEGRAM_WEBHOOK_SECRET = prevSecret;
    if (prevCron !== undefined) process.env.CRON_SECRET = prevCron;
  });

  it("rejects daily digest cron requests without valid CRON_SECRET", async () => {
    const prevCron = process.env.CRON_SECRET;
    process.env.CRON_SECRET = "cron-secret-123";

    const req = new Request("http://localhost/api/cron/daily-digest", {
      headers: { authorization: "Bearer wrong" },
    });
    const res = await dailyDigestGet(req);
    expect(res.status).toBe(401);

    if (prevCron !== undefined) process.env.CRON_SECRET = prevCron;
    else delete process.env.CRON_SECRET;
  });

  it("rejects unauthenticated /api/admin/orders/notify requests with 401", async () => {
    const req = new Request("http://localhost/api/admin/orders/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderCode: "MA-1001", stage: "order_received" }),
    });
    const res = await adminNotifyPost(req);
    expect(res.status).toBe(401);
  });

  it("sends customer Telegram confirm_stock update with Confirm Order button", async () => {
    const prevToken = process.env.TELEGRAM_BOT_TOKEN;
    const prevChat = process.env.TELEGRAM_CHAT_ID;
    process.env.TELEGRAM_BOT_TOKEN = "test-bot-token";
    process.env.TELEGRAM_CHAT_ID = "123456";

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const result = await sendCustomerTelegramUpdate(
      "99887766",
      {
        orderCode: "MA-2001",
        customerName: "Riya",
        paymentMethod: "upi",
        totalAmount: 799,
        items: [{ productId: 1, title: "Terracotta Vase", qty: 1, unitPrice: 799 }],
      },
      "confirm_stock"
    );

    expect(result).toEqual({ ok: true });
    const [, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body));
    expect(body.chat_id).toBe("99887766");
    expect(body.text).toContain("Stock Verified & Ready");
    expect(body.reply_markup.inline_keyboard[0][0].callback_data).toBe("cust:confirm:MA-2001");

    fetchSpy.mockRestore();
    if (prevToken !== undefined) process.env.TELEGRAM_BOT_TOKEN = prevToken;
    else delete process.env.TELEGRAM_BOT_TOKEN;
    if (prevChat !== undefined) process.env.TELEGRAM_CHAT_ID = prevChat;
    else delete process.env.TELEGRAM_CHAT_ID;
  });
});

describe("Verified Buyer Reviews & Craft Photos", () => {
  it("rejects invalid productId on GET /api/reviews with 400", async () => {
    const req = new Request("http://localhost/api/reviews?productId=abc");
    const res = await reviewsGet(req);
    expect(res.status).toBe(400);
  });

  it("rejects unauthenticated POST /api/reviews with 401", async () => {
    const req = new Request("http://localhost/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: 1, rating: 5, comment: "Amazing!" }),
    });
    const res = await reviewsPost(req);
    expect(res.status).toBe(401);
  });

  it("rejects unauthenticated POST /api/reviews/upload with 401", async () => {
    const req = new Request("http://localhost/api/reviews/upload", {
      method: "POST",
    });
    const res = await reviewsUploadPost(req);
    expect(res.status).toBe(401);
  });
});

describe("Account Deletion & Beta Feedback", () => {
  it("rejects unauthenticated POST /api/account/delete with 401", async () => {
    const req = new Request("http://localhost/api/account/delete", {
      method: "POST",
    });
    const res = await accountDeletePost(req);
    expect(res.status).toBe(401);
  });

  it("rejects invalid short feedback on POST /api/feedback with 400", async () => {
    const req = new Request("http://localhost/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: "bug", message: "hi" }),
    });
    const res = await feedbackPost(req);
    expect(res.status).toBe(400);
  });
});

describe("Cloudflare Integration (Turnstile, R2 & Real IP)", () => {
  it("reads cf-connecting-ip first in getClientIp", () => {
    const req = new Request("http://localhost/api/orders", {
      headers: {
        "cf-connecting-ip": "203.0.113.42",
        "x-forwarded-for": "10.0.0.1",
      },
    });
    expect(getClientIp(req)).toBe("203.0.113.42");
  });

  it("skips Turnstile verification when secret is unset and enforces when set", async () => {
    const prevSecret = process.env.TURNSTILE_SECRET_KEY;
    delete process.env.TURNSTILE_SECRET_KEY;
    expect(await verifyTurnstileToken(null)).toEqual({ ok: true, skipped: true });

    process.env.TURNSTILE_SECRET_KEY = "test-turnstile-secret";
    const missingRes = await verifyTurnstileToken("");
    expect(missingRes.ok).toBe(false);

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true }), { status: 200 }));
    const validRes = await verifyTurnstileToken("cf-token-abc", "203.0.113.42");
    expect(validRes).toEqual({ ok: true });
    fetchSpy.mockRestore();

    if (prevSecret !== undefined) process.env.TURNSTILE_SECRET_KEY = prevSecret;
    else delete process.env.TURNSTILE_SECRET_KEY;
  });
});

describe("Distance-Based Shipping Calculator", () => {
  it("computes accurate Haversine distance from Kannur to New Delhi", () => {
    const km = haversineDistanceKm(11.8745, 75.3704, 28.6139, 77.209);
    expect(km).toBeGreaterThan(1800);
    expect(km).toBeLessThan(2000);
  });

  it("varies shipping rate by distance from Kannur and waives over ₹999", async () => {
    // Mock external geocoding so test is deterministic offline/in sandbox
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("offline"));

    const kannurQuote = await calculateShippingQuote({
      pincode: "670001",
      subtotal: 500,
    });
    const delhiQuote = await calculateShippingQuote({
      pincode: "110001",
      subtotal: 500,
    });
    const freeQuote = await calculateShippingQuote({
      pincode: "110001",
      subtotal: 1200,
    });

    expect(kannurQuote.shippingFee).toBe(39);
    expect(delhiQuote.shippingFee).toBe(129);
    expect(delhiQuote.distanceKm).toBeGreaterThan(kannurQuote.distanceKm);
    expect(freeQuote.shippingFee).toBe(0);

    fetchSpy.mockRestore();
  });

  it("rejects invalid pincode on GET /api/shipping/quote with 400", async () => {
    const req = new Request("http://localhost/api/shipping/quote?pincode=123&subtotal=500");
    const res = await shippingQuoteGet(req);
    expect(res.status).toBe(400);
  });
});
