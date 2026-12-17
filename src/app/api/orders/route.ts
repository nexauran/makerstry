import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { FEATURED_PRODUCTS } from "@/lib/catalog";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { calculateShippingQuote } from "@/lib/shipping";
import { EMAIL_SENDERS, STUDIO_INBOX, resend } from "@/lib/resend";
import {
  buildOrderAdminEmail,
  buildOrderCustomerEmail,
} from "@/lib/email-templates";
import {
  sendCustomerTelegramUpdate,
  sendTelegramErrorAlert,
  sendTelegramOrderAlert,
} from "@/lib/telegram";

function getServerSupabase(accessToken?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

  if (!url) return null;
  if (serviceKey) {
    return createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  if (!publishableKey) return null;
  return createClient(url, publishableKey, {
    global: accessToken
      ? { headers: { Authorization: `Bearer ${accessToken}` } }
      : undefined,
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

const OrderRequestSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        qty: z.number().int().min(1).max(50),
      })
    )
    .min(1)
    .max(50),
  customerName: z.string().trim().max(120).optional(),
  customerEmail: z.string().trim().email().max(180).optional(),
  customerPhone: z.string().trim().min(7).max(20).optional(),
  shippingAddress: z.string().trim().min(5).max(300).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  pincode: z.string().trim().min(4).max(12).optional(),
  destination: z.string().trim().max(120).optional(),
  paymentMethod: z.enum(["cod", "upi", "card"]).optional(),
  idempotencyKey: z.string().trim().min(8).max(80).optional(),
});

const processedIdempotencyKeys = new Map<
  string,
  { orderCode: string; totalAmount: number; expiresAt: number }
