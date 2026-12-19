// import { useEffect, useState } from 'react';
// import { View, Text, FlatList, ActivityIndicator, RefreshControl, StyleSheet, TouchableOpacity } from 'react-native';
// import { useRouter } from 'expo-router';
// import { Headphones } from 'lucide-react-native';
// import { useAppTheme } from '../../theme/useAppTheme';
// import { useEpisodeStore } from '../../store/useEpisodeStore';
// import { usePlayerStore } from '../../store/usePlayerStore';
// import EpisodeCard from '../../components/EpisodeCard';
// import EmptyState from '../../components/EmptyState';
// import CustomAlert from '../../components/CustomAlert';
// import ScreenGradientBackground from '../../components/ScreenGradientBackground';
// import { useAuthStore } from '../../store/useAuthStore';

// export default function Home() {
//   const router = useRouter();
//   const { colors } = useAppTheme();
//   const styles = createStyles(colors);

//   const episodes = useEpisodeStore((s) => s.episodes);
//   const loading = useEpisodeStore((s) => s.loading);
//   const fetchEpisodes = useEpisodeStore((s) => s.fetchEpisodes);
//   const removeEpisode = useEpisodeStore((s) => s.removeEpisode);
//   const playEpisode = usePlayerStore((s) => s.playEpisode);

//   const [episodeToDelete, setEpisodeToDelete] = useState(null);

//   const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

//   useEffect(() => {
//     if (isAuthenticated) {
//       fetchEpisodes();
//     }
//   }, [isAuthenticated]);

//   const handleConfirmDelete = async () => {
//     if (episodeToDelete) {
//       await removeEpisode(episodeToDelete._id);
//       setEpisodeToDelete(null);
//     }
//   };

//   if (loading) {
//     return (
//       <ScreenGradientBackground>
//         <View style={styles.centerContainer}>
//           <ActivityIndicator size="large" color={colors.primary} />
//         </View>
//       </ScreenGradientBackground>
//     );
//   }

//   return (
//     <ScreenGradientBackground>
//       <View style={styles.container}>
//         <Text style={styles.header}>Your Episodes</Text>
//         <FlatList
//           data={episodes}
//           keyExtractor={(item) => item._id}
//           renderItem={({ item }) => (
//             <EpisodeCard
//               episode={item}
//               onPress={() => router.push(`/episode/${item._id}`)}
//               onPlayPress={() => playEpisode(item)}
//               onDeletePress={() => setEpisodeToDelete(item)}
//             />
//           )}
//           contentContainerStyle={episodes.length === 0 ? { flex: 1 } : { paddingBottom: 90 }}
//           refreshControl={
//             <RefreshControl
//               refreshing={loading}
//               onRefresh={fetchEpisodes}
//               tintColor={colors.primary}
//               colors={[colors.primary]}
//             />
//           }
//           ListEmptyComponent={
//             <EmptyState
//               imageSource={require('../../assets/image/avatar.png')}
//               title="No episodes yet"
//               subtitle="Add a few sources and your first digest will be ready soon"
//               buttonText="Go to Sources"
//               onButtonPress={() => router.push('/(tabs)/sources')}
//             />

//           }

//         />


//         <CustomAlert
//           visible={!!episodeToDelete}
//           title="Delete Episode?"
//           message={`Are you sure you want to delete "${episodeToDelete?.title}"? This can't be undone.`}
//           confirmText="Delete"
//           destructive
//           onConfirm={handleConfirmDelete}
//           onCancel={() => setEpisodeToDelete(null)}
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
//     centerContainer: {
//       flex: 1,
//       justifyContent: 'center',
//       alignItems: 'center',
//     },
//     header: {
//       color: colors.text,
//       fontSize: 24,
//       fontWeight: '800',
//       marginHorizontal: 16,
//       marginBottom: 15,
//       textAlign: 'center',
//     },
//   });
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  FlatList,
  LayoutAnimation,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Trash2, AlertCircle } from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme';
import { useEpisodeStore } from '../../store/useEpisodeStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useAuthStore } from '../../store/useAuthStore';
import EpisodeCard from '../../components/EpisodeCard';
import EmptyState from '../../components/EmptyState';
import Snackbar from '../../components/Snackbar';
import ScreenGradientBackground from '../../components/ScreenGradientBackground';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* ------------------------------------------------------------------ */
/* Tokens (move these into your theme so every screen shares them)     */
/* ------------------------------------------------------------------ */
const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
const SCREEN_PADDING = 20;
const CARD_RADIUS = 16;
const SKELETON_HEIGHT = 96;
const SWIPE_ACTION_WIDTH = 88;
const LIST_BOTTOM_INSET = 96; // tab bar + mini player clearance
const UNDO_WINDOW_MS = 5000;

