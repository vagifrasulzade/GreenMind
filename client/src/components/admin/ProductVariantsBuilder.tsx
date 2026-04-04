"use client";

import { Plus, Sparkles, Trash2 } from "lucide-react";
import type { Control, FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form";
import { useFieldArray } from "react-hook-form";

import type { AdminProductFormInput } from "@/lib/validations/admin-product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useScopedI18n } from "@/i18n/provider";

type ProductVariantsBuilderProps = {
  control: Control<AdminProductFormInput>;
  register: UseFormRegister<AdminProductFormInput>;
  setValue: UseFormSetValue<AdminProductFormInput>;
  watch: UseFormWatch<AdminProductFormInput>;
  errors: FieldErrors<AdminProductFormInput>;
  optionValues?: string[];
  optionLabel?: string;
  optionPlaceholder?: string;
  skuPrefix?: string;
};

export function ProductVariantsBuilder({
  control,
  register,
  setValue,
  watch,
  errors,
  optionValues = ["S", "M", "L", "XL"],
  optionLabel,
  optionPlaceholder,
  skuPrefix,
}: ProductVariantsBuilderProps) {
  const adminT = useScopedI18n("admin");
  const sizeOptions = optionValues.map((value) => ({ value, label: value }));
  const resolvedOptionLabel = optionLabel || adminT.t("productForm.variants.size");
  const resolvedPlaceholder = optionPlaceholder || adminT.t("productForm.variants.selectSize");
  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  const variants = watch("variants");
  const productName = watch("name");
  const productSlug = watch("slug");

  const normalizeSkuToken = (value: string, fallback: string) => {
    const normalized = String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    return normalized || fallback;
  };

  const buildSku = (variantIndex: number) => {
    const categoryToken = normalizeSkuToken(skuPrefix || "product", "product");
    const productToken = normalizeSkuToken(productSlug || productName || "item", "item");
    const optionToken = normalizeSkuToken(variants[variantIndex]?.size || optionValues[0] || "std", "std");
    const randomCode = Math.floor(10000 + Math.random() * 90000);
    return `${categoryToken}-${productToken}-${optionToken}-${randomCode}`;
  };

  const setDefaultVariant = (index: number) => {
    variants.forEach((_, idx) => {
      setValue(`variants.${idx}.isDefault`, idx === index);
    });
  };

  const clampNonNegative = (path: `variants.${number}.price` | `variants.${number}.discountPrice` | `variants.${number}.stock`, rawValue: string) => {
    const numeric = Number(rawValue);
    if (Number.isNaN(numeric) || numeric < 0) {
      setValue(path, 0, { shouldValidate: true, shouldDirty: true });
    }
  };

  return (
    <section className="space-y-5 rounded-2xl border border-zinc-200 bg-zinc-50/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">{adminT.t("productForm.variants.title")}</h3>
          <p className="text-xs text-zinc-500">{adminT.t("productForm.variants.subtitle")}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-10 rounded-xl"
          onClick={() =>
            append({
              size: "",
              price: 0,
              discountPrice: 0,
              stock: 0,
              sku: "",
              isDefault: fields.length === 0,
              isActive: true,
            })
          }
        >
          <Plus className="mr-2 h-4 w-4" />
          {adminT.t("productForm.variants.add")}
        </Button>
      </div>

      <div className="space-y-5">
        {fields.map((field, index) => (
          <article key={field.id} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,24,40,0.05)]">
            <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3">
              <p className="text-sm font-semibold text-zinc-900">{adminT.t("productForm.variants.variant", { index: index + 1 })}</p>
              <Button type="button" variant="ghost" size="icon" className="h-9 w-9 rounded-lg" onClick={() => remove(index)}>
                <Trash2 className="h-4 w-4 text-rose-500" />
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-12">
              <div className="md:col-span-4">
                <Label className="mb-2 block text-xs">{resolvedOptionLabel}</Label>
                <Select value={watch(`variants.${index}.size`) || ""} onValueChange={(value) => setValue(`variants.${index}.size`, value, { shouldValidate: true })}>
                  <SelectTrigger className="h-11 w-full rounded-xl px-3 text-sm font-medium">
                    <SelectValue placeholder={resolvedPlaceholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {sizeOptions.map((size) => (
                      <SelectItem key={size.value} value={size.value}>
                        {size.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.variants?.[index]?.size ? <p className="mt-1 text-xs text-rose-500">{errors.variants[index]?.size?.message}</p> : null}
              </div>

              <div className="md:col-span-3">
                <Label className="mb-2 block text-xs">{adminT.t("productForm.variants.price")}</Label>
                <Input
                  type="number"
                  min={0}
                  className="h-11 rounded-xl"
                  placeholder="25"
                  {...register(`variants.${index}.price`)}
                  onBlur={(e) => clampNonNegative(`variants.${index}.price`, e.target.value)}
                />
                {errors.variants?.[index]?.price ? <p className="mt-1 text-xs text-rose-500">{errors.variants[index]?.price?.message}</p> : null}
              </div>

              <div className="md:col-span-3">
                <Label className="mb-2 block text-xs">{adminT.t("productForm.variants.discount")}</Label>
                <Input
                  type="number"
                  min={0}
                  className="h-11 rounded-xl"
                  placeholder="22"
                  {...register(`variants.${index}.discountPrice`)}
                  onBlur={(e) => clampNonNegative(`variants.${index}.discountPrice`, e.target.value)}
                />
                {errors.variants?.[index]?.discountPrice ? <p className="mt-1 text-xs text-rose-500">{errors.variants[index]?.discountPrice?.message}</p> : null}
              </div>

              <div className="md:col-span-2">
                <Label className="mb-2 block text-xs">{adminT.t("productForm.variants.stock")}</Label>
                <Input
                  type="number"
                  min={0}
                  className="h-11 rounded-xl"
                  placeholder="12"
                  {...register(`variants.${index}.stock`)}
                  onBlur={(e) => clampNonNegative(`variants.${index}.stock`, e.target.value)}
                />
                {errors.variants?.[index]?.stock ? <p className="mt-1 text-xs text-rose-500">{errors.variants[index]?.stock?.message}</p> : null}
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-12">
              <div className="md:col-span-7">
                <Label className="mb-2 block text-xs">{adminT.t("productForm.variants.sku")}</Label>
                <div className="flex gap-2">
                  <Input className="h-11 rounded-xl" placeholder="HOME-S-543233" {...register(`variants.${index}.sku`)} />
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 rounded-xl px-3 sm:shrink-0"
                    onClick={() => setValue(`variants.${index}.sku`, buildSku(index), { shouldDirty: true })}
                  >
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                    {adminT.t("productForm.variants.auto")}
                  </Button>
                </div>
              </div>

              <div className="md:col-span-5">
                <Label className="mb-2 block text-xs">{adminT.t("productForm.variants.state")}</Label>
                <div className="grid gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-2 sm:grid-cols-2">
                  <label className="flex h-9 items-center justify-between rounded-lg bg-white px-2.5 text-xs text-zinc-700">
                    <span>{adminT.t("productForm.variants.default")}</span>
                    <Switch checked={Boolean(variants[index]?.isDefault)} onCheckedChange={() => setDefaultVariant(index)} />
                  </label>
                  <label className="flex h-9 items-center justify-between rounded-lg bg-white px-2.5 text-xs text-zinc-700">
                    <span>{adminT.t("productForm.variants.active")}</span>
                    <Switch
                      checked={Boolean(variants[index]?.isActive)}
                      onCheckedChange={(checked) => setValue(`variants.${index}.isActive`, checked)}
                    />
                  </label>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {errors.variants?.message ? <p className="text-xs text-rose-500">{errors.variants.message}</p> : null}
    </section>
  );
}
