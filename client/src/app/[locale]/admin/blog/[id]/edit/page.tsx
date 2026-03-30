"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";

import { BlogForm } from "@/components/admin/BlogForm";
import { getAdminBlogPostByIdApi, updateAdminBlogPostApi } from "@/features/admin/api";
import type { AdminBlogInput } from "@/features/admin/types";
import { useScopedI18n } from "@/i18n/provider";

export default function AdminEditBlogPage() {
  const adminT = useScopedI18n("admin");
  const params = useParams<{ id: string }>();
  const postId = params?.id || "";
  const tRef = useRef(adminT);

  const [loading, setLoading] = useState(true);
  const [initialData, setInitialData] = useState<Partial<AdminBlogInput> | undefined>(undefined);

  useEffect(() => {
    tRef.current = adminT;
  }, [adminT]);

  useEffect(() => {
    const load = async () => {
      if (!postId) return;
      setLoading(true);
      try {
        const found = await getAdminBlogPostByIdApi(postId);
        setInitialData({
          title: found.title || "",
          slug: found.slug || "",
          excerpt: found.excerpt || "",
          content: found.content || "",
          coverImage: found.coverImage || "",
          tags: Array.isArray(found.tags) ? found.tags : [],
          category: found.category || tRef.current.t("blogPage.general"),
          author: found.author || tRef.current.t("blogPage.defaultAuthor"),
          status: found.status || "draft",
          publishedAt: found.publishedAt || null,
          seoTitle: found.seoTitle || "",
          seoDescription: found.seoDescription || "",
        });
      } catch {
        toast.error(tRef.current.t("blogForm.errors.load"));
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [postId]);

  const handleUpdate = async (values: AdminBlogInput) => {
    if (!postId) throw new Error(adminT.t("blogForm.errors.invalidId"));
    await updateAdminBlogPostApi(postId, values);
  };

  return (
    <BlogForm
      mode="edit"
      title={adminT.t("blogForm.editTitle")}
      description={adminT.t("blogForm.editDescription")}
      initialData={initialData}
      loadingInitial={loading}
      onSubmit={handleUpdate}
      saveLabel={adminT.t("blogForm.updateAndPublish")}
    />
  );
}
