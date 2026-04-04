"use client";

import { useEffect, useMemo, useState } from "react";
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
import { Switch } from "@/components/ui/switch";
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

const PLANT_SIZE_OPTIONS = ["S", "M", "L", "XL"] as const;
const GARDENING_UNIT_OPTIONS = ["250 g", "500 g", "1 kg", "2 kg", "5 kg", "10 kg"] as const;

type VariantMode = "plant" | "gardening" | "accessories";

const defaultValues: AdminProductFormInput = {
  name: "",
  slug: "",
  sku: "",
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
  const [categories, setCategories] = useState<Array<{ _id: string; name: string; slug?: string }>>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [useSizeBasedStock, setUseSizeBasedStock] = useState(true);

  const {
    register,
    handleSubmit,
    control,
    watch,
    getValues,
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
  const variants = useWatch({ control, name: "variants" }) || [];
  const productName = useWatch({ control, name: "name" });
  const productSlug = useWatch({ control, name: "slug" });
  const status = useWatch({ control, name: "status" });
  const selectedCategoryId = useWatch({ control, name: "category" });
  const manualPrice = useWatch({ control, name: "price" });
  const manualStock = useWatch({ control, name: "stock" });
  const totalSizeStock = variants.reduce((sum, item) => sum + Number(item?.stock || 0), 0);
  const selectedCategory = categories.find((item) => item._id === selectedCategoryId);
  const hasCategorySelection = Boolean(String(selectedCategoryId || "").trim());
  const isCategoryResolved = !hasCategorySelection || Boolean(selectedCategory);
  const selectedCategorySlug = String(selectedCategory?.slug || selectedCategory?.name || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  const variantMode: VariantMode = selectedCategorySlug === "accessories" ? "accessories" : selectedCategorySlug === "gardening" ? "gardening" : "plant";
  const supportsVariants = variantMode !== "accessories";
  const variantOptionValues = useMemo(
    () => (variantMode === "gardening" ? [...GARDENING_UNIT_OPTIONS] : [...PLANT_SIZE_OPTIONS]),
    [variantMode]
  );
  const variantOptionLabel = variantMode === "gardening" ? "Unit" : "Size";
  const variantOptionPlaceholder = variantMode === "gardening" ? "Select unit" : "Select size";

  const slugify = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  const generateProductSku = () => {
    const categoryToken = slugify(selectedCategorySlug || "product") || "product";
    const productToken = slugify(productSlug || productName || "item") || "item";
    const randomCode = Math.floor(10000 + Math.random() * 90000);
    return `${categoryToken}-${productToken}-${randomCode}`;
  };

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

    const nextVariants = Array.isArray(initialData.variants) ? initialData.variants : [];
    setUseSizeBasedStock(nextVariants.length > 1);
  }, [initialData, reset]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const items = await getAdminCategoriesApi();
        if (Array.isArray(items)) {
          setCategories(items.map((item: AdminCategory) => ({ _id: item._id, name: item.name, slug: item.slug })));
        }
      } catch {
        setCategories([]);
      }
    };

    void loadCategories();
  }, []);

  useEffect(() => {
    // In edit mode, wait until category metadata is loaded before remapping variant values.
    if (!isCategoryResolved) return;

    const currentVariants = Array.isArray(getValues("variants")) ? getValues("variants") : [];
    const currentSizes = Array.isArray(getValues("sizes")) ? getValues("sizes") : [];

    if (!supportsVariants) {
      if (currentVariants.length > 0) {
        const defaultVariant = currentVariants.find((item) => item?.isDefault) || currentVariants[0];
        const nextPrice = Number(defaultVariant?.price || 0);
        const nextStock = currentVariants.reduce((sum, item) => sum + Number(item?.stock || 0), 0);

        if (Number(getValues("price") || 0) !== nextPrice) {
          setValue("price", nextPrice, { shouldDirty: true, shouldValidate: true });
        }
        if (Number(getValues("stock") || 0) !== nextStock) {
          setValue("stock", nextStock, { shouldDirty: true, shouldValidate: true });
        }
      }

      if (useSizeBasedStock) setUseSizeBasedStock(false);
      if (currentVariants.length > 0) setValue("variants", [], { shouldDirty: true, shouldValidate: true });
      if (currentSizes.length > 0) setValue("sizes", [], { shouldDirty: true, shouldValidate: true });
      return;
    }

    if (currentVariants.length > 0) {
      let hasAnyChange = false;
      const used = new Set<string>();
      const normalized = currentVariants.slice(0, variantOptionValues.length).map((variant, index) => {
        const raw = String(variant?.size || "").trim();
        const matched = variantOptionValues.find((option) => option.toLowerCase() === raw.toLowerCase() && !used.has(option));
        const fallback = variantOptionValues[index] || variantOptionValues[variantOptionValues.length - 1];
        const nextSize = matched || fallback;
        used.add(nextSize);
        if (nextSize !== raw) hasAnyChange = true;
        return { ...variant, size: nextSize };
      });

      if (currentVariants.length > variantOptionValues.length) {
        hasAnyChange = true;
      }

      if (hasAnyChange) {
        setValue("variants", normalized, { shouldDirty: true, shouldValidate: true });
      }
    }
  }, [isCategoryResolved, supportsVariants, variantOptionValues, getValues, setValue, useSizeBasedStock]);

  const submit = async (values: AdminProductInput) => {
    try {
      const normalizedVariants = Array.isArray(values.variants)
        ? values.variants.map((variant, index) => ({
            ...variant,
            isDefault: Boolean(variant.isDefault ?? index === 0),
          }))
        : [];
      const shouldUseSizeBasedStock = useSizeBasedStock && supportsVariants;
      const sizePayload = shouldUseSizeBasedStock
        ? normalizedVariants.map((variant) => ({
            name: variant.size,
            price: Number(variant.price || 0),
            stock: Number(variant.stock || 0),
          }))
        : [];

      await onSubmit({
        ...values,
        price: shouldUseSizeBasedStock ? Number(normalizedVariants.find((item) => item.isDefault)?.price || normalizedVariants[0]?.price || values.price || 0) : Number(values.price || 0),
        stock: shouldUseSizeBasedStock ? totalSizeStock : Number(values.stock || 0),
        variants: shouldUseSizeBasedStock ? normalizedVariants : [],
        sizes: shouldUseSizeBasedStock ? sizePayload : [],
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
              <Label htmlFor="sku">SKU</Label>
              <div className="flex items-center gap-2">
                <Input id="sku" className="h-11 rounded-xl border-zinc-200" placeholder="accessories-item-12345" {...register("sku")} />
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-xl"
                  onClick={() => setValue("sku", generateProductSku(), { shouldValidate: true, shouldDirty: true })}
                >
                  Generate
                </Button>
              </div>
              {errors.sku ? <p className="text-xs text-rose-500">{errors.sku.message}</p> : null}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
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
            <div className="hidden md:block" />
          </div>

          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50/60 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-900">Size-based stock</p>
                <p className="text-xs text-zinc-500">
                  {variantMode === "accessories"
                    ? "Accessories do not use size or unit variants."
                    : variantMode === "gardening"
                      ? "Enable unit-based variants to auto-calculate total stock."
                      : "Enable size-based variants to auto-calculate total stock."}
                </p>
              </div>
              {supportsVariants ? (
                <Switch
                  checked={useSizeBasedStock}
                  onCheckedChange={(checked) => {
                    setUseSizeBasedStock(checked);
                    if (checked && (!Array.isArray(watch("variants")) || watch("variants").length === 0)) {
                      setValue(
                        "variants",
                        [
                          {
                            size: variantOptionValues[0],
                            price: Number(manualPrice || 0),
                            discountPrice: 0,
                            stock: Number(manualStock || 0),
                            sku: "",
                            isDefault: true,
                            isActive: true,
                          },
                        ],
                        {
                          shouldDirty: true,
                          shouldValidate: true,
                        }
                      );
                    }
                  }}
                />
              ) : null}
            </div>

            {useSizeBasedStock && supportsVariants ? (
              <>
                <ProductVariantBuilder
                  control={control}
                  register={register}
                  setValue={setValue}
                  watch={watch}
                  errors={errors}
                  optionValues={variantOptionValues}
                  optionLabel={variantOptionLabel}
                  optionPlaceholder={variantOptionPlaceholder}
                  skuPrefix={selectedCategorySlug || "product"}
                />
                <div className="space-y-2">
                  <Label>Total Stock (Auto)</Label>
                  <Input value={String(totalSizeStock)} readOnly className="h-11 rounded-xl border-zinc-200 bg-zinc-100" />
                </div>
              </>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="price">Price</Label>
                  <Input id="price" type="number" min={0} className="h-11 rounded-xl border-zinc-200" {...register("price", { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock</Label>
                  <Input id="stock" type="number" min={0} className="h-11 rounded-xl border-zinc-200" {...register("stock", { valueAsNumber: true })} />
                </div>
              </div>
            )}
          </div>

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
            {errors.image ? <p className="mt-2 text-xs text-rose-500">{errors.image.message}</p> : null}
            {errors.images?.message ? <p className="mt-1 text-xs text-rose-500">{errors.images.message}</p> : null}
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

