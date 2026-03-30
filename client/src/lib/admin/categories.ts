import {
  createAdminCategoryApi,
  deleteAdminCategoryApi,
  getAdminCategoriesApi,
  patchAdminCategoryApi,
} from "@/features/admin/api";

export const adminCategoriesService = {
  list: getAdminCategoriesApi,
  create: createAdminCategoryApi,
  update: patchAdminCategoryApi,
  remove: deleteAdminCategoryApi,
};
