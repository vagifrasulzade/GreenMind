import { api } from "@/lib/axios";

export const getTrackingByNumber = async (trackingNumber: string) =>
  (await api.get(`/tracking/${trackingNumber}`)).data;
