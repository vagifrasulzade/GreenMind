export type AdminDashboardStats = {
  users: number;
  products: number;
  orders: number;
  categories: number;
  notifications: number;
  totalSales?: number;
  totalOrders?: number;
  totalRevenue?: number;
  totalUsers?: number;
  totalProducts?: number;
  conversionRate?: number;
  completedOrders?: number;
  processingOrders?: number;
  lowStockCount?: number;
};

export type AdminSalesTrendResponse = {
  range: "7d" | "30d";
  labels: string[];
  revenueSeries: number[];
  orderSeries: number[];
  currentRevenue?: number;
  previousRevenue?: number;
  revenueDeltaPct?: number;
  currentOrders?: number;
  previousOrders?: number;
  ordersDeltaPct?: number;
  points: Array<{ date: string; name: string; revenue: number; orders: number }>;
};

export type AdminPerformanceResponse = {
  windowDays: number;
  revenue: { value: number; previous: number; growthPct: number };
  conversion: { value: number; previous: number; deltaPct: number };
  sales?: { value: number; previous: number; growthPct: number };
  orders?: { value: number; previous: number; growthPct: number };
  completedOrders?: { value: number; previous: number; growthPct: number };
  catalogGrowth: { value: number; previous: number; growthPct: number };
  customerBase: { value: number; previous: number; growthPct: number };
};

export type AdminPendingActionsResponse = {
  pendingOrders: number;
  activeShipments: number;
  pendingReviews: number;
  lowStockTasks: number;
  items: AdminActionItem[];
};

export type AdminTopCategory = {
  name: string;
  soldUnits?: number;
  revenue: number;
  productCount?: number;
  percentageShare: number;
};

export type AdminTopProduct = {
  id: string;
  name: string;
  image?: string;
  category: string;
  totalSold: number;
  revenue: number;
  stock: number;
  status: "active" | "draft" | "low-stock";
  price: number;
};

export type AdminLowStockItem = {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  image?: string;
  status: string;
  updatedAt?: string;
};

export type AdminInventoryStatus = "in_stock" | "low_stock" | "out_of_stock";

export type AdminInventoryVariant = {
  _id: string;
  size: string;
  sku: string;
  stock: number;
  price: number;
  discountPrice?: number;
  isDefault: boolean;
  isActive: boolean;
  status: AdminInventoryStatus;
};

export type AdminInventoryItem = {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  category: { _id: string; name: string } | null;
  images: string[];
  isActive: boolean;
  status: AdminInventoryStatus;
  variants: AdminInventoryVariant[];
  variantSummary: {
    totalVariants: number;
    lowStockVariants: number;
    outOfStockVariants: number;
  };
  createdAt?: string;
  updatedAt?: string;
};

export type AdminInventorySummary = {
  totalProducts: number;
  inStockCount: number;
  lowStockCount: number;
  outOfStockCount: number;
};

export type AdminInventoryResponse = {
  items: AdminInventoryItem[];
  summary: AdminInventorySummary;
};

export type AdminInventoryStockUpdateResponse = {
  item: AdminInventoryItem;
  variant?: AdminInventoryVariant | null;
  message: string;
};

export type AdminInventoryDetailResponse = {
  item: AdminInventoryItem;
};

export type AdminBlogStatus = "draft" | "published";

export type AdminBlogPost = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  tags: string[];
  category: string;
  author: string;
  status: AdminBlogStatus;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
};

export type AdminBlogInput = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  tags: string[];
  category: string;
  author: string;
  status: AdminBlogStatus;
  publishedAt?: string | null;
  seoTitle?: string;
  seoDescription?: string;
};

export type AdminRecentUser = {
  id: string;
  name: string;
  email: string;
  status: "active" | "blocked" | "pending";
  role: "admin" | "user";
  avatarUrl?: string;
  createdAt?: string;
};

export type AdminRecentActivity = {
  id: string;
  type: "order" | "stock" | "user" | "system" | "review";
  title: string;
  message: string;
  timestamp: string;
  unread?: boolean;
};

export type AdminActionItem = {
  key: string;
  title: string;
  value: number;
  description: string;
  tone: "green" | "blue" | "amber";
};

export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  createdAt?: string;
  avatarUrl?: string;
};

export type AdminCustomerAddress = {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  country: string;
  state: string;
  city: string;
  line1: string;
  line2: string;
  zip: string;
  isDefault: boolean;
};

export type AdminCustomerRecentOrder = {
  id: string;
  status: AdminOrderStatus;
  total: number;
  createdAt?: string;
  itemsCount: number;
  recipient: string;
};

export type AdminCustomerDetail = {
  user: AdminUser & {
    phone?: string;
    country?: string;
    city?: string;
    address?: string;
  };
  stats: {
    totalOrders: number;
    totalSpent: number;
    lastOrderAt?: string | null;
  };
  recentOrders: AdminCustomerRecentOrder[];
  addresses: AdminCustomerAddress[];
};

