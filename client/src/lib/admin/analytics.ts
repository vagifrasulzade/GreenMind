import {
  getAdminAnalyticsApi,
  getAdminDashboardApi,
  getAdminOrdersOverviewApi,
  getAdminRevenueApi,
  getAdminNotificationsApi,
} from "@/features/admin/api";

export const adminAnalyticsService = {
  summary: getAdminDashboardApi,
  ordersOverview: getAdminOrdersOverviewApi,
  revenue: getAdminRevenueApi,
  analytics: getAdminAnalyticsApi,
  activity: async () => {
    const data = await getAdminNotificationsApi();
    return data.items;
  },
};
