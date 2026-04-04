import { RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { CategoryList } from "@/components/product/shop/category-list";
import { CategorySelect } from "@/components/product/shop/category-select";
import { GARDENING_UNIT_OPTIONS, ProductCategory, SIZE_OPTIONS } from "@/components/product/shop/types";

type FilterSidebarProps = {
  category: string;
  size: string;
  minPrice: number;
  maxPrice: number;
  inStockOnly: boolean;
  categories: ProductCategory[];
  onCategoryChange: (value: string) => void;
  onSizeChange: (value: string) => void;
  onMinPriceChange: (value: number) => void;
  onMaxPriceChange: (value: number) => void;
  onInStockChange: (value: boolean) => void;
  onClearFilters: () => void;
};

export function FilterSidebar({
  category,
  size,
  minPrice,
  maxPrice,
  inStockOnly,
  categories,
  onCategoryChange,
  onSizeChange,
  onMinPriceChange,
  onMaxPriceChange,
  onInStockChange,
  onClearFilters,
}: FilterSidebarProps) {
  const selectedCategory = categories.find((item) => item._id === category);
  const normalizedCategory = String(selectedCategory?.name || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
  const isGardeningCategory = normalizedCategory === "gardening";
  const optionValues = isGardeningCategory ? GARDENING_UNIT_OPTIONS : SIZE_OPTIONS;

  return (
    <aside className="rounded-2xl border border-[#deeee8] bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-[#163c31]">Filters</h2>
        <Button type="button" variant="ghost" size="sm" className="h-8 rounded-lg text-[#4f766a]" onClick={onClearFilters}>
          <RotateCcw className="size-3.5" />
          Clear all
        </Button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6a8a7f]">Category</label>
          <div className="hidden md:block">
            <CategoryList category={category} categories={categories} onCategoryChange={onCategoryChange} />
          </div>
          <div className="md:hidden">
            <CategorySelect category={category} categories={categories} onCategoryChange={onCategoryChange} />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6a8a7f]">{isGardeningCategory ? "Unit" : "Size"}</label>
          <div className="flex flex-wrap gap-2">
            <Badge
              asChild
              variant={!size ? "secondary" : "outline"}
              className="cursor-pointer rounded-full border-[#d5e8e1] px-3 py-1 text-xs"
            >
              <button type="button" onClick={() => onSizeChange("")}>All</button>
            </Badge>
            {optionValues.map((s) => (
              <Badge
                key={s}
                asChild
                variant={size === s ? "secondary" : "outline"}
                className="cursor-pointer rounded-full border-[#d5e8e1] px-3 py-1 text-xs"
              >
                <button type="button" onClick={() => onSizeChange(s)}>{s}</button>
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6a8a7f]">Min price</label>
            <Input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => onMinPriceChange(Number(e.target.value || 0))}
              className="h-10 rounded-xl border-[#d5e8e1] bg-[#f9fdfb]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6a8a7f]">Max price</label>
            <Input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => onMaxPriceChange(Number(e.target.value || 1000))}
              className="h-10 rounded-xl border-[#d5e8e1] bg-[#f9fdfb]"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#d8ebe4] bg-[#f9fdfb] px-3 py-2">
          <Checkbox checked={inStockOnly} onCheckedChange={(v) => onInStockChange(Boolean(v))} />
          <span className="text-sm text-[#244d40]">In stock only</span>
        </div>
      </div>
    </aside>
  );
}
