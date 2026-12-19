import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppTheme } from '../theme/useAppTheme';

const SCRIM = 'rgba(0, 0, 0, 0.55)';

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

export default function CustomAlert({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const reduceMotion = useReducedMotion();

  // Keep the Modal mounted until the exit animation finishes, so closing is as smooth as opening
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(0)).current;

  // While an async onConfirm is in flight, lock both buttons so a double-tap
  // can't fire a destructive action (delete etc.) twice.
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const handleConfirm = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await onConfirm?.();
    } catch {
      // Callers surface their own errors; just unlock so the user can retry.
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const handleCancel = () => {
    if (busyRef.current) return;
    onCancel?.();
  };

  useEffect(() => {
    if (visible) setMounted(true);
    Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: reduceMotion ? 0 : visible ? 220 : 160,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
  }, [visible, reduceMotion, progress]);

  const showCancelButton = cancelText && cancelText.trim().length > 0;

  const cardAnim = {
    opacity: progress,
    transform: [
      { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) },
      { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) },
    ],
  };

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleCancel}
    >
      <Animated.View style={[styles.overlay, { opacity: progress }]} accessibilityViewIsModal>
        {/* Tap outside the card to dismiss (same as Cancel / hardware back) */}
        <Pressable
          style={styles.scrim}
          onPress={handleCancel}
          accessibilityRole="button"
          accessibilityLabel={showCancelButton ? `Dismiss. ${cancelText}` : 'Dismiss'}
        />
        <Animated.View style={[styles.card, cardAnim]}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}

          <View style={styles.buttonRow}>
            {showCancelButton && (
              <Pressable
                onPress={handleCancel}
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel={cancelText}
                accessibilityState={{ disabled: busy }}
                style={({ pressed }) => [styles.button, styles.cancelButton, pressed && styles.pressed]}
              >
                <Text style={styles.cancelText}>{cancelText}</Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleConfirm}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel={confirmText}
              accessibilityState={{ disabled: busy, busy }}
              style={({ pressed }) => [
                styles.button,
                destructive ? styles.confirmButtonDestructive : styles.confirmButton,
                pressed && styles.pressed,
                busy && styles.busyButton,
              ]}
            >
              {busy ? (
                <ActivityIndicator color={destructive ? colors.onDanger : colors.onPrimary} />
              ) : (
                <Text style={destructive ? styles.confirmTextDestructive : styles.confirmText}>
                  {confirmText}
                </Text>
              )}
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: SCRIM,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    scrim: { ...StyleSheet.absoluteFillObject },
    busyButton: { opacity: 0.85 },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 24,
      width: '100%',
      maxWidth: 360,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    title: {
      color: colors.text,
      fontSize: 18,
      lineHeight: 26,
      fontWeight: '700',
      marginBottom: 8,
      textAlign: 'center',
    },
    message: {
      color: colors.textMuted,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
      marginBottom: 24,
    },
    buttonRow: {
      flexDirection: 'row',
      gap: 12,
    },
    button: {
      flex: 1,
      minHeight: 48,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelButton: {
      borderWidth: 1,
      borderColor: colors.border,
    },
    cancelText: {
      color: colors.text,
      fontWeight: '600',
      fontSize: 15,
    },
    confirmButton: { backgroundColor: colors.primary },
    confirmButtonDestructive: { backgroundColor: colors.danger },
    confirmText: {
      color: colors.onPrimary,
      fontWeight: '700',
      fontSize: 15,
    },
    confirmTextDestructive: {
      color: colors.onDanger,
      fontWeight: '700',
      fontSize: 15,
    },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  });