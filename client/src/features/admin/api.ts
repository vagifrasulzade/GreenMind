import type {
	AdminAnalyticsResponse,
	AdminBlogInput,
	AdminBlogPost,
	AdminActionItem,
	AdminDashboardResponse,
	AdminCategory,
	AdminContactMessage,
	AdminContactStatus,
	AdminCustomerDetail,
	AdminDashboardStats,
	AdminInventoryResponse,
	AdminInventoryStockUpdateResponse,
	AdminInventoryDetailResponse,
	AdminMeResponse,
	AdminLowStockItem,
	AdminNotification,
	AdminNotificationsResponse,
	AdminOrder,
	AdminPendingActionsResponse,
	AdminPerformanceResponse,
	AdminProductInput,
	AdminProductsResponse,
	AdminProduct,
	AdminRecentActivity,
	AdminRecentUser,
	AdminReview,
	AdminSalesTrendResponse,
	AdminTopCategory,
	AdminTopProduct,
	AdminUser,
} from "./types";

export type {
	AdminAnalyticsResponse,
	AdminBlogInput,
	AdminBlogPost,
	AdminActionItem,
	AdminDashboardResponse,
	AdminCategory,
	AdminContactMessage,
	AdminContactStatus,
	AdminCustomerDetail,
	AdminDashboardStats,
	AdminInventoryResponse,
	AdminInventoryStockUpdateResponse,
	AdminInventoryDetailResponse,
	AdminMeResponse,
	AdminLowStockItem,
	AdminNotification,
	AdminNotificationsResponse,
	AdminOrder,
	AdminPendingActionsResponse,
	AdminPerformanceResponse,
	AdminProductInput,
	AdminProductsResponse,
	AdminProduct,
	AdminRecentActivity,
	AdminRecentUser,
	AdminReview,
	AdminSalesTrendResponse,
	AdminTopCategory,
	AdminTopProduct,
	AdminUser,
} from "./types";

async function parse<T>(res: Response): Promise<T> {
	const raw = await res.text();
	let data = {} as T & { message?: string; errors?: Record<string, string[] | undefined> };

	if (raw) {
		try {
			data = JSON.parse(raw) as T & { message?: string; errors?: Record<string, string[] | undefined> };
		} catch {
			data = { message: raw } as T & { message?: string; errors?: Record<string, string[] | undefined> };
		}
	}

	if (!res.ok) {
		const fieldMessages = data?.errors
			? Object.values(data.errors)
					.flatMap((items) => (Array.isArray(items) ? items : []))
					.filter(Boolean)
			: [];

		const detailed = fieldMessages.length > 0 ? fieldMessages.join("; ") : "";
		throw new Error(detailed || data?.message || `Request failed (${res.status})`);
	}

	return data;
}

export const adminLoginApi = async (email: string, password: string) => {
	const res = await fetch("/api/admin/login", {
		method: "POST",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ email, password }),
	});
	return parse<AdminMeResponse>(res);
};

export const adminLogoutApi = async () => {
	const res = await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
	return parse<{ message: string }>(res);
};

export const adminMeApi = async () => {
	const res = await fetch("/api/admin/me", { credentials: "include", cache: "no-store" });
	return parse<AdminMeResponse>(res);
};

export const getAdminDashboardApi = async () => {
	const res = await fetch("/api/admin/dashboard/summary", { credentials: "include", cache: "no-store" });
	return parse<AdminDashboardStats>(res);
};

export const getAdminDashboardDataApi = async () => {
	const res = await fetch("/api/admin/dashboard", { credentials: "include", cache: "no-store" });
	return parse<AdminDashboardResponse>(res);
};

export const getAdminRevenueApi = async () => {
	const res = await fetch("/api/admin/dashboard/revenue", { credentials: "include", cache: "no-store" });
	return parse<Array<{ name: string; revenue: number; orders: number }>>(res);
};

