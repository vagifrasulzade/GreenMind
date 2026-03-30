import { adminLoginApi, adminLogoutApi, adminMeApi } from "@/features/admin/api";

export const adminAuthService = {
  login: adminLoginApi,
  logout: adminLogoutApi,
  me: adminMeApi,
};
