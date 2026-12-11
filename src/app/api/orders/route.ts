import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { FEATURED_PRODUCTS } from "@/lib/catalog";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { EMAIL_SENDERS, STUDIO_INBOX, resend } from "@/lib/resend";
import {
  buildOrderAdminEmail,
  buildOrderCustomerEmail,
} from "@/lib/email-templates";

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
  destination: z.string().trim().max(120).optional(),
});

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

    const authHeader = req.headers.get("authorization");
    const accessToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : undefined;

    const db = getServerSupabase(accessToken);
    let userId: string | null = null;
    let customerName = (body.customerName ?? "").trim() || null;
    let customerEmail = (body.customerEmail ?? "").trim() || null;

    if (db && accessToken) {
      const { data: userData } = await db.auth.getUser(accessToken);
      if (userData.user) {
        userId = userData.user.id;
        customerEmail = userData.user.email ?? customerEmail;
        customerName =
          (userData.user.user_metadata?.full_name as string | undefined) ||
          customerName;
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
    const shipping = subtotal >= 999 ? 0 : 79;
    const totalAmount = subtotal + shipping;
    const orderCode = `MA-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    if (db) {
      const { data: orderRow, error: orderError } = await db
        .from("orders")
        .insert({
          order_code: orderCode,
          user_id: userId,
          customer_name: customerName,
          customer_email: customerEmail,
          destination: (body.destination ?? "India").slice(0, 120),
          status: "order_placed",
          total_amount: totalAmount,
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
        console.error("Order items insert error:", itemsError.message);
      }
    }

    if (resend) {
      const emailItems = resolvedItems.map((i) => ({
        title: i.title,
        qty: i.qty,
        price: i.unitPrice,
      }));
      const sends = [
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
        }),
      ];

      if (customerEmail) {
        sends.push(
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

      await Promise.allSettled(sends);
    }

    return NextResponse.json({
      ok: true,
      orderCode,
      totalAmount,
    });
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to process checkout." },
      { status: 500 }
    );
  }
}