>();

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`orders:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many checkout attempts. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
      );
    }

    const parsed = OrderRequestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Your cart is empty or contains invalid items." },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const validItems = body.items;
    const idempotencyKey =
      req.headers.get("idempotency-key")?.trim() || body.idempotencyKey;

    const authHeader = req.headers.get("authorization");
    const accessToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : undefined;

    if (!accessToken) {
      return NextResponse.json(
        { ok: false, error: "Please sign in to place an order." },
        { status: 401 }
      );
    }

    const db = getServerSupabase(accessToken);
    if (!db) {
      return NextResponse.json(
        { ok: false, error: "Order service is temporarily unavailable." },
        { status: 503 }
      );
    }

    const { data: userData, error: authErr } = await db.auth.getUser(accessToken);
    if (authErr || !userData.user) {
      return NextResponse.json(
        { ok: false, error: "Your session has expired. Please sign in again." },
        { status: 401 }
      );
    }

    const userId = userData.user.id;
    const customerEmail = userData.user.email ?? (body.customerEmail ?? "").trim();
    const customerName =
      (userData.user.user_metadata?.full_name as string | undefined) ||
      (body.customerName ?? "").trim() ||
      null;

    const scopedIdempotencyKey = idempotencyKey
      ? `${userId}:${idempotencyKey}`
      : undefined;

    if (idempotencyKey && scopedIdempotencyKey) {
      if (db) {
        const { data: existingOrder } = await db
          .from("orders")
          .select("order_code, total_amount")
          .eq("user_id", userId)
          .eq("idempotency_key", idempotencyKey)
          .maybeSingle();
        if (existingOrder) {
          return NextResponse.json({
            ok: true,
            orderCode: existingOrder.order_code,
            totalAmount: existingOrder.total_amount,
            deduplicated: true,
          });
        }
      }
      const cached = processedIdempotencyKeys.get(scopedIdempotencyKey);
      if (cached && cached.expiresAt > Date.now()) {
        return NextResponse.json({
          ok: true,
          orderCode: cached.orderCode,
          totalAmount: cached.totalAmount,
          deduplicated: true,
        });
      }
    }
    // Authoritative server-side price lookup (never trust client totals)
    const priceMap = new Map<number, { title: string; price: number }>();
    for (const p of FEATURED_PRODUCTS) {
      priceMap.set(p.id, { title: p.title, price: p.price });
    }

    if (db) {
      const ids = validItems.map((i) => i.productId);
      const { data: dbProducts } = await db
        .from("cms_products")
        .select("id, title, price")
        .in("id", ids);
      if (dbProducts) {
        for (const row of dbProducts) {
          priceMap.set(row.id as number, {
            title: row.title as string,
            price: Number(row.price),
          });
        }
      }
    }

    const resolvedItems = validItems
      .map((item) => {
        const prod = priceMap.get(item.productId);
        if (!prod) return null;
        return {
          productId: item.productId,
          title: prod.title,
          qty: item.qty,
          unitPrice: prod.price,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (resolvedItems.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Selected products could not be verified." },
        { status: 400 }
      );
    }

    const subtotal = resolvedItems.reduce(
      (sum, item) => sum + item.unitPrice * item.qty,
      0
    );
    const paymentMethod = body.paymentMethod ?? "cod";
    const shippingQuote = await calculateShippingQuote({
      pincode: body.pincode,
      subtotal,
      paymentMethod,
    });
    const shipping = shippingQuote.shippingFee;
    const totalAmount = subtotal + shipping;
    const orderCode = `MA-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    const resolvedDestination =
      body.city && body.pincode
        ? `${body.city}, ${body.pincode}`
        : body.city || body.destination || "India";

    const paymentStatus =
      paymentMethod === "cod" ? "pending" : "awaiting_payment";

    let linkedTelegramChatId: string | null = null;
    if (db && userId) {
      const { data: prevTgOrder } = await db
        .from("orders")
        .select("telegram_chat_id")
        .eq("user_id", userId)
        .not("telegram_chat_id", "is", null)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (prevTgOrder?.telegram_chat_id) {
        linkedTelegramChatId = String(prevTgOrder.telegram_chat_id);
      }
    }

    if (db) {
      const { data: orderRow, error: orderError } = await db
        .from("orders")
        .insert({
          order_code: orderCode,
          user_id: userId,
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: body.customerPhone ?? null,
          shipping_address: body.shippingAddress ?? null,
          city: body.city ?? null,
          pincode: body.pincode ?? null,
          destination: resolvedDestination.slice(0, 120),
          payment_method: paymentMethod,
          payment_status: paymentStatus,
          status: "order_placed",
          total_amount: totalAmount,
          ...(linkedTelegramChatId ? { telegram_chat_id: linkedTelegramChatId } : {}),
          ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
        })
        .select("id")
        .single();

      if (orderError || !orderRow) {
        console.error("Order insert error:", orderError?.message);
        return NextResponse.json(
          { ok: false, error: "Failed to place order. Please try again." },
          { status: 500 }
        );
      }

      const { error: itemsError } = await db.from("order_items").insert(
        resolvedItems.map((item) => ({
          order_id: orderRow.id,
          product_id: item.productId,
          qty: item.qty,
          unit_price: item.unitPrice,
        }))
      );

      if (itemsError) {
        console.error("Order items insert error, rolling back order:", itemsError.message);
        await db.from("orders").delete().eq("id", orderRow.id);
        return NextResponse.json(
          { ok: false, error: "Failed to record order items. Order rolled back." },
          { status: 500 }
        );
      }
    }

    if (scopedIdempotencyKey) {
      processedIdempotencyKeys.set(scopedIdempotencyKey, {
        orderCode,
        totalAmount,
        expiresAt: Date.now() + 10 * 60 * 1000,
      });
    }

    const orderAlertPayload = {
      orderCode,
      customerName,
      customerEmail,
      customerPhone: body.customerPhone ?? null,
      shippingAddress: body.shippingAddress ?? null,
      destination: resolvedDestination.slice(0, 120),
      paymentMethod,
      status: "order_placed",
      paymentStatus,
      totalAmount,
      items: resolvedItems.map((i) => ({
        productId: i.productId,
        title: i.title,
        qty: i.qty,
        unitPrice: i.unitPrice,
      })),
    };

    const notifications: Promise<unknown>[] = [
      sendTelegramOrderAlert(orderAlertPayload),
    ];

    if (linkedTelegramChatId) {
      notifications.push(
        sendCustomerTelegramUpdate(
          linkedTelegramChatId,
          orderAlertPayload,
          "order_received"
        )
      );
    }

    if (resend) {
      const emailItems = resolvedItems.map((i) => ({
        title: i.title,
        qty: i.qty,
        price: i.unitPrice,
      }));
      notifications.push(
        resend.emails.send({
          from: EMAIL_SENDERS.order,
          to: [STUDIO_INBOX],
          replyTo: customerEmail || undefined,
          subject: `[New Order #${orderCode}] ₹${totalAmount}`,
          html: buildOrderAdminEmail({
            orderCode,
            name: customerName || undefined,
            email: customerEmail || undefined,
            total: totalAmount,
            items: emailItems,
          }),
          text: `New order #${orderCode} · ₹${totalAmount}`,
        })
      );

      if (customerEmail) {
        notifications.push(
          resend.emails.send({
            from: EMAIL_SENDERS.order,
            to: [customerEmail],
            subject: `MakersArk Order #${orderCode} Confirmed`,
            html: buildOrderCustomerEmail({
              orderCode,
              name: customerName || undefined,
              total: totalAmount,
              items: emailItems,
            }),
            text: `Thank you for your MakersArk order #${orderCode} (₹${totalAmount}).`,
          })
        );
      }
    }

    await Promise.allSettled(notifications);

    return NextResponse.json({
      ok: true,
      orderCode,
      totalAmount,
    });
  } catch (err) {
    console.error("Order creation error:", err);
    void sendTelegramErrorAlert({
      source: "/api/orders",
      message: err instanceof Error ? err.message : "Unknown checkout error",
    });
    return NextResponse.json(
      { ok: false, error: "Failed to process checkout." },
      { status: 500 }
    );
  }
}
