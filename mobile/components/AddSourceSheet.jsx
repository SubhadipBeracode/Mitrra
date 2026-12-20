import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  BackHandler,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetTextInput,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme/useAppTheme';
import { useEpisodeStore } from '../store/useEpisodeStore';
import { useNotificationStore } from '../store/useNotificationStore';

/* Tokens: move into theme once new files are allowed */
const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
const SEGMENT_PADDING = 4;
const SNAP_POINTS = ['65%']; // module-level: a new array every render makes gorhom re-measure
const TYPE_OPTIONS = [
  { value: 'RSS', label: 'RSS feed' },
  { value: 'Topic', label: 'Topic' },
  { value: 'Link', label: 'From link' },
];

const looksLikeUrl = (v) => /^https?:\/\/\S+$/i.test(v.trim());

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

/* Segmented control with a sliding indicator (native-driven, so it stays smooth) */
function SegmentedControl({ options, value, onChange, disabled, reduceMotion, styles }) {
  const [width, setWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);

  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const segmentWidth = width ? (width - SEGMENT_PADDING * 2) / options.length : 0;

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
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            disabled={disabled}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityLabel={o.label}
            accessibilityState={{ selected, disabled }}
            style={styles.segmentItem}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              style={[styles.segmentText, selected && styles.segmentTextActive]}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const AddSourceSheet = forwardRef(({ onSubmit, onLinkGenerated, onLinkError }, ref) => {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(colors, insets.bottom), [colors, insets.bottom]);
  const reduceMotion = useReducedMotion();

  const [name, setName] = useState('');
  const [type, setType] = useState('RSS');
  const [url, setUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [generatingFromLink, setGeneratingFromLink] = useState(false);
  const [focused, setFocused] = useState(null);

  const urlInputRef = useRef(null);
  const panelOpacity = useRef(new Animated.Value(1)).current;
  const isFirstRender = useRef(true);
  const [isOpen, setIsOpen] = useState(false);

  // Hardware back closes the sheet first and stays on Sources;
  // only a second back (sheet closed) navigates away.
  useEffect(() => {
    if (!isOpen) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      ref.current?.close();
      return true;
    });
    return () => sub.remove();
  }, [isOpen, ref]);

  const generateFromUrl = useEpisodeStore((s) => s.generateFromUrl);

  // Soft cross-fade when the form changes between types
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (reduceMotion) return;
    panelOpacity.setValue(0);
    Animated.timing(panelOpacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [type, reduceMotion, panelOpacity]);

  const handleSubmit = useCallback(() => {
    if (!name.trim()) return;
    if (type === 'RSS' && !url.trim()) return;

    onSubmit({
      name: name.trim(),
      type,
      url: type === 'RSS' ? url.trim() : null,
    });

    setName('');
    setType('RSS');
    setUrl('');
    ref.current?.close();
  }, [name, type, url, onSubmit, ref]);

  const handleGenerateFromLink = useCallback(async () => {
    if (!linkUrl.trim() || generatingFromLink) return;

    setGeneratingFromLink(true);
    // Register the push token first (awaited) so the server can alert the user
    // the moment this link's episode is ready — even if they leave the app.
    await useNotificationStore.getState().initializePush();
    let result;
    try {
      result = await generateFromUrl(linkUrl.trim());
    } catch (e) {
      result = { success: false, error: e?.message };
    } finally {
      setGeneratingFromLink(false);
    }

    if (result?.success) {
      setLinkUrl('');
      ref.current?.close();
      onLinkGenerated?.();
    } else {
      onLinkError?.(result?.error);
    }
  }, [linkUrl, generatingFromLink, generateFromUrl, onLinkGenerated, onLinkError, ref]);

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.55}
        pressBehavior="close"
      />
    ),
    []
  );

  const isValid = name.trim() && (type !== 'RSS' || url.trim());
  const urlWarn = type === 'RSS' && url.trim().length > 0 && !looksLikeUrl(url);
  const linkWarn = linkUrl.trim().length > 0 && !looksLikeUrl(linkUrl);
  const linkDisabled = !linkUrl.trim() || generatingFromLink;

  return (
    <BottomSheet
      ref={ref}
      index={-1}
      snapPoints={SNAP_POINTS}
      onChange={(index) => setIsOpen(index >= 0)}
      enablePanDownToClose
      keyboardBehavior="fillParent"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.sheetBackground}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetView style={styles.content}>
        <Text accessibilityRole="header" style={styles.heading}>
          Add source
        </Text>

        <SegmentedControl
          options={TYPE_OPTIONS}
          value={type}
          onChange={setType}
          disabled={generatingFromLink}
          reduceMotion={reduceMotion}
          styles={styles}
        />

        <Animated.View style={[styles.panel, { opacity: panelOpacity }]}>
          {type === 'Link' ? (
            <>
              <View style={styles.field}>
                <Text style={styles.label}>Link URL</Text>
                <BottomSheetTextInput
                  style={[styles.input, focused === 'link' && styles.inputFocused]}
                  placeholder="https://example.com/article"
                  placeholderTextColor={colors.textMuted}
                  value={linkUrl}
                  onChangeText={setLinkUrl}
                  onFocus={() => setFocused('link')}
                  onBlur={() => setFocused(null)}
                  editable={!generatingFromLink}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  textContentType="URL"
                  returnKeyType="go"
                  onSubmitEditing={handleGenerateFromLink}
                  accessibilityLabel="Link URL"
                />
                <Text style={[styles.helper, linkWarn && styles.helperWarn]}>
                  {linkWarn
                    ? 'Use the full link, starting with https://'
                    : "Paste a link to any article, blog post, or public page. We'll turn it into a podcast episode right away."}
                </Text>
              </View>

              <Pressable
                onPress={handleGenerateFromLink}
                disabled={linkDisabled}
                accessibilityRole="button"
                accessibilityLabel="Generate episode"
                accessibilityState={{ disabled: linkDisabled, busy: generatingFromLink }}
                style={({ pressed }) => [
                  styles.submitButton,
                  !linkUrl.trim() && styles.submitButtonDisabled,
                  pressed && styles.pressed,
                ]}
              >
                {generatingFromLink ? (
                  <ActivityIndicator color={colors.onPrimary} />
                ) : (
                  <Text style={styles.submitButtonText}>Generate episode</Text>
                )}
              </Pressable>
            </>
          ) : (
            <>
              <View style={styles.field}>
                <Text style={styles.label}>Source name</Text>
                <BottomSheetTextInput
                  style={[styles.input, focused === 'name' && styles.inputFocused]}
                  placeholder="e.g. TechCrunch"
                  placeholderTextColor={colors.textMuted}
                  value={name}
                  onChangeText={setName}
                  onFocus={() => setFocused('name')}
                  onBlur={() => setFocused(null)}
                  returnKeyType={type === 'RSS' ? 'next' : 'done'}
                  onSubmitEditing={() => (type === 'RSS' ? urlInputRef.current?.focus() : handleSubmit())}
                  accessibilityLabel="Source name"
                />
              </View>

              {type === 'RSS' && (
                <View style={styles.field}>
                  <Text style={styles.label}>RSS feed URL</Text>
                  <BottomSheetTextInput
                    ref={urlInputRef}
                    style={[styles.input, focused === 'url' && styles.inputFocused]}
                    placeholder="https://techcrunch.com/feed/"
                    placeholderTextColor={colors.textMuted}
                    value={url}
                    onChangeText={setUrl}
                    onFocus={() => setFocused('url')}
                    onBlur={() => setFocused(null)}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="url"
                    textContentType="URL"
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                    accessibilityLabel="RSS feed URL"
                  />
                  {urlWarn ? (
                    <Text style={[styles.helper, styles.helperWarn]}>
                      Use the full link, starting with https://
                    </Text>
                  ) : null}
                </View>
              )}

              <Pressable
                onPress={handleSubmit}
                disabled={!isValid}
                accessibilityRole="button"
                accessibilityLabel="Add source"
                accessibilityState={{ disabled: !isValid }}
                style={({ pressed }) => [
                  styles.submitButton,
                  !isValid && styles.submitButtonDisabled,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.submitButtonText}>Add source</Text>
              </Pressable>
            </>
          )}
        </Animated.View>
      </BottomSheetView>
    </BottomSheet>
  );
});

