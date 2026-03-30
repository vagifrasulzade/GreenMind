import {
  createAdminProductApi,
  deleteAdminProductApi,
  getAdminProductsApi,
  patchAdminProductApi,
} from "@/features/admin/api";

export const adminProductsService = {
  list: getAdminProductsApi,
  create: createAdminProductApi,
  update: patchAdminProductApi,
  remove: deleteAdminProductApi,
};
