"use client";

import { create } from "zustand";
import { api } from "@/lib/axios";
import { markAllNotificationsRead, deleteNotification as deleteNotificationApi } from "@/lib/account-api";

type AppNotification = {
  _id: string;
  title: string;
  message: string;
  type: "order" | "promo" | "system";
  read: boolean;
  createdAt: string;
};

type NotificationState = {
  items: AppNotification[];
  fetchAll: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  remove: (id: string) => Promise<void>;
};

export const useNotificationStore = create<NotificationState>((set) => ({
  items: [],
  fetchAll: async () => {
    const { data } = await api.get("/notifications");
    set({ items: data });
  },
  markRead: async (id) => {
    await api.patch(`/notifications/${id}/read`);
    set((s) => ({ items: s.items.map((n) => (n._id === id ? { ...n, read: true } : n)) }));
  },
  markAllRead: async () => {
    await markAllNotificationsRead();
    const { data } = await api.get("/notifications");
    set({ items: data });
  },
  remove: async (id) => {
    await deleteNotificationApi(id);
    set((s) => ({ items: s.items.filter((n) => n._id !== id) }));
  },
}));
