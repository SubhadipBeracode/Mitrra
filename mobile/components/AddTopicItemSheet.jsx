import { forwardRef, useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Keyboard, BackHandler } from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { useAppTheme } from '../theme/useAppTheme';
import PlatformPicker from './PlatformPicker';

const AddTopicItemSheet = forwardRef(({ onSubmit }, ref) => {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const [itemType, setItemType] = useState('RSS');
  const [url, setUrl] = useState('');
  const [platform, setPlatform] = useState('Website');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  // Hardware back closes the sheet first and stays on the topic screen.
  useEffect(() => {
    if (!isOpen) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      ref.current?.close();
      return true;
    });
    return () => sub.remove();
  }, [isOpen, ref]);

  const handleSubmit = useCallback(async () => {
    const trimmed = url.trim();
    if (!trimmed || submitting) return;

    // Catch obvious paste mistakes here instead of a failed network round-trip.
    // (Regex, not `new URL()`, so this behaves identically in every JS runtime.)
    if (!/^https?:\/\/[^\s/$.?#].[^\s]+$/i.test(trimmed)) {
      setErrorMsg('That doesn\u2019t look like a valid URL. Paste the full link, e.g. https://example.com/feed');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    Keyboard.dismiss();
    try {
      // Wait for the caller: only close + clear on success. On failure the
      // sheet stays open with the typed URL intact so nothing is lost.
      const result = await onSubmit({
        type: itemType,
        url: trimmed,
        platform: itemType === 'Link' ? platform : 'Website',
      });
      if (result && result.success === false) throw new Error(result.error || 'add failed');

      setUrl('');
      setPlatform('Website');
      setItemType('RSS');
      ref.current?.close();
    } catch {
      setErrorMsg('Couldn\u2019t add this source. Check the link and your connection, then try again.');
    } finally {
      setSubmitting(false);
    }
  }, [itemType, url, platform, onSubmit, submitting]);

  return (
    <BottomSheet
      ref={ref}
      index={-1}
      snapPoints={['55%']}
      onChange={(index) => setIsOpen(index >= 0)}
      enablePanDownToClose
      keyboardBehavior="fillParent"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      backgroundStyle={{ backgroundColor: colors.surface }}
      handleIndicatorStyle={{ backgroundColor: colors.textMuted }}
    >
      <BottomSheetView style={styles.content}>
        <Text style={styles.heading}>Add Source</Text>

        <View style={styles.typeRow}>
          <TouchableOpacity
            style={[styles.typeButton, itemType === 'RSS' && styles.typeButtonActive]}
            onPress={() => setItemType('RSS')}
          >
            <Text style={[styles.typeButtonText, itemType === 'RSS' && styles.typeButtonTextActive]}>
              RSS Feed
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeButton, itemType === 'Link' && styles.typeButtonActive]}
            onPress={() => setItemType('Link')}
          >
            <Text style={[styles.typeButtonText, itemType === 'Link' && styles.typeButtonTextActive]}>
              From Link
            </Text>
          </TouchableOpacity>
        </View>

        {itemType === 'Link' && (
          <>
            <Text style={styles.label}>Platform</Text>
            <PlatformPicker selected={platform} onSelect={setPlatform} />
          </>
        )}

        <Text style={styles.label}>{itemType === 'RSS' ? 'RSS Feed URL' : 'Link URL'}</Text>
        <BottomSheetTextInput
          style={styles.input}
          placeholder={itemType === 'RSS' ? 'https://example.com/feed/' : 'https://instagram.com/p/...'}
          placeholderTextColor={colors.textMuted}
          value={url}
          onChangeText={(t) => {
            setUrl(t);
            if (errorMsg) setErrorMsg('');
          }}
          onSubmitEditing={handleSubmit}
          editable={!submitting}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="done"
          accessibilityLabel={itemType === 'RSS' ? 'RSS feed URL' : 'Link URL'}
        />

        {errorMsg ? (
          <Text accessibilityRole="alert" style={styles.errorText}>
            {errorMsg}
          </Text>
        ) : null}

        <TouchableOpacity
          style={[styles.submitButton, (!url.trim() || submitting) && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={!url.trim() || submitting}
          accessibilityRole="button"
          accessibilityLabel="Add source"
          accessibilityState={{ disabled: !url.trim() || submitting, busy: submitting }}
        >
          {submitting ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.submitButtonText}>Add source</Text>
          )}
        </TouchableOpacity>
      </BottomSheetView>
    </BottomSheet>
  );
});

export default AddTopicItemSheet;

const createStyles = (colors) =>
  StyleSheet.create({
    content: {
      flex: 1,
      padding: 20,
      gap: 12,
    },
    heading: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 4,
    },
    typeRow: {
      flexDirection: 'row',
      gap: 10,
    },
    typeButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
    },
    typeButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    typeButtonText: {
      color: colors.textMuted,
      fontWeight: '600',
    },
    typeButtonTextActive: {
      color: colors.background,
    },
    label: {
      color: colors.textMuted,
      fontSize: 13,
      fontWeight: '600',
      marginTop: 6,
    },
    input: {
      backgroundColor: colors.background,
      borderRadius: 10,
      padding: 14,
      color: colors.text,
      fontSize: 15,
      borderWidth: 1,
      borderColor: colors.border,
    },
    submitButton: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 10,
    },
    submitButtonDisabled: {
      opacity: 0.4,
    },
    submitButtonText: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    errorText: {
      color: colors.dangerText,
      fontSize: 13,
      lineHeight: 18,
    },
  });