type PlaceOrderResult = {
  _id: string;
  status?: string;
  paymentMethod?: string;
  trackingNumber?: string;
  createdAt?: string;
  shippingAddress?: Record<string, string>;
  items?: Array<{ quantity?: number }>;
  total?: number;
  shippingFee?: number;
};

export const placeOrder = async (payload: {
  shippingAddress: Record<string, string>;
  paymentMethod: string;
}): Promise<PlaceOrderResult> => {
  const res = await fetch("/api/orders", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parse<PlaceOrderResult>(res);
};

async function parse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) {
    throw new Error(data?.message || "Request failed");
  }
  return data;
}

export const getOrders = async () => {
  const res = await fetch("/api/orders", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });
  return parse(res);
};

export const getOrderById = async (id: string) => {
  const res = await fetch(`/api/orders/${id}`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });
  return parse(res);
};
