import { forwardRef, useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, BackHandler } from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme/useAppTheme';
import { TimePicker as KitTimePicker } from './ui/time-picker';

const NotificationTimeSheet = forwardRef(({ initialTime, onSubmit }, ref) => {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors, insets.bottom);

  const parseInitial = () => {
    if (!initialTime) return { hour: 8, minute: 0, period: 'AM' };
    const [h, m] = initialTime.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    let hour12 = h % 12;
    if (hour12 === 0) hour12 = 12;
    return { hour: hour12, minute: m, period };
  };

  const [time, setTime] = useState(parseInitial());
  const [isOpen, setIsOpen] = useState(false);

  // Hardware back closes the sheet first and stays on Settings;
  // only a second back (sheet closed) navigates away.
  useEffect(() => {
    if (!isOpen) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      ref.current?.close();
      return true;
    });
    return () => sub.remove();
  }, [isOpen, ref]);

  const handleSave = useCallback(() => {
    let hour24 = time.hour % 12;
    if (time.period === 'PM') hour24 += 12;
    const timeString = `${String(hour24).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`;
    onSubmit(timeString);
    ref.current?.close();
  }, [time, onSubmit]);

  return (
    <BottomSheet
      ref={ref}
      index={-1}
      snapPoints={['65%']}
      onChange={(index) => setIsOpen(index >= 0)}
      enablePanDownToClose
      backgroundStyle={{ backgroundColor: colors.surface }}
      handleIndicatorStyle={{ backgroundColor: colors.textMuted }}
    >
      <BottomSheetView style={styles.content}>
        <Text style={styles.heading}>Set Reminder Time</Text>

        {/* ExpoKit wheel picker; state stays in the sheet's {hour, minute, period} shape */}
        <KitTimePicker
          variant="clock"
          size="md"
          hour12
          value={{
            hours: time.period === 'PM' ? (time.hour % 12) + 12 : time.hour % 12,
            minutes: time.minute,
          }}
          onChange={({ hours, minutes }) =>
            setTime({ hour: hours % 12 || 12, minute: minutes, period: hours >= 12 ? 'PM' : 'AM' })
          }
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save</Text>
        </TouchableOpacity>
      </BottomSheetView>
    </BottomSheet>
  );
});

export default NotificationTimeSheet;

const createStyles = (colors, bottomInset = 0) =>
  StyleSheet.create({
    content: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
      // Clearance for the floating bottom tab bar (70px tall + its bottom offset + gap)
      // so the Save button is never hidden underneath it.
      paddingBottom: 70 + Math.max(bottomInset, 16) + 32,
      alignItems: 'center',
    },
    heading: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 20,
    },
    saveButton: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      width: '100%',
      marginTop: 24,
    },
    saveButtonText: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
  });