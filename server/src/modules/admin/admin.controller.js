const asyncHandler = require("../../utils/asyncHandler");
const service = require("./admin.service");

const dashboard = asyncHandler(async (_req, res) => res.json(await service.dashboard()));
const dashboardSummary = asyncHandler(async (_req, res) => res.json(await service.dashboardSummary()));
const ordersOverview = asyncHandler(async (_req, res) => res.json(await service.ordersOverview()));
const analytics = asyncHandler(async (_req, res) => res.json(await service.analytics()));
const analyticsSales = asyncHandler(async (_req, res) => res.json(await service.analyticsSales()));
const analyticsSalesTrend = asyncHandler(async (req, res) => res.json(await service.analyticsSalesTrend(req.query.range)));
const analyticsPerformance = asyncHandler(async (_req, res) => res.json(await service.analyticsPerformance()));
const analyticsTopCategories = asyncHandler(async (_req, res) => res.json(await service.analyticsTopCategoriesApi()));
const analyticsTopProducts = asyncHandler(async (req, res) => res.json(await service.analyticsTopProductsApi(Number(req.query.limit || 5))));
const analyticsOrders = asyncHandler(async (_req, res) => res.json(await service.analyticsOrders()));
const analyticsCustomers = asyncHandler(async (_req, res) => res.json(await service.analyticsCustomers()));
const analyticsProducts = asyncHandler(async (_req, res) => res.json(await service.analyticsProducts()));
const inventoryLowStock = asyncHandler(async (req, res) => res.json(await service.lowStockApi(Number(req.query.threshold || 15))));
const recentUsers = asyncHandler(async (req, res) => res.json(await service.recentUsersApi(Number(req.query.limit || 5))));
const recentActivity = asyncHandler(async (req, res) => res.json(await service.recentActivityApi(Number(req.query.limit || 8))));
const dashboardActionItems = asyncHandler(async (_req, res) => res.json(await service.dashboardActionItemsApi()));
const operationsPendingActions = asyncHandler(async (_req, res) => res.json(await service.pendingActionsOverviewApi()));
const users = asyncHandler(async (_req, res) => res.json(await service.listUsers()));
const userById = asyncHandler(async (req, res) => res.json(await service.getUserById(req.params.id)));
const updateUser = asyncHandler(async (req, res) => res.json(await service.updateUser(req.params.id, req.body)));
const orders = asyncHandler(async (_req, res) => res.json(await service.listOrders()));
const deleteOrders = asyncHandler(async (_req, res) => res.json(await service.deleteOrders()));
const products = asyncHandler(async (_req, res) => res.json(await service.listProducts()));
const categories = asyncHandler(async (_req, res) => res.json(await service.listCategories()));
const notifications = asyncHandler(async (req, res) => res.json(await service.listNotifications(req.query || {})));
const reviews = asyncHandler(async (req, res) => res.json(await service.listReviews(req.query.status)));
const updateReviewStatus = asyncHandler(async (req, res) => res.json(await service.updateReviewStatus(req.params.id, req.body.status)));
const deleteReview = asyncHandler(async (req, res) => res.json(await service.deleteReview(req.params.id)));
const markNotificationRead = asyncHandler(async (req, res) => res.json(await service.markNotificationRead(req.params.id)));
const markAllNotificationsRead = asyncHandler(async (_req, res) => res.json(await service.markAllNotificationsRead()));
const deleteNotification = asyncHandler(async (req, res) => res.json(await service.deleteNotification(req.params.id)));

module.exports = {
	dashboard,
	dashboardSummary,
	ordersOverview,
	analytics,
	analyticsSales,
	analyticsSalesTrend,
	analyticsPerformance,
	analyticsTopCategories,
	analyticsTopProducts,
	analyticsOrders,
	analyticsCustomers,
	analyticsProducts,
	inventoryLowStock,
	recentUsers,
	recentActivity,
	dashboardActionItems,
	operationsPendingActions,
	users,
	userById,
	updateUser,
	orders,
	deleteOrders,
	products,
	categories,
	notifications,
	reviews,
	updateReviewStatus,
	deleteReview,
	markNotificationRead,
	markAllNotificationsRead,
	deleteNotification,
};
