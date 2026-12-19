import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// While a generation the user started is still running in the foreground,
// they get the in-app "Episode Ready" alert — so suppress the duplicate push
// banner. As soon as the app is backgrounded/closed, pushes alert normally
// (this handler only decides foreground display; tray delivery is unaffected).
let generationInForeground = false;

export function setGenerationInForeground(value) {
  generationInForeground = value;
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    // SDK 57 handler keys (shouldShowAlert was removed in favour of banner/list)
    shouldShowBanner: !generationInForeground,
    shouldShowList: !generationInForeground,
    shouldPlaySound: !generationInForeground,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotificationsAsync() {
  try {
    if (!Device.isDevice) {
      console.log('Push notifications require a physical device');
      return null;
    }

    // Android 13+: the channel must exist BEFORE the permission prompt and
    // before fetching a token, otherwise the prompt/token can silently fail.
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Daily digest reminders',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Push notification permission not granted');
      return null;
    }

    // SDK 57: getExpoPushTokenAsync without a projectId rejects with
    // ERR_NOTIFICATIONS_NO_EXPERIENCE_ID when it can't auto-detect one —
    // which the old blanket catch turned into a silent null token (no push ever).
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    if (!projectId) {
      console.log('Push setup skipped: no EAS projectId found in app config');
      return null;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
    return tokenData.data;
  } catch (error) {
    console.log('Push notification setup failed:', error.message);
    return null;
  }
}
