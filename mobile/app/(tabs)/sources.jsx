// import { useEffect, useState } from 'react';
// import { View, Text, FlatList, TouchableOpacity, TextInput, RefreshControl, StyleSheet } from 'react-native';
// import { useRouter } from 'expo-router';
// import { Plus, Folder, Trash2 } from 'lucide-react-native';
// import { useAppTheme } from '../../theme/useAppTheme';
// import { useTopicStore } from '../../store/useTopicStore';
// import EmptyState from '../../components/EmptyState';
// import CustomAlert from '../../components/CustomAlert';
// import ScreenGradientBackground from '../../components/ScreenGradientBackground';
// import { useAuthStore } from '../../store/useAuthStore';
// export default function Sources() {
//   const router = useRouter();
//   const { colors } = useAppTheme();
//   const styles = createStyles(colors);

//   const topics = useTopicStore((s) => s.topics);
//   const loading = useTopicStore((s) => s.loading);
//   const fetchTopics = useTopicStore((s) => s.fetchTopics);
//   const addTopic = useTopicStore((s) => s.addTopic);
//   const removeTopic = useTopicStore((s) => s.removeTopic);

//   const [showAddInput, setShowAddInput] = useState(false);
//   const [newTopicName, setNewTopicName] = useState('');
//   const [topicToDelete, setTopicToDelete] = useState(null);

// const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

// useEffect(() => {
//   if (isAuthenticated) {
//     fetchTopics();
//   }
// }, [isAuthenticated]);

//   const handleAddTopic = async () => {
//     if (!newTopicName.trim()) return;
//     await addTopic(newTopicName.trim());
//     setNewTopicName('');
//     setShowAddInput(false);
//   };

//   const handleConfirmDelete = async () => {
//     if (topicToDelete) {
//       await removeTopic(topicToDelete._id);
//       setTopicToDelete(null);
//     }
//   };

//   return (
//     <ScreenGradientBackground>
//       <View style={styles.container}>
//         <View style={styles.headerRow}>
//           <Text style={styles.header}>Your Topics</Text>
//           <TouchableOpacity
//             style={styles.addButton}
//             onPress={() => setShowAddInput((prev) => !prev)}
//           >
//             <Plus color={colors.background} size={22} />
//           </TouchableOpacity>
//         </View>

//         {showAddInput && (
//           <View style={styles.addRow}>
//             <TextInput
//               style={styles.addInput}
//               placeholder="Topic name (e.g. Tech News)"
//               placeholderTextColor={colors.textMuted}
//               value={newTopicName}
//               onChangeText={setNewTopicName}
//               onSubmitEditing={handleAddTopic}
//               autoFocus
//             />
//             <TouchableOpacity style={styles.addConfirmButton} onPress={handleAddTopic}>
//               <Text style={styles.addConfirmText}>Add</Text>
//             </TouchableOpacity>
//           </View>
//         )}

//         <FlatList
//           data={topics}
//           keyExtractor={(item) => item._id}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               style={styles.topicCard}
//               onPress={() => router.push(`/topic/${item._id}`)}
//               activeOpacity={0.7}
//             >
//               <View style={styles.topicLeft}>
//                 <View style={styles.topicIcon}>
//                   <Folder color={colors.primary} size={20} />
//                 </View>
//                 <Text style={styles.topicName}>{item.name}</Text>
//               </View>
//               <TouchableOpacity
//                 onPress={() => setTopicToDelete(item)}
//                 hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
//               >
//                 <Trash2 color={colors.danger} size={20} />
//               </TouchableOpacity>
//             </TouchableOpacity>
//           )}
//           contentContainerStyle={topics.length === 0 ? { flex: 1 } : { paddingBottom: 20 }}
//           refreshControl={
//             <RefreshControl
//               refreshing={loading}
//               onRefresh={fetchTopics}
//               tintColor={colors.primary}
//               colors={[colors.primary]}
//             />
//           }
//           ListEmptyComponent={
//             <EmptyState
//               imageSource={require('../../assets/image/folder.png')}
//               title="No topics yet"
//               subtitle="Tap + to create a topic, then add RSS feeds or links to it"
             
