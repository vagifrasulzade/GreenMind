"use client";

import type { ProductVariant } from "@/types/product";
import { getVariantKey, isVariantSelectable } from "@/lib/product-variants";

type ProductVariantSelectorProps = {
  variants: ProductVariant[];
  selectedKey: string;
  onChange: (key: string) => void;
  label?: string;
  itemLabel?: string;
};

export function ProductVariantSelector({
  variants,
  selectedKey,
  onChange,
  label = "Select Size",
  itemLabel = "Size",
}: ProductVariantSelectorProps) {
  if (!variants.length) {
    return null;
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-zinc-900">{label}</p>
      <div className="flex flex-wrap gap-2">
        {variants.map((variant, index) => {
          const key = getVariantKey(variant, index);
          const selected = selectedKey === key;
          const disabled = !isVariantSelectable(variant);
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => onChange(key)}
              className={`min-w-12 rounded-xl border px-3 py-2 text-sm font-medium transition ${
                selected
                  ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                  : disabled
                    ? "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-emerald-300"
              }`}
              aria-pressed={selected}
              aria-label={`${itemLabel} ${variant.size}${disabled ? " unavailable" : ""}`}
            >
              {variant.size}
            </button>
          );
        })}
      </div>
    </div>
  );
}
