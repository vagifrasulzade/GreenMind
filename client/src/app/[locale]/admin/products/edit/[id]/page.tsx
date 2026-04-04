"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";

import { ProductForm } from "@/components/admin/ProductForm";
import { patchAdminProductApi, type AdminProductInput } from "@/features/admin/api";
import { useScopedI18n } from "@/i18n/provider";

export default function AdminEditProductPage() {
  const adminT = useScopedI18n("admin");
  const params = useParams<{ id: string }>();
  const productId = params?.id || "";
  const [loading, setLoading] = useState(true);
  const [initialData, setInitialData] = useState<Partial<AdminProductInput> | undefined>(undefined);

  useEffect(() => {
    const load = async () => {
      if (!productId) return;
      setLoading(true);
      try {
        const productRes = await fetch(`/api/products/${productId}`, { cache: "no-store" }).then((res) => res.json());

        const found = productRes && !productRes.message ? productRes : null;
        if (found) {
          setInitialData({
            name: found.name || "",
            slug: found.slug || "",
            sku: found.sku || "",
            category: typeof found.category === "object" ? found.category?._id || "" : found.category || "",
            price: Number(found.price || 0),
            discountPrice: Number(found.comparePrice || 0),
            stock: Number(found.stock || 0),
            shortDescription: found.shortDescription || "",
            description: found.description || "",
            status: found.status || "active",
            isBestSeller: Boolean(found.isBestSeller || found.isBestSelling),
            isFeatured: Boolean(found.isFeatured),
            image: found.image || found.images?.[0] || "",
            images: Array.isArray(found.images) ? found.images : found.image ? [found.image] : [],
            tags: Array.isArray(found.tags) ? found.tags : [],
            variants:
              Array.isArray(found.variants) && found.variants.length > 0
                ? found.variants.map((variant: { size?: string; price?: number; discountPrice?: number; stock?: number; sku?: string; isDefault?: boolean; isActive?: boolean }) => ({
                    size: variant.size || "",
                    price: Number(variant.price || 0),
                    discountPrice: Number(variant.discountPrice || 0),
                    stock: Number(variant.stock || 0),
                    sku: variant.sku || "",
                    isDefault: Boolean(variant.isDefault),
                    isActive: typeof variant.isActive === "boolean" ? variant.isActive : true,
                  }))
                : [{ size: found.size || "M", price: Number(found.price || 0), discountPrice: Number(found.comparePrice || 0), stock: Number(found.stock || 0), sku: "", isDefault: true, isActive: true }],
          });
        } else {
          toast.error(adminT.t("productsPage.errorsEdit.details"));
        }
      } catch {
        toast.error(adminT.t("productsPage.errorsEdit.load"));
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [adminT, productId]);

  const handleUpdate = async (values: AdminProductInput) => {
    if (!productId) {
      throw new Error(adminT.t("productsPage.errorsEdit.invalidId"));
    }
    await patchAdminProductApi(productId, values);
  };

  return (
    <ProductForm
      mode="edit"
      title={adminT.t("productsPage.editTitle")}
      description={adminT.t("productsPage.editDescription")}
      initialData={initialData}
      loadingInitial={loading}
      onSubmit={handleUpdate}
      saveLabel={adminT.t("productsPage.saveChanges")}
    />
  );
}
