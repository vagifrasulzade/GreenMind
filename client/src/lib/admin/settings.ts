import { getAdminSettingsApi, updateAdminPasswordApi, updateAdminSettingsApi } from "@/features/admin/api";

export const adminSettingsService = {
  get: getAdminSettingsApi,
  update: updateAdminSettingsApi,
  updatePassword: updateAdminPasswordApi,
};
