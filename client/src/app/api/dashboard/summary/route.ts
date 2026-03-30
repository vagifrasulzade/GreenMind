import { NextRequest, NextResponse } from "next/server";
import { getBackendApiBase } from "@/lib/server-api-base";

type OrderLike = { status?: string };
type WishlistLike = { products?: unknown[] };
type NotificationLike = { read?: boolean };

async function fetchJson<T>(url: string, cookie: string): Promise<{ ok: boolean; status: number; data: T | null }> {
  try {
    const res = await fetch(url, {
      headers: cookie ? { cookie } : {},
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as T | null;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 500, data: null };
  }
}

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const base = getBackendApiBase();

  const [ordersRes, notificationsRes, wishlistRes] = await Promise.all([
    fetchJson<OrderLike[]>(`${base}/orders`, cookie),
    fetchJson<NotificationLike[]>(`${base}/notifications`, cookie),
    fetchJson<WishlistLike>(`${base}/wishlist`, cookie),
  ]);

  if ([ordersRes, notificationsRes, wishlistRes].some((res) => res.status === 401)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  if (!ordersRes.ok || !notificationsRes.ok || !wishlistRes.ok) {
    return NextResponse.json({ message: "Could not load dashboard summary" }, { status: 502 });
  }

  const orders = Array.isArray(ordersRes.data) ? ordersRes.data : [];
  const notifications = Array.isArray(notificationsRes.data) ? notificationsRes.data : [];
  const wishlist = wishlistRes.data && typeof wishlistRes.data === "object" ? wishlistRes.data : { products: [] };

  const activeStatuses = new Set(["pending", "paid", "processing", "shipped"]);
  const activeOrders = orders.filter((order) => activeStatuses.has(String(order.status || "").toLowerCase())).length;
  const unreadNotifications = notifications.filter((item) => !item.read).length;

  return NextResponse.json({
    totalOrders: orders.length,
    activeOrders,
    savedItems: Array.isArray(wishlist.products) ? wishlist.products.length : 0,
    notifications: unreadNotifications,
  });
}
