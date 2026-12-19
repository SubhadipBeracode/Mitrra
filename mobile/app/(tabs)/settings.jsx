import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Moon,
  Sun,
  LogOut,
  ChevronRight,
  Bell,
  HelpCircle,
  Info,
  Lock,
  UserX,
  HardDrive,
  Trash2,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme';
import { useThemeStore } from '../../store/useThemeStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useUserStore } from '../../store/useUserStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import { useDownloadStore } from '../../store/useDownloadStore';
import CustomAlert from '../../components/CustomAlert';
import NotificationTimeSheet from '../../components/NotificationTimeSheet';
import ScreenGradientBackground from '../../components/ScreenGradientBackground';

/* ------------------------------------------------------------------ */
/* Tokens (move into theme when you can add files)                     */
/* ------------------------------------------------------------------ */
const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
const SCREEN_PADDING = 20;
const GROUP_RADIUS = 16;
const ICON_TILE = 36;
const SEGMENT_PADDING = 4;
const LIST_BOTTOM_INSET = 120; // tab bar + mini player clearance

const withAlpha = (color, alpha) =>
  /^#[0-9a-f]{6}$/i.test(color)
    ? color + Math.round(alpha * 255).toString(16).padStart(2, '0')
    : color;

/* ------------------------------------------------------------------ */
/* Formatters (unchanged)                                              */
/* ------------------------------------------------------------------ */
function formatTimeDisplay(timeString) {
  if (!timeString) return 'Not set';
  const [h, m] = timeString.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  let hour12 = h % 12;
  if (hour12 === 0) hour12 = 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

function formatBytes(bytes) {
  if (!bytes) return '0 MB';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => active && setReduced(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */
function Group({ title, children, styles }) {
  return (
    <View style={styles.group}>
      {title ? (
        <Text accessibilityRole="header" style={styles.groupTitle}>
          {title}
        </Text>
      ) : null}
      <View style={styles.groupCard}>{children}</View>
    </View>
  );
}

const Row = memo(function Row({
  Icon,
  label,
  caption,
  value,
  onPress,
  tone = 'default',
  last = false,
  loading = false,
  styles,
  colors,
}) {
  const danger = tone === 'danger';
  const body = (
    <>
      <View style={[styles.iconTile, danger && styles.iconTileDanger]}>
        <Icon size={20} color={danger ? colors.dangerText : colors.primary} />
      </View>
      <View style={styles.rowBody}>
        <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]} numberOfLines={1}>
          {label}
        </Text>
        {caption ? (
          <Text style={styles.rowCaption} numberOfLines={2}>
            {caption}
          </Text>
        ) : null}
      </View>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      {onPress ? (
        loading ? (
          <ActivityIndicator size="small" color={colors.textMuted} />
        ) : (
          <ChevronRight size={18} color={colors.textMuted} />
        )
      ) : null}
      {!last && <View style={styles.divider} />}
    </>
  );

  if (!onPress) return <View style={styles.row}>{body}</View>;

  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      accessibilityState={{ busy: loading }}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      {body}
    </Pressable>
  );
});