const keyExtractor = (item) => item._id;

const withAlpha = (color, alpha) =>
  /^#[0-9a-f]{6}$/i.test(color)
    ? color + Math.round(alpha * 255).toString(16).padStart(2, '0')
    : color;

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */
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
function EpisodeSkeletons({ color, reduceMotion }) {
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
      accessibilityLabel="Loading episodes"
      importantForAccessibility="yes"
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <Animated.View
          key={i}
          style={{
            height: SKELETON_HEIGHT,
            marginHorizontal: SCREEN_PADDING,
            marginBottom: space.md,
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
/* Row: memoized so a store update elsewhere doesn't re-render 50 cards */
/* ------------------------------------------------------------------ */
const EpisodeRow = memo(function EpisodeRow({ episode, onOpen, onPlay, onDelete, styles }) {
  const handleOpen = useCallback(() => onOpen(episode._id), [onOpen, episode._id]);
  const handlePlay = useCallback(() => onPlay(episode), [onPlay, episode]);
  const handleDelete = useCallback(() => onDelete(episode), [onDelete, episode]);

  const renderRightActions = useCallback(
    () => (
      <View style={styles.swipeAction}>
        <Trash2 size={24} color="#FFFFFF" />
      </View>
    ),
    [styles]
  );

  return (
    <ReanimatedSwipeable
      friction={2}
      overshootRight={false}
      rightThreshold={SWIPE_ACTION_WIDTH * 0.8}
      renderRightActions={renderRightActions}
      onSwipeableOpen={handleDelete}
    >
      <EpisodeCard
        episode={episode}
        onPress={handleOpen}
        onPlayPress={handlePlay}
        onDeletePress={handleDelete}
      />
    </ReanimatedSwipeable>
  );
});

/* ------------------------------------------------------------------ */
/* Screen                                                              */
/* ------------------------------------------------------------------ */
export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors, insets.top), [colors, insets.top]);

  const reduceMotion = useReducedMotion();
  const reduceMotionRef = useRef(reduceMotion);
  reduceMotionRef.current = reduceMotion;

  const episodes = useEpisodeStore((s) => s.episodes);
  const fetchEpisodes = useEpisodeStore((s) => s.fetchEpisodes);
  const removeEpisode = useEpisodeStore((s) => s.removeEpisode);
  const playEpisode = usePlayerStore((s) => s.playEpisode);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [hasFetched, setHasFetched] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const [hiddenIds, setHiddenIds] = useState([]);
  const [snack, setSnack] = useState({ visible: false, message: '', actionLabel: null });
  const pendingRef = useRef(null); // { episode, timer }

  /* ---------- data ---------- */
  const load = useCallback(async () => {
    try {
      setError(false);
      await fetchEpisodes();
    } catch {
      setError(true);
    } finally {
      setHasFetched(true);
    }
  }, [fetchEpisodes]);

  useEffect(() => {
    if (isAuthenticated) load();
  }, [isAuthenticated, load]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  /* ---------- delete with undo ---------- */
  const animateList = useCallback(() => {
    if (!reduceMotionRef.current) {
      LayoutAnimation.configureNext(LayoutAnimation.create(200, 'easeInEaseOut', 'opacity'));
    }
  }, []);

  const unhide = useCallback((id) => {
    setHiddenIds((ids) => ids.filter((x) => x !== id));
  }, []);

  const commitDelete = useCallback(
    async (episode) => {
      try {
        await removeEpisode(episode._id);
        unhide(episode._id);
      } catch {
        animateList();
        unhide(episode._id);
        setSnack({
          visible: true,
          message: `Couldn't delete "${episode.title}". Try again.`,
          actionLabel: null,
        });
      }
    },
    [removeEpisode, unhide, animateList]
  );

  const handleUndo = useCallback(() => {
    const pending = pendingRef.current;
    if (!pending) return;
    clearTimeout(pending.timer);
    pendingRef.current = null;
    animateList();
    unhide(pending.episode._id);
    setSnack((s) => ({ ...s, visible: false }));
  }, [animateList, unhide]);

  const handleDelete = useCallback(
    (episode) => {
      // Only one undo window at a time: finalize the previous delete first.
      const previous = pendingRef.current;
      if (previous) {
        clearTimeout(previous.timer);
        pendingRef.current = null;
        commitDelete(previous.episode);
      }

      animateList();
      setHiddenIds((ids) => (ids.includes(episode._id) ? ids : [...ids, episode._id]));

      const timer = setTimeout(() => {
        pendingRef.current = null;
        setSnack((s) => ({ ...s, visible: false }));
        commitDelete(episode);
      }, UNDO_WINDOW_MS);

      pendingRef.current = { episode, timer };
      setSnack({
        visible: true,
        message: `Deleted "${episode.title}"`,
        actionLabel: 'Undo',
      });
    },
    [animateList, commitDelete]
  );

  // Leaving the screen finalizes any delete that is still waiting.
  useEffect(
    () => () => {
      const pending = pendingRef.current;
      if (pending) {
        clearTimeout(pending.timer);
        removeEpisode(pending.episode._id).catch(() => {});
      }
    },
    [removeEpisode]
  );

  /* ---------- list wiring ---------- */
  const visibleEpisodes = useMemo(
    () => (hiddenIds.length ? episodes.filter((e) => !hiddenIds.includes(e._id)) : episodes),
    [episodes, hiddenIds]
  );

  const handleOpen = useCallback((id) => router.push(`/episode/${id}`), [router]);

  const renderItem = useCallback(
    ({ item }) => (
      <EpisodeRow
        episode={item}
        onOpen={handleOpen}
        onPlay={playEpisode}
        onDelete={handleDelete}
        styles={styles}
      />
    ),
    [handleOpen, playEpisode, handleDelete, styles]
  );

  const initialLoading = isAuthenticated && !hasFetched;
  const isEmpty = visibleEpisodes.length === 0;

  const banner =
    error && !isEmpty
      ? { Icon: AlertCircle, text: "Couldn't refresh. Pull down to try again." }
      : null;

  const listEmpty = error ? (
    <EmptyState
      imageSource={require('../../assets/image/avatar.png')}
      title="Couldn't load your episodes"
      subtitle="Check your connection and try again."
      buttonText="Try again"
      onButtonPress={load}
    />
  ) : (
    <EmptyState
      imageSource={require('../../assets/image/avatar.png')}
      title="No episodes yet"
      subtitle="Add a few sources and your first digest will be ready soon"
      buttonText="Go to Sources"
      onButtonPress={() => router.navigate('/(tabs)/sources')}
    />
  );

  return (
    <ScreenGradientBackground>
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.header}>
          Your Episodes
        </Text>

        {banner ? (
          <View accessibilityRole="alert" style={styles.banner}>
            <banner.Icon size={16} color={colors.text} />
            <Text style={styles.bannerText}>{banner.text}</Text>
          </View>
        ) : null}

        {initialLoading ? (
          <EpisodeSkeletons color={colors.text} reduceMotion={reduceMotion} />
        ) : (
          <FlatList
            data={visibleEpisodes}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            contentContainerStyle={isEmpty ? styles.listEmpty : styles.listContent}
            showsVerticalScrollIndicator={false}
            initialNumToRender={8}
            maxToRenderPerBatch={8}
            windowSize={9}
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

        <Snackbar
          visible={snack.visible}
          message={snack.message}
          actionLabel={snack.actionLabel}
          onAction={handleUndo}
          bottomOffset={LIST_BOTTOM_INSET}
          reduceMotion={reduceMotion}
        />
      </View>
    </ScreenGradientBackground>
  );
}

const createStyles = (colors, topInset) => {
  const danger = colors.error ?? colors.danger ?? '#D92D20';
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: topInset + space.lg,
    },
    header: {
      color: colors.text,
      fontSize: 24,
      lineHeight: 32,
      fontWeight: '800',
      marginHorizontal: SCREEN_PADDING,
      marginBottom: space.lg,
      textAlign: 'center',
    },
    listContent: {
      paddingBottom: LIST_BOTTOM_INSET,
    },
    listEmpty: {
      flexGrow: 1,
    },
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
      backgroundColor: withAlpha(colors.text, 0.08),
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: withAlpha(colors.text, 0.2),
    },
    bannerText: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
      lineHeight: 20,
    },
    swipeAction: {
      width: SWIPE_ACTION_WIDTH,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: danger,
      borderRadius: CARD_RADIUS,
    },
  });
};