export type AdminProduct = {
  _id: string;
  name: string;
  slug: string;
  sku?: string;
  status?: "active" | "draft" | "archived";
  shortDescription?: string;
  description?: string;
  price: number;
  comparePrice?: number;
  stock: number;
  image?: string;
  category?: { _id: string; name: string };
  images?: string[];
  variants?: Array<{
    _id?: string;
    size: string;
    price: number;
    discountPrice?: number;
    stock: number;
    sku?: string;
    isDefault?: boolean;
    isActive?: boolean;
  }>;
  sizes?: Array<{
    name: string;
    price: number;
    stock: number;
  }>;
  tags?: string[];
  isBestSeller?: boolean;
  isFeatured?: boolean;
  createdAt?: string;
};

export type AdminProductInput = {
  name: string;
  slug: string;
  sku?: string;
  category: string;
  price?: number;
  discountPrice?: number;
  stock?: number;
  shortDescription?: string;
  description: string;
  tags?: string[];
  variants?: Array<{
    size: string;
    price: number;
    discountPrice?: number;
    stock: number;
    sku?: string;
    isDefault?: boolean;
    isActive?: boolean;
  }>;
  sizes?: Array<{
    name: string;
    price: number;
    stock: number;
  }>;
  status: "active" | "draft" | "archived";
  isBestSeller: boolean;
  isFeatured: boolean;
  image?: string;
  images?: string[];
};

export type AdminProductsResponse = {
  items: AdminProduct[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type AdminMeResponse = {
  user: AdminUser;
};

export type AdminAnalyticsResponse = {
  summary: AdminDashboardStats;
  trends: {
    delivered: number;
    cancelled: number;
    products: number;
    conversionRate?: number;
  };
  salesTrend?: Array<{ name: string; revenue: number; orders: number }>;
};

export type AdminDashboardResponse = {
  totalSales: number;
  totalOrders: number;
  totalRevenue: number;
  totalUsers: number;
  totalProducts: number;
  conversionRate: number;
  lowStockCount: number;
  recentOrders: AdminOrder[];
  topProducts: Array<{
    _id?: string;
    name: string;
    image?: string;
    images?: string[];
    category?: { _id: string; name: string } | null;
    stock?: number;
    status?: string;
    sales?: number;
    revenue?: number;
    price?: number;
  }>;
  salesTrend: Array<{ name: string; revenue: number; orders: number }>;
  orderStatusSummary: { pending: number; processing: number; delivered: number; cancelled: number };
  activity: AdminNotification[];
  summary: AdminDashboardStats;
  performance?: AdminPerformanceResponse;
  topCategories?: AdminTopCategory[];
  recentUsers?: AdminRecentUser[];
  actionItems?: AdminActionItem[];
  salesTrendSeries?: AdminSalesTrendResponse;
};

export type AdminOrderStatus = "pending" | "processing" | "delivered" | "cancelled" | "paid" | "shipped";

export type AdminOrder = {
  _id: string;
  shippingAddress?: {
    fullName?: string;
  };
  status: AdminOrderStatus;
  total: number;
  createdAt?: string;
};

export type AdminCategory = {
  _id: string;
  name: string;
  slug?: string;
  icon?: string;
  description?: string;
  status?: "active" | "hidden";
  featured?: boolean;
  image?: string;
  updatedAt?: string;
  productsCount?: number;
};

export type AdminNotificationType = "order" | "stock" | "user" | "system" | "promo" | "review" | "contact" | "pending_action" | "shipment";

export type AdminNotification = {
  _id: string;
  title: string;
  message: string;
  type: AdminNotificationType;
  read?: boolean;
  isRead?: boolean;
  recipientRole?: "admin" | "user";
  target?: "admin" | "user" | "all";
  createdAt?: string;
  updatedAt?: string;
  relatedEntityId?: string;
  relatedEntityType?: "order" | "product" | "review" | "user" | "system" | "contact" | "shipment" | "inventory";
  targetPath?: string;
  metadata?: Record<string, unknown> | null;
};

export type AdminNotificationsResponse = {
  items: AdminNotification[];
  unreadCount: number;
};

export type AdminReview = {
  _id: string;
  productId?: string | null;
  productName: string;
  name: string;
  email?: string;
  rating: number;
  comment: string;
  status: "pending" | "approved" | "rejected";
  createdAt?: string;
};

export type AdminContactStatus = "new" | "read" | "replied" | "archived";

export type AdminContactMessage = {
  _id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  phone?: string;
  company?: string;
  status: AdminContactStatus;
  createdAt?: string;
  updatedAt?: string;
};