export const getAdminOrdersOverviewApi = async () => {
	const res = await fetch("/api/admin/dashboard/orders-overview", { credentials: "include", cache: "no-store" });
	return parse<{ pending: number; processing: number; delivered: number; cancelled: number }>(res);
};

export const getAdminOrdersApi = async () => {
	const res = await fetch("/api/admin/orders", { credentials: "include", cache: "no-store" });
	return parse<AdminOrder[]>(res);
};

export const getAdminOrderByIdApi = async (id: string) => {
	const res = await fetch(`/api/admin/orders/${id}`, { credentials: "include", cache: "no-store" });
	return parse<AdminOrder>(res);
};

export const deleteAdminOrdersApi = async () => {
	const res = await fetch("/api/admin/orders", {
		method: "DELETE",
		credentials: "include",
	});
	return parse<{ deletedOrders: number; deletedTrackings: number }>(res);
};

export const updateAdminOrderStatusApi = async (id: string, payload: { status: string; trackingNumber?: string }) => {
	const res = await fetch(`/api/admin/orders/${id}`, {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<{ message?: string }>(res);
};

export const deleteAdminOrderApi = async (id: string) => {
	const res = await fetch(`/api/admin/orders/${id}`, {
		method: "DELETE",
		credentials: "include",
	});
	return parse<{ message: string; deletedOrderId?: string }>(res);
};

export const getAdminUsersApi = async () => {
	const res = await fetch("/api/admin/users", { credentials: "include", cache: "no-store" });
	return parse<AdminUser[]>(res);
};

export const getAdminUserByIdApi = async (id: string) => {
	if (!id || id === "undefined" || id === "null") {
		throw new Error("Invalid customer id");
	}
	const res = await fetch(`/api/admin/users/${id}`, { credentials: "include", cache: "no-store" });
	return parse<AdminCustomerDetail>(res);
};

export const updateAdminUserApi = async (id: string, payload: { role?: string; status?: string }) => {
	const res = await fetch(`/api/admin/users/${id}`, {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<AdminUser>(res);
};

export const getAdminProductsApi = async (query?: { q?: string; category?: string; status?: string; page?: number; limit?: number }) => {
	const params = new URLSearchParams();
	if (query?.q) params.set("q", query.q);
	if (query?.category) params.set("category", query.category);
	if (query?.status) params.set("status", query.status);
	if (query?.page) params.set("page", String(query.page));
	if (query?.limit) params.set("limit", String(query.limit));

	const res = await fetch(`/api/admin/products${params.toString() ? `?${params.toString()}` : ""}`, { credentials: "include", cache: "no-store" });
	return parse<AdminProductsResponse>(res);
};

export const createAdminProductApi = async (payload: AdminProductInput) => {
	const res = await fetch("/api/products", {
		method: "POST",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<AdminProduct>(res);
};

export const patchAdminProductApi = async (id: string, payload: Record<string, unknown>) => {
	const res = await fetch(`/api/products/${id}`, {
		method: "PUT",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<AdminProduct>(res);
};

export const deleteAdminProductApi = async (id: string) => {
	const res = await fetch(`/api/products/${id}`, { method: "DELETE", credentials: "include" });
	return parse<{ message: string }>(res);
};

export const getAdminCategoriesApi = async () => {
	const res = await fetch("/api/admin/categories", { credentials: "include", cache: "no-store" });
	return parse<AdminCategory[]>(res);
};

export const createAdminCategoryApi = async (payload: {
	name: string;
	slug: string;
	icon?: string;
	description?: string;
	status?: "active" | "hidden";
	featured?: boolean;
	image?: string;
}) => {
	const res = await fetch("/api/admin/categories", {
		method: "POST",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<AdminCategory>(res);
};

export const patchAdminCategoryApi = async (
	id: string,
	payload: { name?: string; slug?: string; icon?: string; description?: string; status?: "active" | "hidden"; featured?: boolean; image?: string }
) => {
	const res = await fetch(`/api/categories/${id}`, {
		method: "PUT",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<AdminCategory>(res);
};

export const deleteAdminCategoryApi = async (id: string) => {
	const res = await fetch(`/api/categories/${id}`, { method: "DELETE", credentials: "include" });
	return parse<{ message: string }>(res);
};

export const deleteEmptyAdminCategoriesApi = async () => {
	const res = await fetch("/api/admin/categories", { method: "DELETE", credentials: "include" });
	return parse<{ message: string; deletedCount: number; skippedCount: number; skipped: Array<{ id: string; name: string; productsUsingCategory: number }> }>(res);
};

export const getAdminNotificationsApi = async (query?: { limit?: number; unreadOnly?: boolean }) => {
	const params = new URLSearchParams();
	if (query?.limit) params.set("limit", String(query.limit));
	if (query?.unreadOnly) params.set("unreadOnly", "true");

	const res = await fetch(`/api/admin/notifications${params.toString() ? `?${params.toString()}` : ""}`, {
		credentials: "include",
		cache: "no-store",
	});
	const payload = await parse<AdminNotificationsResponse | AdminNotification[]>(res);

	if (Array.isArray(payload)) {
		const unreadCount = payload.filter((item) => !(item.isRead ?? item.read ?? false)).length;
		return { items: payload, unreadCount };
	}

	return payload;
};

export const markAdminNotificationReadApi = async (id: string) => {
	const res = await fetch(`/api/admin/notifications/${id}/read`, { method: "PATCH", credentials: "include" });
	return parse<{ message: string }>(res);
};

export const markAllAdminNotificationsReadApi = async () => {
	const res = await fetch("/api/admin/notifications", { method: "PATCH", credentials: "include" });
	return parse<{ message: string; updatedCount?: number }>(res);
};

export const deleteAdminNotificationApi = async (id: string) => {
	const res = await fetch(`/api/admin/notifications/${id}`, {
		method: "DELETE",
		credentials: "include",
	});
	return parse<{ message: string }>(res);
};

export const getAdminReviewsApi = async (status: "all" | "pending" | "approved" | "rejected" = "all") => {
	const query = status && status !== "all" ? `?status=${status}` : "";
	const res = await fetch(`/api/admin/reviews${query}`, { credentials: "include", cache: "no-store" });
	return parse<AdminReview[]>(res);
};

export const updateAdminReviewStatusApi = async (id: string, status: "pending" | "approved" | "rejected") => {
	const res = await fetch(`/api/admin/reviews/${id}/status`, {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ status }),
	});
	return parse<{ _id: string; status: string }>(res);
};

export const deleteAdminReviewApi = async (id: string) => {
	const res = await fetch(`/api/admin/reviews/${id}`, {
		method: "DELETE",
		credentials: "include",
	});
	return parse<{ ok: boolean }>(res);
};

export const getAdminAnalyticsApi = async () => {
	const res = await fetch("/api/admin/analytics", { credentials: "include", cache: "no-store" });
	return parse<AdminAnalyticsResponse>(res);
};

export const getAdminAnalyticsSalesApi = async () => {
	const res = await fetch("/api/admin/analytics/sales", { credentials: "include", cache: "no-store" });
	return parse<{ totalRevenue: number; salesTrend: Array<{ name: string; revenue: number; orders: number }> }>(res);
};

export const getAdminAnalyticsOrdersApi = async () => {
	const res = await fetch("/api/admin/analytics/orders", { credentials: "include", cache: "no-store" });
	return parse<{ totalOrders: number; orderStatusSummary: { pending: number; processing: number; delivered: number; cancelled: number } }>(res);
};

export const getAdminAnalyticsCustomersApi = async () => {
	const res = await fetch("/api/admin/analytics/customers", { credentials: "include", cache: "no-store" });
	return parse<{ totalUsers: number; newUsersLast30Days: number; growthRate: number }>(res);
};

export const getAdminAnalyticsProductsApi = async () => {
	const res = await fetch("/api/admin/analytics/products", { credentials: "include", cache: "no-store" });
	return parse<{ totalProducts: number; lowStockCount: number; categoryPerformance: Array<{ _id: string; name: string; products: number; inStock: number }> }>(res);
};

export const getAdminSalesTrendApi = async (range: "7d" | "30d" = "7d") => {
	const res = await fetch(`/api/admin/analytics/sales-trend?range=${range}`, { credentials: "include", cache: "no-store" });
	return parse<AdminSalesTrendResponse>(res);
};

export const getAdminPerformanceApi = async () => {
	const res = await fetch("/api/admin/analytics/performance", { credentials: "include", cache: "no-store" });
	return parse<AdminPerformanceResponse>(res);
};

export const getAdminTopCategoriesApi = async () => {
	const res = await fetch("/api/admin/analytics/top-categories", { credentials: "include", cache: "no-store" });
	return parse<{ items: AdminTopCategory[] }>(res);
};

export const getAdminTopProductsApi = async (limit = 5) => {
	const res = await fetch(`/api/admin/analytics/top-products?limit=${limit}`, { credentials: "include", cache: "no-store" });
	return parse<{ items: AdminTopProduct[] }>(res);
};

export const getAdminLowStockApi = async (threshold = 15) => {
	const res = await fetch(`/api/admin/inventory/low-stock?threshold=${threshold}`, { credentials: "include", cache: "no-store" });
	return parse<{ items: AdminLowStockItem[]; threshold: number }>(res);
};

export const getAdminInventoryApi = async (query?: { q?: string; status?: "all" | "in_stock" | "low_stock" | "out_of_stock" }) => {
	const params = new URLSearchParams();
	if (query?.q) params.set("q", query.q);
	if (query?.status && query.status !== "all") params.set("status", query.status);

	const res = await fetch(`/api/admin/inventory${params.toString() ? `?${params.toString()}` : ""}`, { credentials: "include", cache: "no-store" });
	return parse<AdminInventoryResponse>(res);
};

export const updateAdminInventoryStockApi = async (id: string, stock: number) => {
	const res = await fetch(`/api/admin/inventory/${id}/stock`, {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ stock }),
	});
	return parse<AdminInventoryStockUpdateResponse>(res);
};

export const getAdminInventoryDetailApi = async (id: string) => {
	const res = await fetch(`/api/admin/inventory/${id}`, { credentials: "include", cache: "no-store" });
	return parse<AdminInventoryDetailResponse>(res);
};

export const updateAdminInventoryApi = async (
	id: string,
	payload: { lowStockThreshold?: number; stock?: number; variants?: Array<{ variantId: string; stock: number }> }
) => {
	const res = await fetch(`/api/admin/inventory/${id}`, {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<AdminInventoryStockUpdateResponse>(res);
};

export const updateAdminVariantStockApi = async (id: string, variantId: string, stock: number) => {
	const res = await fetch(`/api/admin/inventory/${id}/variants/${variantId}`, {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ stock }),
	});
	return parse<AdminInventoryStockUpdateResponse>(res);
};

export const getAdminRecentUsersApi = async (limit = 5) => {
	const res = await fetch(`/api/admin/users/recent?limit=${limit}`, { credentials: "include", cache: "no-store" });
	return parse<{ items: AdminRecentUser[] }>(res);
};

export const getAdminRecentActivityApi = async (limit = 8) => {
	const res = await fetch(`/api/admin/activity/recent?limit=${limit}`, { credentials: "include", cache: "no-store" });
	return parse<{ items: AdminRecentActivity[] }>(res);
};

export const getAdminDashboardActionItemsApi = async () => {
	const res = await fetch("/api/admin/dashboard/action-items", { credentials: "include", cache: "no-store" });
	return parse<{ items: AdminActionItem[] }>(res);
};

export const getAdminPendingActionsApi = async () => {
	const res = await fetch("/api/admin/operations/pending-actions", { credentials: "include", cache: "no-store" });
	return parse<AdminPendingActionsResponse>(res);
};

export const getAdminSettingsApi = async () => {
	const res = await fetch("/api/admin/settings", { credentials: "include", cache: "no-store" });
	return parse<{
		fullName: string;
		email: string;
		orderUpdates: boolean;
		stockAlerts: boolean;
		theme: "light" | "dark" | "system";
		currency: "USD" | "TRY" | "AZN" | "RUB";
	}>(res);
};

export const updateAdminSettingsApi = async (payload: {
	fullName: string;
	email: string;
	orderUpdates: boolean;
	stockAlerts: boolean;
	theme: "light" | "dark" | "system";
	currency: "USD" | "TRY" | "AZN" | "RUB";
}) => {
	const res = await fetch("/api/admin/settings", {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<{ message: string }>(res);
};

export const updateAdminPasswordApi = async (payload: { currentPassword: string; newPassword: string }) => {
	const res = await fetch("/api/admin/settings/password", {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<{ message: string }>(res);
};

export const getAdminBlogPostsApi = async (query?: { q?: string; status?: "all" | "draft" | "published"; limit?: number }) => {
	const params = new URLSearchParams();
	if (query?.q) params.set("q", query.q);
	if (query?.status && query.status !== "all") params.set("status", query.status);
	if (query?.limit) params.set("limit", String(query.limit));

	const res = await fetch(`/api/admin/blog${params.toString() ? `?${params.toString()}` : ""}`, {
		credentials: "include",
		cache: "no-store",
	});
	return parse<AdminBlogPost[]>(res);
};

export const getAdminBlogPostByIdApi = async (id: string) => {
	const res = await fetch(`/api/admin/blog/${id}`, { credentials: "include", cache: "no-store" });
	return parse<AdminBlogPost>(res);
};

export const createAdminBlogPostApi = async (payload: AdminBlogInput) => {
	const res = await fetch("/api/admin/blog", {
		method: "POST",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<AdminBlogPost>(res);
};

export const updateAdminBlogPostApi = async (id: string, payload: Partial<AdminBlogInput>) => {
	const res = await fetch(`/api/admin/blog/${id}`, {
		method: "PUT",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
	return parse<AdminBlogPost>(res);
};

export const deleteAdminBlogPostApi = async (id: string) => {
	const res = await fetch(`/api/admin/blog/${id}`, {
		method: "DELETE",
		credentials: "include",
	});
	return parse<{ message: string }>(res);
};

export const getAdminContactMessagesApi = async (query?: { q?: string; status?: "all" | AdminContactStatus }) => {
	const params = new URLSearchParams();
	if (query?.q) params.set("q", query.q);
	if (query?.status && query.status !== "all") params.set("status", query.status);

	const res = await fetch(`/api/admin/contact${params.toString() ? `?${params.toString()}` : ""}`, {
		credentials: "include",
		cache: "no-store",
	});
	return parse<AdminContactMessage[]>(res);
};

export const getAdminContactMessageByIdApi = async (id: string) => {
	const res = await fetch(`/api/admin/contact/${id}`, { credentials: "include", cache: "no-store" });
	return parse<AdminContactMessage>(res);
};

export const updateAdminContactMessageStatusApi = async (id: string, status: AdminContactStatus) => {
	const res = await fetch(`/api/admin/contact/${id}/status`, {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ status }),
	});
	return parse<AdminContactMessage>(res);
};

export const deleteAdminContactMessageApi = async (id: string) => {
	const res = await fetch(`/api/admin/contact/${id}`, {
		method: "DELETE",
		credentials: "include",
	});
	return parse<{ message: string }>(res);
};
