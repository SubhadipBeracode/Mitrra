import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text, TouchableOpacity } from 'react-native';

const SNACKBAR_BG = '#1F2024';
const SNACKBAR_TEXT = '#FFFFFF';

/**
 * Snackbar
 * - Slides + fades in/out (200ms, native driver, so it stays smooth on the UI thread)
 * - Announces itself to screen readers
 * - Keeps rendering during the exit animation, then unmounts
 *
 * The parent owns the message so it never flickers to empty while animating out.
 */
export default function Snackbar({
  visible,
  message,
  actionLabel,
  onAction,
  bottomOffset = 0,
  reduceMotion = false,
}) {
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      AccessibilityInfo.announceForAccessibility?.(message);
    }
    Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: reduceMotion ? 0 : 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    // message intentionally excluded: only re-announce when the snackbar (re)appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reduceMotion, progress]);

  if (!mounted) return null;

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      pointerEvents={visible ? 'auto' : 'none'}
      style={[
        styles.container,
        {
          bottom: bottomOffset,
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [16, 0],
              }),
            },
          ],
        },
      ]}
    >
      <Text style={styles.message} numberOfLines={2}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <TouchableOpacity
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.action}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 20,
    right: 20,
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: 12,
    backgroundColor: SNACKBAR_BG,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.16)',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  message: {
    flex: 1,
    color: SNACKBAR_TEXT,
    fontSize: 14,
    lineHeight: 20,
  },
  action: {
    minHeight: 48,
    minWidth: 48,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    color: SNACKBAR_TEXT,
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});