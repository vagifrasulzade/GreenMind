"use client";

import { BlogForm } from "@/components/admin/BlogForm";
import { createAdminBlogPostApi } from "@/features/admin/api";
import type { AdminBlogInput } from "@/features/admin/types";
import { useScopedI18n } from "@/i18n/provider";

export default function AdminCreateBlogPage() {
  const adminT = useScopedI18n("admin");
  const handleCreate = async (values: AdminBlogInput) => {
    await createAdminBlogPostApi(values);
  };

  return (
    <BlogForm
      mode="create"
      title={adminT.t("blogForm.createTitle")}
      description={adminT.t("blogForm.createDescription")}
      onSubmit={handleCreate}
      saveLabel={adminT.t("blogForm.publishPost")}
    />
  );
}
