import { create } from 'zustand';
import { registerForPushNotificationsAsync } from '../utils/registerForPushNotifications';
import { updateNotificationSettings, getNotificationSettings } from '../api/notifications';

export const useNotificationStore = create((set, get) => ({
  pushToken: null,
  notificationTime: null,

  // Load the reminder time already saved on the server (survives app restarts).
  // Previously nothing ever fetched it, so Settings always showed "no time set"
  // after a restart — and opening the sheet sent null, wiping the saved time.
  fetchSettings: async () => {
    try {
      const data = await getNotificationSettings();
      if (data?.notificationTime) set({ notificationTime: data.notificationTime });
      if (data?.pushToken) set({ pushToken: data.pushToken });
    } catch {
      // Offline / not logged in yet — keep whatever we have locally.
    }
  },

  initializePush: async () => {
    const token = await registerForPushNotificationsAsync();
    if (!token) return;

    set({ pushToken: token });
    try {
      // Send ONLY the token; the response carries the saved time, which we adopt.
      const data = await updateNotificationSettings(token, null);
      if (data?.notificationTime) set({ notificationTime: data.notificationTime });
    } catch {
      // Token is kept locally; it will be re-sent next time the sheet opens.
    }
  },

  setNotificationTime: async (time) => {
    set({ notificationTime: time });
    try {
      let token = get().pushToken;
      if (!token) {
        // Permission may have been granted after the sheet first opened.
        token = await registerForPushNotificationsAsync();
        if (token) set({ pushToken: token });
      }
      await updateNotificationSettings(token, time);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
}));
