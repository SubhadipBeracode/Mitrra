import { useState } from 'react';
import { View, StyleSheet, TouchableWithoutFeedback } from 'react-native';
import { useAppTheme } from '../theme/useAppTheme';

export default function ProgressBar({ progress, onSeek }) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [width, setWidth] = useState(0);

  const clamped = Math.max(0, Math.min(1, progress || 0));

  const handlePress = (event) => {
    // Use the measured layout width (reliable) instead of re-measuring on tap.
    if (!width) return;
    const { locationX } = event.nativeEvent;
    const percentage = Math.max(0, Math.min(1, locationX / width));
    onSeek(percentage);
  };

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      {/* Visual track stays slim, but the touch area is 32px tall so it's actually tappable */}
      <View
        style={styles.hitArea}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Seek"
        accessibilityValue={{ now: Math.round(clamped * 100), min: 0, max: 100 }}
        accessibilityHint="Double tap and swipe up or down to change position"
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'increment') onSeek(Math.min(1, clamped + 0.05));
          if (e.nativeEvent.actionName === 'decrement') onSeek(Math.max(0, clamped - 0.05));
        }}
      >
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${clamped * 100}%` }]} />
          <View style={[styles.thumb, { left: `${clamped * 100}%` }]} />
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    hitArea: {
      height: 32,
      justifyContent: 'center',
      marginHorizontal: 20,
    },
    track: {
      height: 6,
      backgroundColor: colors.border,
      borderRadius: 3,
    },
    fill: {
      height: 6,
      backgroundColor: colors.primary,
      borderRadius: 3,
      position: 'absolute',
      left: 0,
    },
    thumb: {
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: colors.primary,
      position: 'absolute',
      marginLeft: -7,
      top: -4,
    },
  });
