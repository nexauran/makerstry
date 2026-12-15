import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { FEATURED_PRODUCTS } from "@/lib/catalog";
import {
  sendCustomerTelegramUpdate,
  type CustomerOrderStage,
} from "@/lib/telegram";

const NotifySchema = z.object({
  orderCode: z.string().trim().min(3).max(40),
  stage: z.enum([
    "order_received",
    "confirm_stock",
    "payment_info",
    "dispatched",
  ]),
});

export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token || !url || !publishableKey || !serviceKey) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const userClient = createClient(url, publishableKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: userData } = await userClient.auth.getUser(token);
  const email = userData.user?.email;
  if (!email) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const adminDb = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: adminCheck } = await adminDb
    .from("admin_users")
    .select("email")
    .ilike("email", email)
    .maybeSingle();

  if (!adminCheck) {
    return NextResponse.json(
      { ok: false, error: "Admin access required." },
      { status: 403 }
    );
  }

  const parsed = NotifySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const { orderCode, stage } = parsed.data;
  const { data: order, error } = await adminDb
    .from("orders")
    .select("*, order_items(product_id, qty, unit_price)")
    .eq("order_code", orderCode)
    .maybeSingle();

  if (error || !order) {
    return NextResponse.json(
      { ok: false, error: "Order not found." },
      { status: 404 }
    );
  }

  const chatId = order.telegram_chat_id ? String(order.telegram_chat_id) : null;
  if (!chatId) {
    return NextResponse.json({
      ok: true,
      sentToTelegram: false,
      reason: "customer_not_linked",
    });
  }

  const items = Array.isArray(order.order_items)
    ? (order.order_items as Array<{
        product_id: number;
        qty: number;
        unit_price: number;
      }>)
    : [];

  const titleMap = new Map<number, string>();
  for (const p of FEATURED_PRODUCTS) titleMap.set(p.id, p.title);
  if (items.length > 0) {
    const { data: products } = await adminDb
      .from("cms_products")
      .select("id, title")
      .in(
        "id",
        items.map((i) => i.product_id)
      );
    if (products) {
      for (const row of products) {
        titleMap.set(Number(row.id), String(row.title));
      }
    }
  }

  const result = await sendCustomerTelegramUpdate(
    chatId,
    {
      orderCode: String(order.order_code),
      customerName: order.customer_name as string | null,
      customerEmail: order.customer_email as string | null,
      customerPhone: order.customer_phone as string | null,
      shippingAddress: order.shipping_address as string | null,
      destination: order.destination as string | null,
      paymentMethod: order.payment_method as string | null,
      status: order.status as string | null,
      paymentStatus: order.payment_status as string | null,
      totalAmount: Number(order.total_amount),
      items: items.map((i) => ({
        productId: i.product_id,
        title: titleMap.get(i.product_id) ?? `Product #${i.product_id}`,
        qty: i.qty,
        unitPrice: i.unit_price,
      })),
    },
    stage as CustomerOrderStage
  );

  return NextResponse.json({
    ok: true,
    sentToTelegram: result.ok,
  });
}
