export type CartApiItem = {
  id: string;
  productId: string;
  variantId?: string;
  title: string;
  slug: string;
  category: string;
  size: string;
  sku?: string;
  stock?: number;
  price: number;
  quantity: number;
  image: string;
  lineTotal: number;
};

export type CartSummary = {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
};

export type CartPayload = {
  userId: string;
  items: CartApiItem[];
  coupon: string;
  summary: CartSummary;
};
