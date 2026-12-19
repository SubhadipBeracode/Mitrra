import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { useAppTheme } from '../theme/useAppTheme';

export default function TimePicker({ hour, minute, period, onChange }) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const [hourText, setHourText] = useState(String(hour).padStart(2, '0'));
  const [minuteText, setMinuteText] = useState(String(minute).padStart(2, '0'));

  const isHourFocused = useRef(false);
  const isMinuteFocused = useRef(false);

  // Only sync from parent when the input is NOT focused
  useEffect(() => {
    if (!isHourFocused.current) {
      setHourText(String(hour).padStart(2, '0'));
    }
  }, [hour]);

  useEffect(() => {
    if (!isMinuteFocused.current) {
      setMinuteText(String(minute).padStart(2, '0'));
    }
  }, [minute]);

  const handleHourChange = (text) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 2);

    if (cleaned === '') {
      setHourText('');
      return;
    }

    const num = parseInt(cleaned, 10);

    // Block typing any number above 12
    if (num > 12) return;

    setHourText(cleaned);
    if (num >= 1 && num <= 12) {
      onChange({ hour: num, minute, period });
    }
  };

  const handleHourBlur = () => {
    isHourFocused.current = false;
    let num = parseInt(hourText, 10);
    if (isNaN(num) || num < 1) num = 12;
    if (num > 12) num = 12;
    setHourText(String(num).padStart(2, '0'));
    onChange({ hour: num, minute, period });
  };

  const handleMinuteChange = (text) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 2);

    if (cleaned === '') {
      setMinuteText('');
      return;
    }

    const num = parseInt(cleaned, 10);

    // Block typing any number above 59
    if (num > 59) return;

    setMinuteText(cleaned);
    onChange({ hour, minute: num, period });
  };

  const handleMinuteBlur = () => {
    isMinuteFocused.current = false;
    let num = parseInt(minuteText, 10);
    if (isNaN(num) || num < 0) num = 0;
    if (num > 59) num = 59;
    setMinuteText(String(num).padStart(2, '0'));
    onChange({ hour, minute: num, period });
  };

  return (
    <View style={styles.container}>
      <BottomSheetTextInput
        style={styles.inputBox}
        value={hourText}
        onFocus={() => {
          isHourFocused.current = true;
          setHourText('');
        }}
        onChangeText={handleHourChange}
        onBlur={handleHourBlur}
        keyboardType="number-pad"
        maxLength={2}
        placeholder="08"
        placeholderTextColor={colors.textMuted}
      />

      <Text style={styles.colon}>:</Text>

      <BottomSheetTextInput
        style={styles.inputBox}
        value={minuteText}
        onFocus={() => {
          isMinuteFocused.current = true;
          setMinuteText('');
        }}
        onChangeText={handleMinuteChange}
        onBlur={handleMinuteBlur}
        keyboardType="number-pad"
        maxLength={2}
        placeholder="00"
        placeholderTextColor={colors.textMuted}
      />

      <View style={styles.periodContainer}>
        {['AM', 'PM'].map((p) => {
          const isActive = period === p;
          return (
            <TouchableOpacity
              key={p}
              style={[styles.periodButton, isActive && styles.periodButtonActive]}
              onPress={() => onChange({ hour, minute, period: p })}
              activeOpacity={0.75}
            >
              <Text style={[styles.periodText, isActive && styles.periodTextActive]}>
                {p}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingVertical: 12,
    },
    inputBox: {
      width: 72,
      height: 60,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.border,
      color: colors.text,
      fontSize: 26,
      fontWeight: '700',
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
    },
    colon: {
      fontSize: 26,
      fontWeight: '800',
      color: colors.primary,
    },
    periodContainer: {
      flexDirection: 'column',
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: colors.border,
      padding: 3,
      gap: 3,
      marginLeft: 6,
    },
    periodButton: {
      paddingVertical: 6,
      paddingHorizontal: 14,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    periodButtonActive: {
      backgroundColor: colors.primary,
    },
    periodText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.textMuted,
    },
    periodTextActive: {
      color: colors.background,
    },
  });