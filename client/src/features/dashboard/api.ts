export type DashboardSummary = {
  totalOrders: number;
  activeOrders: number;
  savedItems: number;
  notifications: number;
};

export type DashboardRecentOrder = {
  id: string;
  status: string;
  total: number;
  date: string;
};

export type DashboardRecentNotification = {
  _id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

type BackendOrder = {
  _id: string;
  status?: string;
  total?: number;
  createdAt?: string;
};

type BackendNotification = {
  _id: string;
  title?: string;
  message?: string;
  read?: boolean;
  createdAt?: string;
};

function toTitleCase(value: string): string {
  if (!value) return "Unknown";
  return value
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function formatDate(iso?: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path, { credentials: "include", cache: "no-store" });
  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(payload.message || "Request failed");
  }
  return (await res.json()) as T;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  return getJson<DashboardSummary>("/api/dashboard/summary");
}

export async function getRecentOrders(): Promise<DashboardRecentOrder[]> {
  const data = await getJson<BackendOrder[]>("/api/orders/recent");
  return (Array.isArray(data) ? data : []).map((order) => ({
    id: order._id,
    status: toTitleCase(String(order.status || "")),
    total: Number(order.total || 0),
    date: formatDate(order.createdAt),
  }));
}

export async function getRecentNotifications(): Promise<DashboardRecentNotification[]> {
  const data = await getJson<BackendNotification[]>("/api/notifications/recent");
  return (Array.isArray(data) ? data : []).map((n) => ({
    _id: String(n._id || ""),
    title: String(n.title || "Update"),
    message: String(n.message || ""),
    read: Boolean(n.read),
    createdAt: String(n.createdAt || new Date().toISOString()),
  }));
}
