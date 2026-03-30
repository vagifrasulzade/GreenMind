import {
  getAdminNotificationsApi,
  markAdminNotificationReadApi,
  markAllAdminNotificationsReadApi,
  deleteAdminNotificationApi,
} from "@/features/admin/api";

export const adminNotificationsService = {
  list: getAdminNotificationsApi,
  markRead: markAdminNotificationReadApi,
  markAllRead: markAllAdminNotificationsReadApi,
  remove: deleteAdminNotificationApi,
};
