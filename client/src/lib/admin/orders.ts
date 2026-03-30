import { getAdminOrdersApi, updateAdminOrderStatusApi } from "@/features/admin/api";

export const adminOrdersService = {
  list: getAdminOrdersApi,
  updateStatus: updateAdminOrderStatusApi,
};
