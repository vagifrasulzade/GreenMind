export type ProductVariant = {
  _id?: string;
  id?: string;
  size: string;
  price: number;
  discountPrice?: number;
  stock: number;
  sku?: string;
  image?: string;
  images?: string[];
  isDefault?: boolean;
  isActive?: boolean;
};

export type ProductReview = {
  id: string;
  author: string;
  rating: number;
  comment: string;
  createdAt?: string;
};

export type Product = {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  status: "active" | "draft" | "archived";
  price: number;
  comparePrice?: number;
  discountPercent?: number;
  stock: number;
  size: string;
  variants?: ProductVariant[];
  tags?: string[];
  image?: string;
  images: string[];
  isBestSeller?: boolean;
  isFeatured?: boolean;
  category?: { _id: string; name: string };
  rating?: number;
  reviewCount?: number;
  reviews?: ProductReview[];
  careGuide?: string[];
  shippingInfo?: string;
};
