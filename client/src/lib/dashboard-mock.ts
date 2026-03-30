/** Mock recent orders when the orders API is unavailable or empty on the dashboard. */
export type DashboardOrderRow = {
  id: string;
  status: string;
  total: string;
  date: string;
};

export const mockRecentOrders: DashboardOrderRow[] = [
  { id: "GM-10482", status: "Delivered", total: "$124.00", date: "Mar 18, 2025" },
  { id: "GM-10471", status: "In transit", total: "$58.50", date: "Mar 12, 2025" },
  { id: "GM-10460", status: "Processing", total: "$210.00", date: "Mar 8, 2025" },
];

/** Shape aligned with `AppNotification` from the notification store for fallback UI. */
export type MockNotification = {
  _id: string;
  title: string;
  message: string;
  type: "order" | "promo" | "system";
  read: boolean;
  createdAt: string;
};

export const mockNotifications: MockNotification[] = [
  {
    _id: "mock-1",
    title: "Order shipped",
    message: "Your order GM-10471 is on the way.",
    type: "order",
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "mock-2",
    title: "Member perk",
    message: "Enjoy 10% off your next GREENMIND order.",
    type: "promo",
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "mock-3",
    title: "Security",
    message: "New login from Chrome on Windows.",
    type: "system",
    read: true,
    createdAt: new Date().toISOString(),
  },
];

export const mockAccountStats = {
  totalOrders: 12,
  activeOrders: 2,
  savedItems: 8,
  unreadNotifications: 2,
};
