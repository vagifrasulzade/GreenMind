const User = require("../../models/User");
const Product = require("../../models/Product");
const Order = require("../../models/Order");
const Tracking = require("../../models/Tracking");
const Category = require("../../models/Category");
const Notification = require("../../models/Notification");
const Review = require("../../models/Review");
const ApiError = require("../../utils/ApiError");
const mongoose = require("mongoose");
const { createAdminNotification } = require("../notifications/admin-notification.helper");

const WEEKDAY_KEYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PROCESSING_STATUSES = ["paid", "processing", "shipped"];
const COMPLETED_STATUSES = ["delivered"];
const SALES_TREND_STATUSES = [...PROCESSING_STATUSES, ...COMPLETED_STATUSES];
const NON_CANCELLED_FILTER = { status: { $ne: "cancelled" } };

const mapOrderStatus = (status) => {
  if (status === "paid" || status === "processing" || status === "shipped") return "processing";
  return status;
};

const toPositiveNumber = (value) => {
  const numeric = Number(value || 0);
  return Number.isFinite(numeric) ? numeric : 0;
};

const toRangeDays = (range) => {
  if (range === "30d") return 30;
  return 7;
};

const startOfUtcDay = (date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0));

const formatDateKeyUTC = (date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;

const getTrendLabel = (date, range) => {
  if (range === "30d") {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  }
  return WEEKDAY_KEYS[date.getUTCDay()];
};

const buildSalesTrendSeries = async (range = "7d") => {
  const days = toRangeDays(range);
  const today = new Date();
  const from = startOfUtcDay(today);
  from.setUTCDate(from.getUTCDate() - (days - 1));
  const to = startOfUtcDay(today);
  to.setUTCHours(23, 59, 59, 999);

  const previousFrom = new Date(from);
  previousFrom.setUTCDate(previousFrom.getUTCDate() - days);
  const previousTo = new Date(from);
  previousTo.setUTCMilliseconds(previousTo.getUTCMilliseconds() - 1);

  const [rows, currentWindowRows, previousWindowRows] = await Promise.all([
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: from, $lte: to },
          status: { $in: SALES_TREND_STATUSES },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: from, $lte: to },
          status: { $in: SALES_TREND_STATUSES },
        },
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: previousFrom, $lte: previousTo },
          status: { $in: SALES_TREND_STATUSES },
        },
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
    ]),
  ]);

  const rowMap = new Map(rows.map((row) => [row._id, row]));
  const points = [];
  for (let i = 0; i < days; i += 1) {
    const date = new Date(from);
    date.setUTCDate(from.getUTCDate() + i);
    const key = formatDateKeyUTC(date);
    const row = rowMap.get(key);
    points.push({
      date: key,
      name: getTrendLabel(date, range),
      revenue: toPositiveNumber(row?.revenue),
      orders: toPositiveNumber(row?.orders),
    });
  }

  const current = currentWindowRows[0] || {};
  const previous = previousWindowRows[0] || {};
  const currentRevenue = toPositiveNumber(current.revenue);
  const previousRevenue = toPositiveNumber(previous.revenue);
  const currentOrders = toPositiveNumber(current.orders);
  const previousOrders = toPositiveNumber(previous.orders);

  const deltaPct = (value, prev) => {
    if (prev <= 0) return value > 0 ? 100 : 0;
    return Number((((value - prev) / prev) * 100).toFixed(2));
  };

  return {
    range,
    labels: points.map((point) => point.name),
    revenueSeries: points.map((point) => point.revenue),
    orderSeries: points.map((point) => point.orders),
    currentRevenue,
    previousRevenue,
    revenueDeltaPct: deltaPct(currentRevenue, previousRevenue),
    currentOrders,
    previousOrders,
    ordersDeltaPct: deltaPct(currentOrders, previousOrders),
    points,
  };
};

