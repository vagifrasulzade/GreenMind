import type { CartApiItem, CartPayload, CartSummary } from "@/features/cart/types";
import type { InstantCheckoutItem } from "@/store/checkout.store";

const SHIPPING_FEE = 16;
const FREE_SHIPPING_THRESHOLD = 200;

const calculateSummary = (items: CartApiItem[]): CartSummary => {
  const subtotal = items.reduce((acc, item) => acc + item.lineTotal, 0);
  const shipping = subtotal > FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  return {
    subtotal,
    shipping,
    discount: 0,
    total: subtotal + shipping,
  };
};

export const mapInstantCheckoutItemToCartItem = (item: InstantCheckoutItem): CartApiItem => {
  const quantity = Math.max(1, Number(item.quantity || 1));
  const price = Number(item.price || 0);
  return {
    id: item.productId,
    productId: item.productId,
    variantId: item.variantId,
    title: item.name,
    slug: item.slug,
    category: "Instant checkout",
    size: item.size || "",
    sku: item.sku || "",
    stock: typeof item.stock === "number" ? item.stock : undefined,
    price,
    quantity,
    image: item.image,
    lineTotal: price * quantity,
  };
};

export const mapInstantCheckoutItemToCartPayload = (item: InstantCheckoutItem, userId = ""): CartPayload => {
  const cartItem = mapInstantCheckoutItemToCartItem(item);
  return {
    userId,
    items: [cartItem],
    coupon: "",
    summary: calculateSummary([cartItem]),
  };
};
