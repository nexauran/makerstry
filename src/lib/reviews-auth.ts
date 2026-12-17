import type { SupabaseClient } from "@supabase/supabase-js";

export async function hasUserPurchasedProduct(
  db: SupabaseClient,
  userId: string,
  productId: number
): Promise<boolean> {
  const { data: userOrders } = await db
    .from("orders")
    .select("id, status, order_items(product_id)")
    .eq("user_id", userId)
    .neq("status", "cancelled");

  if (!Array.isArray(userOrders)) return false;

  return userOrders.some((ord) => {
    const items = Array.isArray(ord.order_items)
      ? (ord.order_items as Array<{ product_id: number }>)
      : [];
    return items.some((it) => Number(it.product_id) === productId);
  });
}