const getOrderMetrics = async () => {
  const [statusRows, totalsRows] = await Promise.all([
    Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $cond: [{ $ne: ["$status", "cancelled"] }, "$total", 0],
            },
          },
          completedOrders: {
            $sum: {
              $cond: [{ $in: ["$status", COMPLETED_STATUSES] }, 1, 0],
            },
          },
          totalSales: {
            $sum: {
              $cond: [{ $in: ["$status", COMPLETED_STATUSES] }, "$total", 0],
            },
          },
          processingOrders: {
            $sum: {
              $cond: [{ $in: ["$status", PROCESSING_STATUSES] }, 1, 0],
            },
          },
        },
      },
    ]),
  ]);

  const totalRow = totalsRows[0] || {};
  const overview = { pending: 0, processing: 0, delivered: 0, cancelled: 0 };
  statusRows.forEach((row) => {
    const normalized = mapOrderStatus(row._id);
    if (normalized in overview) {
      overview[normalized] += toPositiveNumber(row.count);
    }
  });

  return {
    totalOrders: toPositiveNumber(totalRow.totalOrders),
    totalRevenue: toPositiveNumber(totalRow.totalRevenue),
    totalSales: toPositiveNumber(totalRow.totalSales),
    completedOrders: toPositiveNumber(totalRow.completedOrders),
    processingOrders: toPositiveNumber(totalRow.processingOrders),
    orderStatusSummary: overview,
  };
};

const getSalesTrend = async (limitDays = 7) => {
  const from = new Date();
  from.setDate(from.getDate() - (limitDays - 1));
  from.setHours(0, 0, 0, 0);

  const orders = await Order.find({ createdAt: { $gte: from } }).select("createdAt total").sort({ createdAt: 1 }).lean();
  const dayMap = new Map();

  for (let i = 0; i < limitDays; i += 1) {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    dayMap.set(key, {
      name: WEEKDAY_KEYS[d.getDay()],
      revenue: 0,
      orders: 0,
    });
  }

  orders.forEach((order) => {
    const key = new Date(order.createdAt).toISOString().slice(0, 10);
    const current = dayMap.get(key);
    if (!current) return;
    current.revenue += Number(order.total || 0);
    current.orders += 1;
  });

  return Array.from(dayMap.values());
};

const dashboardSummary = async () => {
  const [users, products, categories, notifications, orderMetrics, lowStockCount] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Category.countDocuments(),
    Notification.countDocuments(),
    getOrderMetrics(),
    Product.countDocuments({ stock: { $gt: 0, $lt: 15 }, status: { $ne: "archived" } }),
  ]);

  const conversionRate = users > 0 ? (orderMetrics.totalOrders / users) * 100 : 0;

  return {
    users,
    products,
    orders: orderMetrics.totalOrders,
    categories,
    notifications,
    totalSales: orderMetrics.totalSales,
    totalOrders: orderMetrics.totalOrders,
    totalRevenue: orderMetrics.totalRevenue,
    totalUsers: users,
    totalProducts: products,
    conversionRate: Number(conversionRate.toFixed(2)),
    completedOrders: orderMetrics.completedOrders,
    processingOrders: orderMetrics.processingOrders,
    lowStockCount,
  };
};

const ordersOverview = async () => {
  const metrics = await getOrderMetrics();
  return metrics.orderStatusSummary;
};

const analyticsSalesTrend = async (range = "7d") => {
  return buildSalesTrendSeries(range);
};