/* Light / Dark selector with a sliding indicator. Calls toggleTheme once when the choice changes. */
function ThemeSegment({ isDark, onToggle, reduceMotion, colors, styles }) {
  const [width, setWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);

  const index = isDark ? 1 : 0;
  const segmentWidth = width ? (width - SEGMENT_PADDING * 2) / 2 : 0;

  useEffect(() => {
    if (!segmentWidth) return;
    const target = index * segmentWidth;
    if (!placed.current || reduceMotion) {
      translateX.setValue(target);
      placed.current = true;
      return;
    }
    Animated.timing(translateX, {
      toValue: target,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [index, segmentWidth, reduceMotion, translateX]);

  const options = [
    { value: 'light', label: 'Light', Icon: Sun },
    { value: 'dark', label: 'Dark', Icon: Moon },
  ];

  return (
    <View
      accessibilityRole="tablist"
      style={styles.segment}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[styles.segmentIndicator, { width: segmentWidth, transform: [{ translateX }] }]}
        />
      )}
      {options.map(({ value, label, Icon }) => {
        const selected = (value === 'dark') === isDark;
        return (
          <Pressable
            key={value}
            onPress={() => {
              if (!selected) onToggle();
            }}
            accessibilityRole="tab"
            accessibilityLabel={`${label} theme`}
            accessibilityState={{ selected }}
            style={styles.segmentItem}
          >
            <Icon size={18} color={selected ? colors.onPrimary : colors.textMuted} />
            <Text style={[styles.segmentText, selected && styles.segmentTextActive]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Screen                                                              */
/* ------------------------------------------------------------------ */
export default function Settings() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, mode } = useAppTheme();
  const styles = useMemo(() => createStyles(colors, insets.top), [colors, insets.top]);
  const reduceMotion = useReducedMotion();

  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const logout = useAuthStore((s) => s.logout);
  const deleteAccountAndLogout = useAuthStore((s) => s.deleteAccountAndLogout);
  // Selectors: this screen no longer re-renders on unrelated user-store changes
  const name = useUserStore((s) => s.name);
  const email = useUserStore((s) => s.email);
  const avatarUri = useUserStore((s) => s.avatarUri);
  console.log('[avatar] uri:', avatarUri);

  const notificationTime = useNotificationStore((s) => s.notificationTime);
  const setNotificationTime = useNotificationStore((s) => s.setNotificationTime);
  const initializePush = useNotificationStore((s) => s.initializePush);
  const fetchNotificationSettings = useNotificationStore((s) => s.fetchSettings);

  // Show the reminder time saved on the server (it survives app restarts,
  // but the local store starts empty every launch).
  useEffect(() => {
    fetchNotificationSettings();
  }, [fetchNotificationSettings]);

  const getTotalSizeBytes = useDownloadStore((s) => s.getTotalSizeBytes);
  const clearAllDownloads = useDownloadStore((s) => s.clearAllDownloads);
  const downloads = useDownloadStore((s) => s.downloads);

  const sheetRef = useRef(null);
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [showClearDownloadsAlert, setShowClearDownloadsAlert] = useState(false);
  const [errorAlert, setErrorAlert] = useState(null);
  const [storageSize, setStorageSize] = useState(0);
  const [openingSheet, setOpeningSheet] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const isDark = mode === 'dark';

  useEffect(() => setAvatarFailed(false), [avatarUri]);

  // Same data as before, but debounced: download progress ticks no longer hammer the file system
  const firstSizeRead = useRef(true);
  useEffect(() => {
    let cancelled = false;
    const delay = firstSizeRead.current ? 0 : 250;
    firstSizeRead.current = false;
    const t = setTimeout(() => {
      Promise.resolve(getTotalSizeBytes())
        .then((bytes) => !cancelled && setStorageSize(bytes))
        .catch(() => {});
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [downloads, getTotalSizeBytes]);

  /* ---------- handlers (same behavior) ---------- */
  const handleConfirmLogout = async () => {
    setShowLogoutAlert(false);
    await logout();
  };

  const handleConfirmDeleteAccount = async () => {
    setShowDeleteAlert(false);
    const result = await deleteAccountAndLogout();
    if (!result?.success) {
      console.error('Failed to delete account:', result?.error);
      // New: tell the user instead of failing silently (delayed so the previous modal is fully gone on iOS)
      setTimeout(
        () =>
          setErrorAlert({
            title: "Couldn't delete account",
            message: 'Something went wrong. Check your connection and try again.',
          }),
        250
      );
    }
  };

  const handleConfirmClearDownloads = async () => {
    setShowClearDownloadsAlert(false);
    await clearAllDownloads();
  };

  const handleOpenTimeSheet = useCallback(async () => {
    setOpeningSheet(true);
    try {
      await initializePush();
      sheetRef.current?.expand();
    } finally {
      setOpeningSheet(false);
    }
  }, [initializePush]);

  const openProfile = useCallback(() => router.push('/edit-profile'), [router]);
  const openHelp = useCallback(() => router.push('/help-support'), [router]);
  const openAbout = useCallback(() => router.push('/about'), [router]);
  const openPassword = useCallback(() => router.push('/change-password'), [router]);
  const askLogout = useCallback(() => setShowLogoutAlert(true), []);
  const askDelete = useCallback(() => setShowDeleteAlert(true), []);
  const askClearDownloads = useCallback(() => setShowClearDownloadsAlert(true), []);

  const showAvatarImage = !!avatarUri && !avatarFailed;
  const hasTime = !!notificationTime;

  return (
    <ScreenGradientBackground>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text accessibilityRole="header" style={styles.header}>
          Settings
        </Text>

        {/* Profile */}
        <Pressable
          onPress={openProfile}
          accessibilityRole="button"
          accessibilityLabel={`Edit profile. ${name ?? ''} ${email ?? ''}`}
          style={({ pressed }) => [styles.hero, pressed && styles.heroPressed]}
        >
          <View style={styles.avatarRing}>
            
            {showAvatarImage ? (
              <Image
                source={{ uri: avatarUri }}
                style={styles.avatarImage}
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{name?.charAt(0)?.toUpperCase() || '?'}</Text>
              </View>
            )}
          </View>
          <View style={styles.heroInfo}>
            <Text style={styles.heroName} numberOfLines={1}>
              {name}
            </Text>
            <Text style={styles.heroEmail} numberOfLines={1}>
              {email}
            </Text>
            <Text style={styles.heroAction}>Edit profile</Text>
          </View>
        </Pressable>

        {/* Notifications: the time is the one big typographic moment on this screen */}
        <Group title="Notifications" styles={styles}>
          <Pressable
            onPress={handleOpenTimeSheet}
            disabled={openingSheet}
            accessibilityRole="button"
            accessibilityLabel={`Daily reminder, ${formatTimeDisplay(notificationTime)}`}
            accessibilityHint="Opens the time picker"
            accessibilityState={{ busy: openingSheet }}
            style={({ pressed }) => [styles.reminder, pressed && styles.rowPressed]}
          >
            <View style={styles.iconTile}>
              <Bell size={20} color={colors.primary} />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.reminderLabel}>Daily reminder</Text>
              <Text style={[styles.reminderTime, !hasTime && styles.reminderTimeEmpty]}>
                {formatTimeDisplay(notificationTime)}
              </Text>
              {!hasTime ? <Text style={styles.rowCaption}>Tap to choose a time</Text> : null}
            </View>
            {openingSheet ? (
              <ActivityIndicator size="small" color={colors.textMuted} />
            ) : (
              <ChevronRight size={18} color={colors.textMuted} />
            )}
          </Pressable>
        </Group>

        {/* Appearance */}
        <Group title="Appearance" styles={styles}>
          <View style={styles.segmentWrap}>
            <ThemeSegment
              isDark={isDark}
              onToggle={toggleTheme}
              reduceMotion={reduceMotion}
              colors={colors}
              styles={styles}
            />
          </View>
        </Group>

        {/* Storage */}
        <Group title="Storage" styles={styles}>
          {/* <Row Icon={Download} label="Downloads" onPress={() => router.push('/downloads')} /> */}
          <Row
            Icon={HardDrive}
            label="Storage used"
            caption="Episodes saved on this device"
            value={formatBytes(storageSize)}
            last={storageSize <= 0}
            styles={styles}
            colors={colors}
          />
          {storageSize > 0 && (
            <Row
              Icon={Trash2}
              label="Clear all downloads"
              tone="danger"
              onPress={askClearDownloads}
              last
              styles={styles}
              colors={colors}
            />
          )}
        </Group>

        {/* Support */}
        <Group title="Support" styles={styles}>
          <Row Icon={HelpCircle} label="Help & support" onPress={openHelp} styles={styles} colors={colors} />
          <Row Icon={Info} label="About" onPress={openAbout} last styles={styles} colors={colors} />
        </Group>

        {/* Account */}
        <Group title="Account" styles={styles}>
          <Row Icon={Lock} label="Change password" onPress={openPassword} last styles={styles} colors={colors} />
        </Group>

        {/* Session: kept apart from everyday settings so nobody taps these by accident */}
        <Group styles={styles}>
          <Row Icon={LogOut} label="Log out" onPress={askLogout} styles={styles} colors={colors} />
          <Row
            Icon={UserX}
            label="Delete account"
            caption="Permanently erase your data"
            tone="danger"
            onPress={askDelete}
            last
            styles={styles}
            colors={colors}
          />
        </Group>
      </ScrollView>

      {/* Outside the ScrollView so the sheet's gestures never fight the scroll */}
      <NotificationTimeSheet
        ref={sheetRef}
        initialTime={notificationTime}
        onSubmit={setNotificationTime}
      />

      <CustomAlert
        visible={showLogoutAlert}
        title="Log Out?"
        message="Are you sure you want to log out of your account?"
        confirmText="Log Out"
        destructive
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutAlert(false)}
      />

      <CustomAlert
        visible={showDeleteAlert}
        title="Delete Account?"
        message="This will permanently delete your account, topics, episodes, and all data. This cannot be undone."
        confirmText="Delete Forever"
        destructive
        onConfirm={handleConfirmDeleteAccount}
        onCancel={() => setShowDeleteAlert(false)}
      />

      <CustomAlert
        visible={showClearDownloadsAlert}
        title="Clear All Downloads?"
        message="This will remove all downloaded episodes from your device."
        confirmText="Clear All"
        destructive
        onConfirm={handleConfirmClearDownloads}
        onCancel={() => setShowClearDownloadsAlert(false)}
      />

      <CustomAlert
        visible={!!errorAlert}
        title={errorAlert?.title ?? ''}
        message={errorAlert?.message}
        confirmText="OK"
        cancelText=""
        onConfirm={() => setErrorAlert(null)}
        onCancel={() => setErrorAlert(null)}
      />
    </ScreenGradientBackground>
  );
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */
const createStyles = (colors, topInset) =>
  StyleSheet.create({
    container: { flex: 1 },
    scrollContent: {
      paddingTop: topInset + space.lg,
      paddingHorizontal: SCREEN_PADDING,
      paddingBottom: LIST_BOTTOM_INSET,
    },
    header: {
      color: colors.text,
      fontSize: 28,
      lineHeight: 36,
      fontWeight: '700',
      marginBottom: space.xl,
    },

    /* profile */
    hero: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.lg,
      marginBottom: space.xxl,
      paddingVertical: space.xs,
    },
    heroPressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
    avatarRing: {
      width: 80,
      height: 80,
      borderRadius: 40,
      borderWidth: 2,
      borderColor: colors.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatar: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarImage: { width: 68, height: 68, borderRadius: 34 },
    avatarText: {
      color: colors.onPrimary,
      fontSize: 26,
      fontWeight: '700',
    },
    heroInfo: { flex: 1, gap: 2 },
    heroName: {
      color: colors.text,
      fontSize: 22,
      lineHeight: 28,
      fontWeight: '700',
    },
    heroEmail: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 20,
    },
    heroAction: {
      color: colors.primary,
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '600',
      marginTop: space.xs,
    },

    /* groups */
    group: { marginBottom: space.xl },
    groupTitle: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '600',
      marginBottom: space.sm,
      marginLeft: space.xs,
    },
    groupCard: {
      backgroundColor: colors.surface,
      borderRadius: GROUP_RADIUS,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      overflow: 'hidden',
    },

    /* rows */
    row: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      paddingVertical: space.md,
      paddingHorizontal: space.lg,
    },
    rowPressed: { backgroundColor: colors.surfaceElevated },
    iconTile: {
      width: ICON_TILE,
      height: ICON_TILE,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: withAlpha(colors.primary, 0.14),
    },
    iconTileDanger: { backgroundColor: withAlpha(colors.danger, 0.16) },
    rowBody: { flex: 1, gap: 2 },
    rowLabel: {
      color: colors.text,
      fontSize: 16,
      lineHeight: 22,
      fontWeight: '500',
    },
    rowLabelDanger: { color: colors.dangerText },
    rowCaption: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 18,
    },
    rowValue: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 20,
    },
    divider: {
      position: 'absolute',
      bottom: 0,
      left: space.lg + ICON_TILE + space.md,
      right: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },

    /* reminder */
    reminder: {
      minHeight: 88,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      padding: space.lg,
    },
    reminderLabel: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '500',
    },
    reminderTime: {
      color: colors.text,
      fontSize: 28,
      lineHeight: 34,
      fontWeight: '700',
    },
    reminderTimeEmpty: {
      color: colors.textMuted,
      fontSize: 22,
      lineHeight: 28,
    },

    /* theme selector */
    segmentWrap: { padding: space.md },
    segment: {
      flexDirection: 'row',
      padding: SEGMENT_PADDING,
      borderRadius: 34,
      backgroundColor: colors.background,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    segmentIndicator: {
      position: 'absolute',
      top: SEGMENT_PADDING,
      bottom: SEGMENT_PADDING,
      left: SEGMENT_PADDING,
      borderRadius: 40,
      backgroundColor: colors.primary,
    },
    segmentItem: {
      flex: 1,
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: space.sm,
    },
    segmentText: {
      color: colors.textMuted,
      fontSize: 14,
      fontWeight: '600',
    },
    segmentTextActive: { color: colors.onPrimary, fontWeight: '700' },
  });