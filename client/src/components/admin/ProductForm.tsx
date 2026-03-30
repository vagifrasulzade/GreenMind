"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { getAdminCategoriesApi, type AdminProductInput } from "@/features/admin/api";
import type { AdminCategory } from "@/features/admin/types";
import { ProductImagesField } from "@/components/admin/ProductImagesField";
import { ProductSettingsSidebar } from "@/components/admin/ProductSettingsSidebar";
import { ProductVariantBuilder } from "@/components/admin/ProductVariantBuilder";
import { adminProductSchema, type AdminProductFormInput } from "@/lib/validations/admin-product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useScopedI18n } from "@/i18n/provider";

type ProductFormProps = {
  mode: "create" | "edit";
  title: string;
  description: string;
  initialData?: Partial<AdminProductInput>;
  loadingInitial?: boolean;
  onSubmit: (values: AdminProductInput) => Promise<void>;
  saveLabel?: string;
};

const defaultValues: AdminProductFormInput = {
  name: "",
  slug: "",
  category: "",
  price: 0,
  discountPrice: 0,
  stock: 0,
  shortDescription: "",
  description: "",
  tags: [],
  images: [],
  variants: [{ size: "M", price: 0, discountPrice: 0, stock: 0, sku: "", isDefault: true, isActive: true }],
  status: "active",
  isBestSeller: false,
  isFeatured: false,
  image: "",
};