const analyticsPerformance = async () => {
  const now = new Date();
  const currentStart = new Date(now);
  currentStart.setDate(currentStart.getDate() - 30);
  const previousStart = new Date(currentStart);
  previousStart.setDate(previousStart.getDate() - 30);

  const [currentRevenueRows, previousRevenueRows, currentDeliveredRows, previousDeliveredRows, currentOrderCount, previousOrderCount, currentUsers, previousUsers, currentProducts, previousProducts, totalUsers] =
    await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: currentStart }, ...NON_CANCELLED_FILTER } },
        { $group: { _id: null, value: { $sum: "$total" } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: previousStart, $lt: currentStart }, ...NON_CANCELLED_FILTER } },
        { $group: { _id: null, value: { $sum: "$total" } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: currentStart }, status: { $in: COMPLETED_STATUSES } } },
        { $group: { _id: null, value: { $sum: "$total" }, count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: previousStart, $lt: currentStart }, status: { $in: COMPLETED_STATUSES } } },
        { $group: { _id: null, value: { $sum: "$total" }, count: { $sum: 1 } } },
      ]),
      Order.countDocuments({ createdAt: { $gte: currentStart } }),
      Order.countDocuments({ createdAt: { $gte: previousStart, $lt: currentStart } }),
      User.countDocuments({ createdAt: { $gte: currentStart } }),
      User.countDocuments({ createdAt: { $gte: previousStart, $lt: currentStart } }),
      Product.countDocuments({ createdAt: { $gte: currentStart } }),
      Product.countDocuments({ createdAt: { $gte: previousStart, $lt: currentStart } }),
      User.countDocuments(),
    ]);

  const revenue = toPositiveNumber(currentRevenueRows[0]?.value);
  const prevRevenue = toPositiveNumber(previousRevenueRows[0]?.value);
  const deliveredSales = toPositiveNumber(currentDeliveredRows[0]?.value);
  const prevDeliveredSales = toPositiveNumber(previousDeliveredRows[0]?.value);
  const completedOrders = toPositiveNumber(currentDeliveredRows[0]?.count);
  const prevCompletedOrders = toPositiveNumber(previousDeliveredRows[0]?.count);
  const conversion = totalUsers > 0 ? (currentOrderCount / totalUsers) * 100 : 0;
  const previousConversion = totalUsers > 0 ? (previousOrderCount / totalUsers) * 100 : 0;

  const growth = (current, previous) => {
    if (previous <= 0) return current > 0 ? 100 : 0;
    return Number((((current - previous) / previous) * 100).toFixed(2));
  };

  return {
    windowDays: 30,
    revenue: {
      value: revenue,
      previous: prevRevenue,
      growthPct: growth(revenue, prevRevenue),
    },
    conversion: {
      value: Number(conversion.toFixed(2)),
      previous: Number(previousConversion.toFixed(2)),
      deltaPct: Number((conversion - previousConversion).toFixed(2)),
    },
    sales: {
      value: deliveredSales,
      previous: prevDeliveredSales,
      growthPct: growth(deliveredSales, prevDeliveredSales),
    },
    orders: {
      value: currentOrderCount,
      previous: previousOrderCount,
      growthPct: growth(currentOrderCount, previousOrderCount),
    },
    completedOrders: {
      value: completedOrders,
      previous: prevCompletedOrders,
      growthPct: growth(completedOrders, prevCompletedOrders),
    },
    catalogGrowth: {
      value: currentProducts,
      previous: previousProducts,
      growthPct: growth(currentProducts, previousProducts),
    },
    customerBase: {
      value: currentUsers,
      previous: previousUsers,
      growthPct: growth(currentUsers, previousUsers),
    },
  };
};

