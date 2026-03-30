import { ProductCategory } from "@/components/product/shop/types";

type CategoryListProps = {
  category: string;
  categories: ProductCategory[];
  onCategoryChange: (value: string) => void;
};

export function CategoryList({ category, categories, onCategoryChange }: CategoryListProps) {
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Category list">
      <button
        type="button"
        onClick={() => onCategoryChange("")}
        className={`rounded-lg px-2 py-1.5 text-left text-sm tracking-[0.01em] transition-colors ${
          !category
            ? "font-semibold text-[#1f6b57]"
            : "font-medium text-[#2b4f43] hover:text-[#1f6b57]"
        }`}
      >
        All plants
      </button>

      {categories.map((item) => {
        const isActive = category === item._id;
        return (
          <button
            key={item._id}
            type="button"
            onClick={() => onCategoryChange(item._id)}
            className={`rounded-lg px-2 py-1.5 text-left text-sm tracking-[0.01em] transition-colors ${
              isActive
                ? "font-semibold text-[#1f6b57]"
                : "font-medium text-[#2b4f43] hover:text-[#1f6b57]"
            }`}
          >
            {item.name}
          </button>
        );
      })}
    </nav>
  );
}