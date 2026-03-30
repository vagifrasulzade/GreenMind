import { getAdminUsersApi, updateAdminUserApi } from "@/features/admin/api";

export const adminUsersService = {
  list: getAdminUsersApi,
  update: updateAdminUserApi,
};
