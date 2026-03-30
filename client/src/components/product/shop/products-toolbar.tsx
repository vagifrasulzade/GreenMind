import { Grid3X3, ListFilter, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SORT_OPTIONS } from "@/components/product/shop/types";
import { useScopedI18n } from "@/i18n/provider";

type ProductsToolbarProps = {
  query: string;
  sort: string;
  resultCount: number;
  onQueryChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onOpenMobileFilters: () => void;
};

export function ProductsToolbar({
  query,
  sort,
  resultCount,
  onQueryChange,
  onSortChange,
  onOpenMobileFilters,
}: ProductsToolbarProps) {
  const t = useScopedI18n("products");

  return (
    <div className="rounded-2xl border border-[#e1efe9] bg-white/95 p-3 shadow-sm sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7a9a8f]" />
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={t.t("searchPlaceholder")}
            className="h-11 rounded-xl border-[#d5e8e1] bg-[#f9fdfb] pl-9 text-[#163c31]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onOpenMobileFilters}
            className="h-11 rounded-xl border-[#d5e8e1] bg-[#f9fdfb] text-[#285a4b] md:hidden"
          >
            <ListFilter className="size-4" />
            {t.t("filters")}
          </Button>

          <Select value={sort} onValueChange={onSortChange}>
            <SelectTrigger className="h-11 w-56 rounded-xl border-[#d5e8e1] bg-[#f9fdfb] text-[#163c31]">
              <SelectValue placeholder={t.t("sort")} />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            className="hidden h-11 rounded-xl border-[#d5e8e1] bg-[#f9fdfb] text-[#285a4b] sm:flex"
          >
            <Grid3X3 className="size-4" />
          </Button>
        </div>
      </div>

      <p className="mt-3 text-sm text-[#5f7f74]">{t.t("plantsFound", { count: resultCount })}</p>
    </div>
  );
}