const analyticsTopCategories = async () => {
  const rows = await Order.aggregate([
    { $match: { status: { $in: COMPLETED_STATUSES } } },
    { $unwind: "$items" },
    {
      $lookup: {
        from: "products",
        localField: "items.product",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: "$product" },
    {
      $group: {
        _id: "$product.category",
        soldUnits: { $sum: "$items.quantity" },
        revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 8 },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "category",
      },
    },
    {
      $project: {
        _id: 0,
        categoryId: "$_id",
        name: { $ifNull: [{ $arrayElemAt: ["$category.name", 0] }, "Uncategorized"] },
        soldUnits: 1,
        revenue: 1,
      },
    },
  ]);

  if (!rows.length) {
    const fallback = await Product.aggregate([
      {
        $group: {
          _id: "$category",
          productCount: { $sum: 1 },
        },
      },
      { $sort: { productCount: -1 } },
      { $limit: 8 },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $project: {
          _id: 0,
          categoryId: "$_id",
          name: { $ifNull: [{ $arrayElemAt: ["$category.name", 0] }, "Uncategorized"] },
          productCount: 1,
        },
      },
    ]);

    const total = fallback.reduce((sum, item) => sum + toPositiveNumber(item.productCount), 0);
    return fallback.map((item) => ({
      name: item.name,
      productCount: toPositiveNumber(item.productCount),
      revenue: 0,
      soldUnits: 0,
      percentageShare: total > 0 ? Number(((toPositiveNumber(item.productCount) / total) * 100).toFixed(2)) : 0,
    }));
  }

  const totalRevenue = rows.reduce((sum, item) => sum + toPositiveNumber(item.revenue), 0);
  return rows.map((item) => ({
    name: item.name,
    soldUnits: toPositiveNumber(item.soldUnits),
    revenue: toPositiveNumber(item.revenue),
    percentageShare: totalRevenue > 0 ? Number(((toPositiveNumber(item.revenue) / totalRevenue) * 100).toFixed(2)) : 0,
  }));
};

const analyticsTopProducts = async (limit = 5) => {
  const rows = await Order.aggregate([
    { $match: { status: { $in: COMPLETED_STATUSES } } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        totalSold: { $sum: "$items.quantity" },
        revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
      },
    },
    { $sort: { totalSold: -1 } },
    { $limit: limit },
  ]);

  const productIds = rows.map((row) => row._id).filter(Boolean);
  const products = await Product.find({ _id: { $in: productIds } }).populate("category", "name").lean();
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  return rows.map((row) => {
    const product = productMap.get(String(row._id));
    const stock = toPositiveNumber(product?.stock);
    return {
      id: String(row._id),
      name: product?.name || "Unknown Product",
      image: product?.images?.[0] || product?.image || "",
      category: product?.category?.name || "General",
      totalSold: toPositiveNumber(row.totalSold),
      revenue: toPositiveNumber(row.revenue),
      stock,
      status: product?.status === "draft" ? "draft" : stock > 0 && stock < 15 ? "low-stock" : "active",
      price: toPositiveNumber(product?.price),
    };
  });
};

const inventoryLowStock = async (threshold = 15) => {
  const products = await Product.find({
    stock: { $gt: 0, $lt: threshold },
    status: { $ne: "archived" },
  })
    .sort({ stock: 1, updatedAt: -1 })
    .limit(20)
    .populate("category", "name")
    .lean();

  return products.map((product) => ({
    id: String(product._id),
    name: product.name,
    category: product.category?.name || "General",
    stock: toPositiveNumber(product.stock),
    price: toPositiveNumber(product.price),
    image: product.images?.[0] || product.image || "",
    status: product.status || "active",
    updatedAt: product.updatedAt,
  }));
};

const usersRecent = async (limit = 5) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(limit).select("name email role avatarUrl createdAt").lean();
  return users.map((user) => ({
    id: String(user._id),
    name: user.name || "Unknown User",
    email: user.email || "",
    status: "active",
    role: user.role || "user",
    avatarUrl: user.avatarUrl || "",
    createdAt: user.createdAt,
  }));
};