//             />
//           }
//         />

//         <CustomAlert
//           visible={!!topicToDelete}
//           title="Delete Topic?"
//           message={`Are you sure you want to delete "${topicToDelete?.name}"? This will remove all its sources too.`}
//           confirmText="Delete"
//           destructive
//           onConfirm={handleConfirmDelete}
//           onCancel={() => setTopicToDelete(null)}
//         />
//       </View>
//     </ScreenGradientBackground>
//   );
// }

// const createStyles = (colors) =>
//   StyleSheet.create({
//     container: {
//       flex: 1,
//       paddingTop: 40,
//     },
//     headerRow: {
//       flexDirection: 'row',
//       justifyContent: 'space-between',
//       alignItems: 'center',
//       marginHorizontal: 16,
//       marginBottom: 16,
//     },
//     header: {
//       color: colors.text,
//       fontSize: 24,
//       fontWeight: '700',
//     },
//     addButton: {
//       width: 40,
//       height: 40,
//       borderRadius: 20,
//       backgroundColor: colors.primary,
//       justifyContent: 'center',
//       alignItems: 'center',
//       top: 5
//     },
//     addRow: {
//       flexDirection: 'row',
//       gap: 10,
//       marginHorizontal: 16,
//       marginBottom: 16,
//     },
//     addInput: {
//       flex: 1,
//       backgroundColor: colors.surface,
//       borderRadius: 10,
//       paddingHorizontal: 14,
//       paddingVertical: 12,
//       color: colors.text,
//       fontSize: 14,
//       borderWidth: 1,
//       borderColor: colors.border,
//     },
//     addConfirmButton: {
//       backgroundColor: colors.primary,
//       borderRadius: 10,
//       paddingHorizontal: 18,
//       justifyContent: 'center',
//     },
//     addConfirmText: {
//       color: colors.background,
//       fontWeight: '700',
//     },
//     topicCard: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       justifyContent: 'space-between',
//       backgroundColor: colors.surface,
//       borderRadius: 12,
//       padding: 16,
//       marginHorizontal: 16,
//       marginVertical: 6,
//     },
//     topicLeft: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       gap: 12,
//     },
//     topicIcon: {
//       width: 40,
//       height: 40,
//       borderRadius: 10,
//       backgroundColor: colors.background,
//       justifyContent: 'center',
//       alignItems: 'center',
//     },
//     topicName: {
//       color: colors.text,
//       fontSize: 16,
//       fontWeight: '600',
//     },
//   });

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  LayoutAnimation,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, Folder, Trash2, ChevronRight, AlertCircle } from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme';
import { useTopicStore } from '../../store/useTopicStore';
import { useAuthStore } from '../../store/useAuthStore';
import EmptyState from '../../components/EmptyState';
import CustomAlert from '../../components/CustomAlert';
import ScreenGradientBackground from '../../components/ScreenGradientBackground';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* ------------------------------------------------------------------ */
/* Tokens (move into theme when you can add files)                     */
/* ------------------------------------------------------------------ */
const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
const SCREEN_PADDING = 20;
const CARD_RADIUS = 16;
const ICON_TILE = 40;
const LIST_BOTTOM_INSET = 96; // tab bar + mini player clearance (same as Home)
const SKELETON_HEIGHT = 72;

const keyExtractor = (item) => item._id;

