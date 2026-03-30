import { api } from "@/lib/axios";

export const getNotificationsApi = async () => (await api.get("/notifications")).data;
export const markNotificationReadApi = async (id: string) => (await api.patch(`/notifications/${id}/read`)).data;