const activityRecent = async (limit = 8) => {
  const [notifications, users, reviews, products, orders] = await Promise.all([
    Notification.find().sort({ createdAt: -1 }).limit(limit * 2).select("_id title message type read createdAt").lean(),
    User.find().sort({ createdAt: -1 }).limit(4).select("_id name createdAt").lean(),
    Review.find().sort({ createdAt: -1 }).limit(4).select("_id name product rating createdAt").populate("product", "name").lean(),
    Product.find().sort({ createdAt: -1 }).limit(4).select("_id name createdAt").lean(),
    Order.find().sort({ createdAt: -1 }).limit(4).select("_id status total createdAt").lean(),
  ]);

  const items = [];

  notifications.forEach((item) => {
    items.push({
      id: String(item._id),
      type: item.type === "promo" ? "system" : item.type,
      title: item.title,
      message: item.message,
      timestamp: item.createdAt,
      unread: !item.read,
    });
  });

  users.forEach((user) => {
    items.push({
      id: `user-${user._id}`,
      type: "user",
      title: "User registered",
      message: `${user.name || "A new user"} created an account.`,
      timestamp: user.createdAt,
      unread: false,
    });
  });

  reviews.forEach((review) => {
    items.push({
      id: `review-${review._id}`,
      type: "review",
      title: "New review submitted",
      message: `${review.name || "A customer"} left a ${toPositiveNumber(review.rating)}/5 review for ${review.product?.name || "a product"}.`,
      timestamp: review.createdAt,
      unread: false,
    });
  });

  products.forEach((product) => {
    items.push({
      id: `product-${product._id}`,
      type: "system",
      title: "Product created",
      message: `${product.name || "A product"} was added to the catalog.`,
      timestamp: product.createdAt,
      unread: false,
    });
  });

  orders.forEach((order) => {
    const readableStatus = mapOrderStatus(order.status);
    items.push({
      id: `order-${order._id}`,
      type: "order",
      title: readableStatus === "delivered" ? "Order delivered" : "Order status updated",
      message: `Order ${String(order._id).slice(-8)} is ${readableStatus}.`,
      timestamp: order.createdAt,
      unread: false,
    });
  });

  return items
    .sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime())
    .slice(0, limit)
    .map((item) => ({
      ...item,
      timestamp: item.timestamp || new Date().toISOString(),
    }));
};

const dashboardActionItems = async () => {
  const [pendingReviews, pendingOrders, processingOrders, lowStockCount] = await Promise.all([
    Review.countDocuments({ status: "pending" }),
    Order.countDocuments({ status: "pending" }),
    Order.countDocuments({ status: { $in: PROCESSING_STATUSES } }),
    Product.countDocuments({ stock: { $gt: 0, $lt: 15 }, status: { $ne: "archived" } }),
  ]);

  return [
    {
      key: "orders",
      title: "Pending orders",
      value: pendingOrders,
      description: "Orders waiting for processing",
      tone: "blue",
    },
    {
      key: "shipments",
      title: "Active shipments",
      value: processingOrders,
      description: "Orders currently in paid/processing/shipped states",
      tone: "green",
    },
    {
      key: "reviews",
      title: "Pending reviews",
      value: pendingReviews,
      description: "Customer reviews awaiting moderation",
      tone: "amber",
    },
    {
      key: "stock",
      title: "Low stock products",
      value: lowStockCount,
      description: "Products below the stock threshold",
      tone: "amber",
    },
  ];
};

const pendingActionsOverview = async () => {
  const items = await dashboardActionItems();
  const byKey = Object.fromEntries(items.map((item) => [item.key, item.value]));

  return {
    pendingOrders: toPositiveNumber(byKey.orders),
    activeShipments: toPositiveNumber(byKey.shipments),
    pendingReviews: toPositiveNumber(byKey.reviews),
    lowStockTasks: toPositiveNumber(byKey.stock),
    items,
  };
};

const dashboard = async () => {
  const [summary, overview, lowStockCount, recentOrdersRaw, topProducts, recentUsers, recentActivity, performance, topCategories, actionItems, trend] = await Promise.all([
    dashboardSummary(),
    ordersOverview(),
    Product.countDocuments({ stock: { $gt: 0, $lt: 15 }, status: { $ne: "archived" } }),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("_id status total createdAt shippingAddress")
      .lean(),
    analyticsTopProducts(5),
    usersRecent(5),
    activityRecent(8),
    analyticsPerformance(),
    analyticsTopCategories(),
    dashboardActionItems(),
    analyticsSalesTrend("7d"),
  ]);

  const recentOrders = recentOrdersRaw.map((order) => ({
    ...order,
    status: mapOrderStatus(order.status),
  }));

  const totalOrders = toPositiveNumber(summary.totalOrders);
  const conversionRate = toPositiveNumber(summary.conversionRate);

  return {
    totalSales: toPositiveNumber(summary.totalSales),
    totalOrders,
    totalRevenue: toPositiveNumber(summary.totalRevenue),
    totalUsers: summary.users,
    totalProducts: summary.products,
    conversionRate,
    completedOrders: toPositiveNumber(summary.completedOrders),
    processingOrders: toPositiveNumber(summary.processingOrders),
    lowStockCount,
    recentOrders,
    topProducts,
    recentUsers,
    topCategories,
    performance,
    actionItems,
    salesTrend: trend.points,
    salesTrendSeries: trend,
    orderStatusSummary: overview,
    activity: recentActivity,
    summary,
  };
};

