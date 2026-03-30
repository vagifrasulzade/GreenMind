import type { Order } from "@/types/order";

export type PlaceOrderPayload = {
  shippingAddress: Record<string, string>;
  paymentMethod: string;
};

export type OrderResponse = Order;
