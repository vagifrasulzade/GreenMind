"use client";

import { ProductForm } from "@/components/admin/ProductForm";
import { createAdminProductApi } from "@/features/admin/api";
import type { AdminProductInput } from "@/features/admin/types";
import { useScopedI18n } from "@/i18n/provider";

export default function AdminCreateProductPage() {
  const adminT = useScopedI18n("admin");
  const handleCreate = async (values: AdminProductInput) => {
    await createAdminProductApi(values);
  };

  return (
    <ProductForm
      mode="create"
      title={adminT.t("productsPage.createTitle")}
      description={adminT.t("productsPage.createDescription")}
      onSubmit={handleCreate}
      saveLabel={adminT.t("productsPage.saveProduct")}
    />
  );
}