const analytics = async () => {
  const [summary, overview, topSelling, salesTrend] = await Promise.all([
    dashboardSummary(),
    ordersOverview(),
    Product.find().sort({ isBestSeller: -1, createdAt: -1 }).limit(6).select("name price stock"),
    getSalesTrend(14),
  ]);

  const delivered = Number(overview.delivered || 0);
  const cancelled = Number(overview.cancelled || 0);
  const totalOrders = Number(summary.orders || 0);
  const conversionRate = summary.users > 0 ? (totalOrders / summary.users) * 100 : 0;

  return {
    summary,
    trends: {
      delivered,
      cancelled,
      products: Number(summary.products || 0),
      conversionRate: Number(conversionRate.toFixed(2)),
    },
    overview,
    topProducts: topSelling,
    salesTrend,
  };
};

const analyticsSales = async () => {
  const salesTrend = await getSalesTrend(30);
  const totalRevenue = salesTrend.reduce((sum, item) => sum + Number(item.revenue || 0), 0);
  return { totalRevenue, salesTrend };
};

const analyticsOrders = async () => {
  const overview = await ordersOverview();
  const totalOrders = Object.values(overview).reduce((sum, value) => sum + Number(value || 0), 0);
  return { totalOrders, orderStatusSummary: overview };
};

const analyticsCustomers = async () => {
  const [totalUsers, newUsersLast30Days] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({
      createdAt: {
        $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);

  return {
    totalUsers,
    newUsersLast30Days,
    growthRate: totalUsers > 0 ? Number(((newUsersLast30Days / totalUsers) * 100).toFixed(2)) : 0,
  };
};

const analyticsProducts = async () => {
  const [totalProducts, lowStockCount, categoryPerformance] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ stock: { $gt: 0, $lt: 15 } }),
    Product.aggregate([
      {
        $group: {
          _id: "$category",
          products: { $sum: 1 },
          inStock: {
            $sum: {
              $cond: [{ $gt: ["$stock", 0] }, 1, 0],
            },
          },
        },
      },
      { $sort: { products: -1 } },
      { $limit: 8 },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $project: {
          _id: 1,
          name: { $ifNull: [{ $arrayElemAt: ["$category.name", 0] }, "Uncategorized"] },
          products: 1,
          inStock: 1,
        },
      },
    ]),
  ]);

  return { totalProducts, lowStockCount, categoryPerformance };
};

const analyticsTopProductsApi = async (limit = 5) => ({
  items: await analyticsTopProducts(limit),
});

const analyticsTopCategoriesApi = async () => ({
  items: await analyticsTopCategories(),
});

const recentUsersApi = async (limit = 5) => ({
  items: await usersRecent(limit),
});

const recentActivityApi = async (limit = 8) => ({
  items: await activityRecent(limit),
});

const lowStockApi = async (threshold = 15) => ({
  items: await inventoryLowStock(threshold),
  threshold,
});

const dashboardActionItemsApi = async () => ({
  items: await dashboardActionItems(),
});

const pendingActionsOverviewApi = async () => pendingActionsOverview();