export default AddSourceSheet;

const createStyles = (colors, bottomInset) =>
  StyleSheet.create({
    sheetBackground: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
    },
    handle: { backgroundColor: colors.textMuted, width: 40 },
    content: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: space.sm,
      // + floating tab bar clearance (70px tall + its bottom offset) so the
      // submit button is never hidden underneath the tab bar in Sources tab.
      paddingBottom: space.xl + Math.max(bottomInset, 16) + 82,
      gap: space.lg,
    },
    heading: {
      color: colors.text,
      fontSize: 20,
      lineHeight: 28,
      fontWeight: '700',
    },
    panel: { gap: space.lg },
    field: { gap: space.sm },
    label: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '600',
    },
    input: {
      minHeight: 52,
      backgroundColor: colors.background,
      borderRadius: 12,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
      color: colors.text,
      fontSize: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputFocused: { borderColor: colors.primary },
    helper: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 18,
    },
    helperWarn: { color: colors.warning },
    segment: {
      flexDirection: 'row',
      padding: SEGMENT_PADDING,
      borderRadius: 14,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    segmentIndicator: {
      position: 'absolute',
      top: SEGMENT_PADDING,
      bottom: SEGMENT_PADDING,
      left: SEGMENT_PADDING,
      borderRadius: 10,
      backgroundColor: colors.primary,
    },
    segmentItem: {
      flex: 1,
      minHeight: 48,
      paddingHorizontal: space.xs,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentText: {
      color: colors.textMuted,
      fontSize: 14,
      fontWeight: '600',
    },
    segmentTextActive: { color: colors.onPrimary, fontWeight: '700' },
    submitButton: {
      minHeight: 52,
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: space.md,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: space.xs,
    },
    submitButtonDisabled: { opacity: 0.4 },
    submitButtonText: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  });