export type AdminNavItem = {
  title: string;
  href: string;
  short?: string;
};

export type RevenuePoint = {
  name: string;
  revenue: number;
  orders: number;
};

export type StatItem = {
  title: string;
  value: string;
  trend: string;
  trendUp: boolean;
  points: number[];
};

export type OrderItem = {
  id: string;
  rawId?: string;
  customer: string;
  status: "pending" | "processing" | "delivered" | "cancelled";
  total: string;
  date: string;
};

export type ProductRow = {
  id: string;
  image: string;
  name: string;
  category: string;
  price: string;
  stock: number;
  status: "active" | "draft" | "low-stock";
  sales: number;
  revenue: string;
};

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Manager" | "Customer";
  joinedAt: string;
  status: "active" | "blocked" | "pending";
  avatar: string;
};

export type CategoryRow = {
  id: string;
  name: string;
  products: number;
  icon: string;
  updatedAt: string;
};

export type ActivityItem = {
  id: string;
  title: string;
  detail: string;
  at: string;
  type: "order" | "stock" | "user" | "system" | "review";
  unread?: boolean;
};

export const adminNavItems: AdminNavItem[] = [
  { title: "Overview", href: "/admin" },
  { title: "Products", href: "/admin/products" },
  { title: "Orders", href: "/admin/orders" },
  { title: "Customers", href: "/admin/customers" },
  { title: "Inventory", href: "/admin/inventory" },
  { title: "Contact", href: "/admin/contact", short: "Messages" },
  { title: "Blog", href: "/admin/blog" },
  { title: "Categories", href: "/admin/categories" },
  { title: "Reviews", href: "/admin/reviews" },
  { title: "Analytics", href: "/admin/analytics" },
  { title: "Settings", href: "/admin/settings" },
];