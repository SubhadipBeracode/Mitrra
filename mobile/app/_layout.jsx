import { useEffect, useRef } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as Notifications from 'expo-notifications';
// Side effect: registers the foreground notification handler at cold start
// (it otherwise only loads once Settings/the store is touched).
import '../utils/registerForPushNotifications';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { useAppTheme } from '../theme/useAppTheme';
import AudioPlayerProvider from '../components/AudioPlayerProvider';
import { AppTheme } from '../lib/kit-theme';

export default function RootLayout() {
  const { colors, mode } = useAppTheme();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isRestoring = useAuthStore((s) => s.isRestoring);
  const restoreSession = useAuthStore((s) => s.restoreSession);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    NavigationBar.setVisibilityAsync('hidden');
    // NavigationBar.setBehaviorAsync('overlay-swipe');
  }, []);

  useEffect(() => {
    restoreSession();
    useThemeStore.getState().hydrateTheme();
  }, []);

  /* Tapping a push notification (e.g. "Your episode is ready") opens its
     deep link. Works from foreground, background, and cold start; if the
     session is still restoring we hold the link and open it once signed in. */
  const lastNotificationResponse = Notifications.useLastNotificationResponse();
  const handledNotificationIds = useRef(new Set());
  const pendingNotificationUrl = useRef(null);

  useEffect(() => {
    const handleResponse = (response) => {
      const url = response?.notification?.request?.content?.data?.url;
      const id = response?.notification?.request?.identifier;
      if (typeof url !== 'string' || !id || handledNotificationIds.current.has(id)) return;
      handledNotificationIds.current.add(id);

      const state = useAuthStore.getState();
      if (!state.isRestoring && state.isAuthenticated) {
        router.push(url);
      } else {
        pendingNotificationUrl.current = url;
      }
    };

    handleResponse(lastNotificationResponse);

    const sub = Notifications.addNotificationResponseReceivedListener(handleResponse);
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastNotificationResponse, router]);

  useEffect(() => {
    if (isRestoring || !isAuthenticated) return;
    const url = pendingNotificationUrl.current;
    if (url) {
      pendingNotificationUrl.current = null;
      router.push(url);
    }
  }, [isAuthenticated, isRestoring, router]);

  useEffect(() => {
    if (isRestoring) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isRestoring, segments]);

  if (isRestoring) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <AudioPlayerProvider />
      {/* AppTheme = ExpoKit KitProvider synced to Mitrra light/dark + palette. */}
      <AppTheme>
        {/* A real Stack (not Slot) so screens pushed from a tab — Help, Edit Profile,
            Topic, Episode, … — sit above the tabs screen. Back then pops exactly one
            screen and returns to the tab the user was on, instead of resetting to
            the first tab (Home). animation/gesture match the old Slot behaviour. */}
        <Stack screenOptions={{ headerShown: false, animation: 'none', gestureEnabled: false }} />
      </AppTheme>
    </GestureHandlerRootView>
  );
}