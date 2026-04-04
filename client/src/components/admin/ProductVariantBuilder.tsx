"use client";

import type { Control, FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form";

import type { AdminProductFormInput } from "@/lib/validations/admin-product";
import { ProductVariantsBuilder } from "@/components/admin/ProductVariantsBuilder";

type ProductVariantBuilderProps = {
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

export function ProductVariantBuilder(props: ProductVariantBuilderProps) {
  return <ProductVariantsBuilder {...props} />;
}