const withAlpha = (color, alpha) =>
  /^#[0-9a-f]{6}$/i.test(color)
    ? color + Math.round(alpha * 255).toString(16).padStart(2, '0')
    : color;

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
/* Loading skeleton: one shared animated value for all rows            */
/* ------------------------------------------------------------------ */
function TopicSkeletons({ color, reduceMotion }) {
  const opacity = useRef(new Animated.Value(0.08)).current;

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(0.1);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.16, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.08, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity, reduceMotion]);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading topics"
      importantForAccessibility="yes"
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <Animated.View
          key={i}
          style={{
            height: SKELETON_HEIGHT,
            marginHorizontal: SCREEN_PADDING,
            marginVertical: 6,
            borderRadius: CARD_RADIUS,
            backgroundColor: color,
            opacity,
          }}
        />
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Card: open area and delete are siblings (no nested touchables)      */
/* ------------------------------------------------------------------ */
const TopicCard = memo(function TopicCard({ topic, onOpen, onDelete, styles, colors }) {
  const handleOpen = useCallback(() => onOpen(topic._id), [onOpen, topic._id]);
  const handleDelete = useCallback(() => onDelete(topic), [onDelete, topic]);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={handleOpen}
        accessibilityRole="button"
        accessibilityLabel={`${topic.name}. Open topic`}
        style={({ pressed }) => [styles.cardMain, pressed && styles.cardMainPressed]}
      >
        <View style={styles.topicIcon}>
          <Folder color={colors.primary} size={20} />
        </View>
        <Text style={styles.topicName} numberOfLines={1}>
          {topic.name}
        </Text>
        <ChevronRight color={colors.textMuted} size={18} />
      </Pressable>

      <Pressable
        onPress={handleDelete}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${topic.name}`}
        style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
      >
        <Trash2 color={colors.dangerText} size={20} />
      </Pressable>
    </View>
  );
});

/* ------------------------------------------------------------------ */
/* Screen                                                              */
/* ------------------------------------------------------------------ */
export default function Sources() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors, insets.top), [colors, insets.top]);
  const reduceMotion = useReducedMotion();
  const reduceMotionRef = useRef(reduceMotion);
  reduceMotionRef.current = reduceMotion;

  const topics = useTopicStore((s) => s.topics);
  const fetchTopics = useTopicStore((s) => s.fetchTopics);
  const addTopic = useTopicStore((s) => s.addTopic);
  const removeTopic = useTopicStore((s) => s.removeTopic);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [hasFetched, setHasFetched] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const [showAddInput, setShowAddInput] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState(null);
  const [inputFocused, setInputFocused] = useState(false);

  const [topicToDelete, setTopicToDelete] = useState(null);
  const [hiddenIds, setHiddenIds] = useState([]);
  const [errorAlert, setErrorAlert] = useState(null);

  /* ---------- plus button rotates into a close button ---------- */
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(rotation, {
      toValue: showAddInput ? 1 : 0,
      duration: reduceMotion ? 0 : 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [showAddInput, reduceMotion, rotation]);

  const animateList = useCallback(() => {
    if (!reduceMotionRef.current) {
      LayoutAnimation.configureNext(LayoutAnimation.create(200, 'easeInEaseOut', 'opacity'));
    }
  }, []);

  /* ---------- data ---------- */
  const load = useCallback(async () => {
    try {
      setError(false);
      await fetchTopics();
    } catch {
      setError(true);
    } finally {
      setHasFetched(true);
    }
  }, [fetchTopics]);

  useEffect(() => {
    if (isAuthenticated) load();
  }, [isAuthenticated, load]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  /* ---------- add ---------- */
  const toggleComposer = useCallback(() => {
    animateList();
    setShowAddInput((prev) => !prev);
    setAddError(null);
  }, [animateList]);

  const openComposer = useCallback(() => {
    animateList();
    setShowAddInput(true);
  }, [animateList]);

  const handleAddTopic = useCallback(async () => {
    const trimmed = newTopicName.trim();
    if (!trimmed || adding) return;

    setAdding(true);
    setAddError(null);
    try {
      const result = await addTopic(trimmed);
      if (result && result.success === false) throw new Error(result.error || 'failed');
      animateList();
      setNewTopicName('');
      setShowAddInput(false);
    } catch {
      // Keep the input open and the text intact so nothing the user typed is lost
      setAddError("Couldn't add this topic. Check your connection and try again.");
    } finally {
      setAdding(false);
    }
  }, [newTopicName, adding, addTopic, animateList]);

  /* ---------- delete ---------- */
  const askDelete = useCallback((topic) => setTopicToDelete(topic), []);

  const handleConfirmDelete = useCallback(async () => {
    const topic = topicToDelete;
    if (!topic) return;

    // Close the dialog and remove the card right away; bring it back if the server says no
    setTopicToDelete(null);
    animateList();
    setHiddenIds((ids) => [...ids, topic._id]);

    const restore = () => setHiddenIds((ids) => ids.filter((id) => id !== topic._id));
    try {
      const result = await removeTopic(topic._id);
      if (result && result.success === false) throw new Error(result.error || 'failed');
      restore(); // store already dropped it, this just cleans up the id
    } catch {
      animateList();
      restore();
      setTimeout(
        () =>
          setErrorAlert({
            title: "Couldn't delete topic",
            message: `"${topic.name}" is still there. Check your connection and try again.`,
          }),
        250
      );
    }
  }, [topicToDelete, removeTopic, animateList]);

  /* ---------- list ---------- */
  const visibleTopics = useMemo(
    () => (hiddenIds.length ? topics.filter((t) => !hiddenIds.includes(t._id)) : topics),
    [topics, hiddenIds]
  );

  const handleOpenTopic = useCallback((id) => router.push(`/topic/${id}`), [router]);

  const renderItem = useCallback(
    ({ item }) => (
      <TopicCard
        topic={item}
        onOpen={handleOpenTopic}
        onDelete={askDelete}
        styles={styles}
        colors={colors}
      />
    ),
    [handleOpenTopic, askDelete, styles, colors]
  );

  const initialLoading = isAuthenticated && !hasFetched;
  const isEmpty = visibleTopics.length === 0;
  const canAdd = newTopicName.trim().length > 0 && !adding;

  const listEmpty = error ? (
    <EmptyState
      imageSource={require('../../assets/image/folder.png')}
      title="Couldn't load your topics"
      subtitle="Check your connection and try again."
      buttonText="Try again"
      onButtonPress={load}
    />
  ) : (
    <EmptyState
      imageSource={require('../../assets/image/folder.png')}
      title="No topics yet"
      subtitle="Tap + to create a topic, then add RSS feeds or links to it"
      buttonText="Create a topic"
      onButtonPress={openComposer}
    />
  );

  return (
    <ScreenGradientBackground>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text accessibilityRole="header" style={styles.header}>
              Your Topics
            </Text>
            {!initialLoading && !isEmpty ? (
              <Text style={styles.subheader}>
                {visibleTopics.length} {visibleTopics.length === 1 ? 'topic' : 'topics'}
              </Text>
            ) : null}
          </View>

          <Pressable
            onPress={toggleComposer}
            accessibilityRole="button"
            accessibilityLabel={showAddInput ? 'Close add topic' : 'Add topic'}
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          >
            <Animated.View
              style={{
                transform: [
                  {
                    rotate: rotation.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '45deg'],
                    }),
                  },
                ],
              }}
            >
              <Plus color={colors.onPrimary} size={24} />
            </Animated.View>
          </Pressable>
        </View>

        {showAddInput && (
          <View style={styles.composer}>
            <View style={styles.composerRow}>
              <TextInput
                style={[styles.addInput, inputFocused && styles.addInputFocused]}
                placeholder="Topic name (e.g. Tech News)"
                placeholderTextColor={colors.textMuted}
                value={newTopicName}
                onChangeText={(t) => {
                  setNewTopicName(t);
                  if (addError) setAddError(null);
                }}
                onSubmitEditing={handleAddTopic}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                editable={!adding}
                returnKeyType="done"
                accessibilityLabel="Topic name"
                autoFocus
              />
              <Pressable
                onPress={handleAddTopic}
                disabled={!canAdd}
                accessibilityRole="button"
                accessibilityLabel="Add topic"
                accessibilityState={{ disabled: !canAdd, busy: adding }}
                style={({ pressed }) => [
                  styles.addConfirmButton,
                  !canAdd && styles.addConfirmDisabled,
                  pressed && styles.pressed,
                ]}
              >
                {adding ? (
                  <ActivityIndicator color={colors.onPrimary} />
                ) : (
                  <Text style={styles.addConfirmText}>Add</Text>
                )}
              </Pressable>
            </View>
            {addError ? (
              <Text accessibilityRole="alert" style={styles.addErrorText}>
                {addError}
              </Text>
            ) : null}
          </View>
        )}

        {error && !isEmpty && !initialLoading ? (
          <View accessibilityRole="alert" style={styles.banner}>
            <AlertCircle size={16} color={colors.text} />
            <Text style={styles.bannerText}>Couldn't refresh. Pull down to try again.</Text>
          </View>
        ) : null}

        {initialLoading ? (
          <TopicSkeletons color={colors.text} reduceMotion={reduceMotion} />
        ) : (
          <FlatList
            data={visibleTopics}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            initialNumToRender={10}
            windowSize={9}
            contentContainerStyle={isEmpty ? styles.listEmpty : styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            ListEmptyComponent={listEmpty}
          />
        )}

        <CustomAlert
          visible={!!topicToDelete}
          title="Delete Topic?"
          message={`Are you sure you want to delete "${topicToDelete?.name}"? This will remove all its sources too.`}
          confirmText="Delete"
          destructive
          onConfirm={handleConfirmDelete}
          onCancel={() => setTopicToDelete(null)}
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
      </View>
    </ScreenGradientBackground>
  );
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */
const createStyles = (colors, topInset) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: topInset + space.lg,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginHorizontal: SCREEN_PADDING,
      marginBottom: space.lg,
    },
    headerText: { flex: 1, paddingRight: space.lg },
    header: {
      color: colors.text,
      fontSize: 28,
      lineHeight: 36,
      fontWeight: '700',
    },
    subheader: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 20,
    },
    addButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    pressed: { opacity: 0.85, transform: [{ scale: 0.96 }] },

    /* composer */
    composer: {
      marginHorizontal: SCREEN_PADDING,
      marginBottom: space.lg,
      gap: space.sm,
    },
    composerRow: {
      flexDirection: 'row',
      gap: space.md,
    },
    addInput: {
      flex: 1,
      minHeight: 52,
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
      color: colors.text,
      fontSize: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    addInputFocused: { borderColor: colors.primary },
    addConfirmButton: {
      minWidth: 72,
      minHeight: 52,
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingHorizontal: space.lg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    addConfirmDisabled: { opacity: 0.4 },
    addConfirmText: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    addErrorText: {
      color: colors.dangerText,
      fontSize: 13,
      lineHeight: 18,
      marginLeft: space.xs,
    },

    /* banner */
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      marginHorizontal: SCREEN_PADDING,
      marginBottom: space.md,
      paddingHorizontal: space.md,
      paddingVertical: space.sm,
      minHeight: 40,
      borderRadius: 12,
      backgroundColor: colors.surfaceElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    bannerText: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
      lineHeight: 20,
    },

    /* list */
    listContent: { paddingBottom: LIST_BOTTOM_INSET },
    listEmpty: { flexGrow: 1 },
    card: {
      flexDirection: 'row',
      alignItems: 'stretch',
      backgroundColor: colors.surface,
      borderRadius: CARD_RADIUS,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      marginHorizontal: SCREEN_PADDING,
      marginVertical: 6,
      overflow: 'hidden',
    },
    cardMain: {
      flex: 1,
      minHeight: SKELETON_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      paddingVertical: space.md,
      paddingLeft: space.lg,
      paddingRight: space.md,
    },
    cardMainPressed: { backgroundColor: colors.surfaceElevated },
    topicIcon: {
      width: ICON_TILE,
      height: ICON_TILE,
      borderRadius: 10,
      backgroundColor: withAlpha(colors.primary, 0.14),
      justifyContent: 'center',
      alignItems: 'center',
    },
    topicName: {
      flex: 1,
      color: colors.text,
      fontSize: 16,
      lineHeight: 22,
      fontWeight: '600',
    },
    deleteButton: {
      width: 56,
      justifyContent: 'center',
      alignItems: 'center',
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderLeftColor: colors.border,
    },
    deleteButtonPressed: { backgroundColor: withAlpha(colors.danger, 0.16) },
  });