const listUsers = async () => User.find().select("-password");
const getUserById = async (id) => {
  if (!id || id === "undefined" || id === "null" || !mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid customer id");
  }

  const user = await User.findById(id).select("-password").lean();
  if (!user || user.role === "admin") {
    throw new ApiError(404, "Customer not found");
  }

  const [orderStatsRaw, recentOrdersRaw] = await Promise.all([
    Order.aggregate([
      { $match: { user: user._id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: "$total" },
          lastOrderAt: { $max: "$createdAt" },
        },
      },
    ]),
    Order.find({ user: user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("_id status total createdAt items shippingAddress")
      .lean(),
  ]);

  const stats = orderStatsRaw[0] || {};

  const savedAddresses = Array.isArray(user.savedAddresses) ? user.savedAddresses : [];
  const legacyAddresses = Array.isArray(user.addresses) ? user.addresses : [];
  const addresses =
    savedAddresses.length > 0
      ? savedAddresses.map((address, index) => ({
          id: String(address._id || index),
          label: address.label || "Home",
          fullName: address.fullName || user.name || "",
          phone: address.phone || user.phone || "",
          country: address.country || user.country || "",
          state: address.state || "",
          city: address.city || user.city || "",
          line1: address.line1 || "",
          line2: address.line2 || "",
          zip: address.zip || "",
          isDefault: Boolean(address.isDefault),
        }))
      : legacyAddresses.map((address, index) => ({
          id: String(index),
          label: address.label || "Address",
          fullName: user.name || "",
          phone: user.phone || "",
          country: address.country || user.country || "",
          state: "",
          city: address.city || user.city || "",
          line1: address.street || "",
          line2: "",
          zip: address.zip || "",
          isDefault: index === 0,
        }));

  const recentOrders = recentOrdersRaw.map((order) => ({
    id: String(order._id),
    status: mapOrderStatus(order.status),
    total: toPositiveNumber(order.total),
    createdAt: order.createdAt,
    itemsCount: Array.isArray(order.items) ? order.items.length : 0,
    recipient: order.shippingAddress?.fullName || user.name || "-",
  }));

  return {
    user: {
      _id: String(user._id),
      name: user.name || "Unknown",
      email: user.email || "",
      role: user.role,
      createdAt: user.createdAt,
      avatarUrl: user.avatarUrl || "",
      phone: user.phone || "",
      country: user.country || "",
      city: user.city || "",
      address: user.address || "",
    },
    stats: {
      totalOrders: toPositiveNumber(stats.totalOrders),
      totalSpent: toPositiveNumber(stats.totalSpent),
      lastOrderAt: stats.lastOrderAt || null,
    },
    recentOrders,
    addresses,
  };
};
const updateUser = async (id, payload = {}) => {
  const allowed = {};
  if (payload.role === "admin" || payload.role === "user") {
    allowed.role = payload.role;
  }

  const user = await User.findByIdAndUpdate(id, { $set: allowed }, { new: true }).select("-password");
  return user;
};
const listOrders = async () => Order.find().sort({ createdAt: -1 });
const listProducts = async () =>
  Product.find()
    .populate("category", "name slug")
    .sort({ createdAt: -1 });
const listCategories = async () => {
  const categories = await Category.find().sort({ createdAt: -1 }).lean();
  const categoryIds = categories.map((category) => category._id);

  const counts = await Product.aggregate([
    { $match: { category: { $in: categoryIds } } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((item) => [String(item._id), Number(item.count)]));
  return categories.map((category) => ({
    ...category,
    productsCount: countMap.get(String(category._id)) || 0,
  }));
};
const listNotifications = async (query = {}) => {
  const limit = Math.min(Math.max(Number(query.limit || 30), 1), 100);
  const unreadOnly = String(query.unreadOnly || "false") === "true";

  const filter = {
    $or: [{ recipientRole: "admin" }, { recipientRole: { $exists: false }, user: null }],
  };
  if (unreadOnly) {
    filter.read = false;
  }

  const [items, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(limit),
    Notification.countDocuments({
      $or: [{ recipientRole: "admin" }, { recipientRole: { $exists: false }, user: null }],
      read: false,
    }),
  ]);

  return {
    items,
    unreadCount,
  };
};

const listReviews = async (status = "all") => {
  const filter = {};
  if (status && status !== "all") filter.status = status;
  const reviews = await Review.find(filter)
    .populate("product", "name slug")
    .sort({ createdAt: -1 })
    .lean();

  return reviews.map((review) => ({
    _id: review._id,
    productId: review.product?._id || null,
    productName: review.product?.name || "Unknown product",
    name: review.name,
    email: review.email || "",
    rating: Number(review.rating || 0),
    comment: review.comment || "",
    status: review.status || "pending",
    createdAt: review.createdAt,
  }));
};

const updateReviewStatus = async (id, status) => {
  if (!["pending", "approved", "rejected"].includes(status)) {
    throw new ApiError(400, "Invalid status");
  }

  const review = await Review.findByIdAndUpdate(id, { status }, { new: true }).populate("product", "name");
  if (!review) throw new ApiError(404, "Review not found");

  await createAdminNotification({
    title: `Review ${status}`,
    message: `${review.name}'s review for ${review.product?.name || "product"} was marked as ${status}.`,
    type: "review",
    relatedEntityId: review._id,
    relatedEntityType: "review",
    targetPath: "/admin/reviews",
  });

  return review;
};

const deleteReview = async (id) => {
  const review = await Review.findByIdAndDelete(id);
  if (!review) throw new ApiError(404, "Review not found");
  return { ok: true };
};

const markNotificationRead = async (id) => {
  const existing = await Notification.findById(id);
  if (!existing) throw new ApiError(404, "Notification not found");

  if (existing.recipientRole === "user" && existing.user) {
    throw new ApiError(403, "Cannot access user notification from admin feed");
  }

  const notification = await Notification.findByIdAndUpdate(id, { read: true, isRead: true }, { new: true });
  if (!notification) throw new ApiError(404, "Notification not found");
  return notification;
};

const markAllNotificationsRead = async () => {
  const filter = {
    $or: [{ recipientRole: "admin" }, { recipientRole: { $exists: false }, user: null }],
    read: false,
  };

  const result = await Notification.updateMany(filter, { $set: { read: true, isRead: true } });
  return {
    message: "All admin notifications marked as read",
    updatedCount: Number(result.modifiedCount || 0),
  };
};

const deleteNotification = async (id) => {
  const notification = await Notification.findById(id).lean();
  if (!notification) throw new ApiError(404, "Notification not found");

  if (notification.recipientRole === "user" && notification.user) {
    throw new ApiError(403, "Cannot delete user notification from admin feed");
  }

  await Notification.deleteOne({ _id: id });
  return { message: "Notification deleted" };
};

const deleteOrders = async () => {
  const orderIds = await Order.distinct("_id");

  // Keep DB consistent: remove Tracking docs that point to orders being deleted.
  const [deletedTrackings, deletedOrders] = await Promise.all([
    Tracking.deleteMany({ order: { $in: orderIds } }),
    Order.deleteMany({}),
  ]);

  return {
    deletedOrders: deletedOrders?.deletedCount ?? 0,
    deletedTrackings: deletedTrackings?.deletedCount ?? 0,
  };
};

module.exports = {
  dashboardSummary,
  dashboard,
  ordersOverview,
  analyticsSalesTrend,
  analyticsPerformance,
  analyticsTopProductsApi,
  analyticsTopCategoriesApi,
  recentUsersApi,
  recentActivityApi,
  lowStockApi,
  dashboardActionItemsApi,
  pendingActionsOverviewApi,
  analytics,
  analyticsSales,
  analyticsOrders,
  analyticsCustomers,
  analyticsProducts,
  listUsers,
  getUserById,
  updateUser,
  listOrders,
  deleteOrders,
  listProducts,
  listCategories,
  listNotifications,
  listReviews,
  updateReviewStatus,
  deleteReview,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
};
