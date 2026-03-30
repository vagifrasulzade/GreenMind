import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProductCategory } from "@/components/product/shop/types";

type CategorySelectProps = {
  category: string;
  categories: ProductCategory[];
  onCategoryChange: (value: string) => void;
};

export function CategorySelect({ category, categories, onCategoryChange }: CategorySelectProps) {
  return (
    <Select value={category || "all"} onValueChange={(value) => onCategoryChange(value === "all" ? "" : value)}>
      <SelectTrigger className="h-11 w-full rounded-2xl border-[#d5e8e1] bg-white px-3 text-[#163c31] shadow-[0_1px_0_0_rgba(16,66,51,0.03)] focus-visible:ring-[#b8ded1]">
        <SelectValue placeholder="Category" />
      </SelectTrigger>
      <SelectContent className="rounded-xl border-[#dceee7] bg-white">
        <SelectItem value="all">All plants</SelectItem>
        {categories.map((item) => (
          <SelectItem key={item._id} value={item._id}>
            {item.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}