export function ProductForm({ mode, title, description, initialData, loadingInitial, onSubmit, saveLabel }: ProductFormProps) {
  const adminT = useScopedI18n("admin");
  const params = useParams<{ locale?: string }>();
  const productsHref = params?.locale ? `/${params.locale}/admin/products` : "/admin/products";
  const [categories, setCategories] = useState<Array<{ _id: string; name: string }>>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AdminProductFormInput, unknown, AdminProductInput>({
    resolver: zodResolver(adminProductSchema),
    defaultValues,
  });

  const isBestSeller = useWatch({ control, name: "isBestSeller" });
  const isFeatured = useWatch({ control, name: "isFeatured" });
  const imageUrl = useWatch({ control, name: "image" });
  const images = useWatch({ control, name: "images" }) || [];
  const productName = useWatch({ control, name: "name" });
  const productSlug = useWatch({ control, name: "slug" });
  const status = useWatch({ control, name: "status" });

  const slugify = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  useEffect(() => {
    if (!productName) return;
    if (!productSlug) {
      setValue("slug", slugify(productName), { shouldValidate: true });
    }
  }, [productName, productSlug, setValue]);

  useEffect(() => {
    if (!initialData) return;

    reset({
      ...defaultValues,
      ...initialData,
      isBestSeller: Boolean(initialData.isBestSeller),
      isFeatured: Boolean(initialData.isFeatured),
      images: Array.isArray(initialData.images) ? initialData.images : initialData.image ? [initialData.image] : [],
      variants: Array.isArray(initialData.variants) && initialData.variants.length > 0 ? initialData.variants : defaultValues.variants,
      tags: Array.isArray(initialData.tags) ? initialData.tags : [],
    });
  }, [initialData, reset]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const items = await getAdminCategoriesApi();
        if (Array.isArray(items)) {
          setCategories(items.map((item: AdminCategory) => ({ _id: item._id, name: item.name })));
        }
      } catch {
        setCategories([]);
      }
    };

    void loadCategories();
  }, []);

  const submit = async (values: AdminProductInput) => {
    try {
      await onSubmit({
        ...values,
        isBestSeller: Boolean(values.isBestSeller),
        isFeatured: Boolean(values.isFeatured),
      });
      if (mode === "edit") {
        toast.success(adminT.t("productForm.updated"));
      } else {
        toast.success(adminT.t("productForm.created"));
        reset(defaultValues);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : mode === "edit" ? adminT.t("productForm.errors.update") : adminT.t("productForm.errors.create"));
    }
  };

  const onImageFileChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const picked = Array.from(files).slice(0, 4);
    setUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of picked) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "greenmind/products");
        const res = await fetch("/api/upload/cloudinary", { method: "POST", body: formData });
        const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
        if (!res.ok || !data.url) {
          throw new Error(data.message || adminT.t("productForm.errors.upload"));
        }
        uploadedUrls.push(data.url);
      }

      const combined = [...images, ...uploadedUrls].slice(0, 4);
      setValue("images", combined, { shouldValidate: true, shouldDirty: true });
      setValue("image", combined[0] || "", { shouldValidate: true, shouldDirty: true });
      toast.success(
        uploadedUrls.length === 1
          ? adminT.t("productForm.uploadedCount", { count: uploadedUrls.length })
          : adminT.t("productForm.uploadedCountPlural", { count: uploadedUrls.length })
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : adminT.t("productForm.errors.upload"));
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImageAt = (index: number) => {
    const next = images.filter((_, idx) => idx !== index);
    setValue("images", next, { shouldValidate: true, shouldDirty: true });
    setValue("image", next[0] || "", { shouldValidate: true, shouldDirty: true });
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">{adminT.t("productForm.badge")}</p>
          <Button asChild type="button" variant="outline" className="h-9 rounded-lg border-zinc-200 px-3">
            <Link href={productsHref}>
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              {adminT.t("productForm.back")}
            </Link>
          </Button>
        </div>
        <h2 className="text-2xl font-bold text-zinc-900">{title}</h2>
        <p className="text-sm text-zinc-500">{description}</p>
      </section>

      <form onSubmit={handleSubmit(submit)} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(340px,1fr)]">
        <section className="space-y-6 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="space-y-2.5">
            <Label htmlFor="name">{adminT.t("productForm.name")}</Label>
            <Input id="name" className="h-11 rounded-xl border-zinc-200" placeholder={adminT.t("productForm.namePlaceholder")} {...register("name")} />
            {errors.name ? <p className="text-xs text-rose-500">{errors.name.message}</p> : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2.5">
              <Label htmlFor="slug">{adminT.t("productForm.slug")}</Label>
              <div className="flex items-center gap-2">
                <Input id="slug" className="h-11 rounded-xl border-zinc-200" placeholder={adminT.t("productForm.slugPlaceholder")} {...register("slug")} />
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-xl"
                  onClick={() => setValue("slug", slugify(productName || ""), { shouldValidate: true, shouldDirty: true })}
                >
                  {adminT.t("productForm.generate")}
                </Button>
              </div>
              {errors.slug ? <p className="text-xs text-rose-500">{errors.slug.message}</p> : null}
            </div>
            <div className="space-y-2.5">
              <Label>{adminT.t("productForm.category")}</Label>
              <Select value={watch("category")} onValueChange={(value) => setValue("category", value, { shouldValidate: true, shouldDirty: true })}>
                <SelectTrigger className="h-11 rounded-xl border-zinc-200">
                  <SelectValue placeholder={adminT.t("productForm.chooseCategory")} />
                </SelectTrigger>
                <SelectContent>
                  {categories.length > 0 ? (
                    categories.map((item) => (
                      <SelectItem key={item._id} value={item._id}>
                        {item.name}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-sm text-zinc-500">{adminT.t("productForm.noCategories")}</div>
                  )}
                </SelectContent>
              </Select>
              {errors.category ? <p className="text-xs text-rose-500">{errors.category.message}</p> : null}
            </div>
          </div>

          <ProductVariantBuilder control={control} register={register} setValue={setValue} watch={watch} errors={errors} />

          <div className="space-y-2.5">
            <Label htmlFor="shortDescription">{adminT.t("productForm.shortDescription")}</Label>
            <Input id="shortDescription" className="h-11 rounded-xl border-zinc-200" placeholder={adminT.t("productForm.shortDescriptionPlaceholder")} {...register("shortDescription")} />
          </div>

          <div className="space-y-2.5">
            <Label htmlFor="description">{adminT.t("productForm.description")}</Label>
            <Textarea id="description" className="min-h-32 rounded-xl border-zinc-200" placeholder={adminT.t("productForm.descriptionPlaceholder")} {...register("description")} />
            {errors.description ? <p className="text-xs text-rose-500">{errors.description.message}</p> : null}
          </div>

          <div className="space-y-2.5">
            <Label htmlFor="tags">{adminT.t("productForm.tags")}</Label>
            <Input
              id="tags"
              className="h-11 rounded-xl border-zinc-200"
              placeholder={adminT.t("productForm.tagsPlaceholder")}
              value={(watch("tags") || []).join(", ")}
              onChange={(e) =>
                setValue(
                  "tags",
                  e.target.value
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                  { shouldValidate: true, shouldDirty: true }
                )
              }
            />
            <p className="text-xs text-zinc-500">{adminT.t("productForm.tagsHint")}</p>
          </div>
        </section>

        <aside className="space-y-4 xl:sticky xl:top-6">
          <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <ProductImagesField
              images={images}
              imageUrl={imageUrl || ""}
              uploading={uploadingImage}
              onPickFiles={onImageFileChange}
              onRemoveImage={removeImageAt}
              imageInputProps={register("image")}
            />
          </section>

          <ProductSettingsSidebar
            status={status || "active"}
            isBestSeller={Boolean(isBestSeller)}
            isFeatured={Boolean(isFeatured)}
            onStatusChange={(value) => setValue("status", value, { shouldValidate: true, shouldDirty: true })}
            onBestSellerChange={(checked) => setValue("isBestSeller", checked, { shouldValidate: true, shouldDirty: true })}
            onFeaturedChange={(checked) => setValue("isFeatured", checked, { shouldValidate: true, shouldDirty: true })}
            submitting={isSubmitting}
            loading={loadingInitial}
            saveLabel={saveLabel || (mode === "edit" ? adminT.t("productsPage.saveChanges") : adminT.t("productsPage.saveProduct"))}
          />

          {mode === "edit" ? (
            <p className="text-xs text-zinc-500">{isDirty ? adminT.t("productForm.unsaved") : adminT.t("productForm.noUnsaved")}</p>
          ) : null}
        </aside>
      </form>
    </div>
  );
}

