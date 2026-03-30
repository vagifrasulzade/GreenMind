export type OrderItem = {
  product: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
};

export type Order = {
  _id: string;
  user: string;
  items: OrderItem[];
  status: "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled";
  trackingNumber: string;
  total: number;
  createdAt: string;
};
