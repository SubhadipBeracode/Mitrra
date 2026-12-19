import { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PagerView from 'react-native-pager-view';
import { Play, Pause, RotateCcw, RotateCw, ChevronLeft } from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme';
import { getEpisodeById } from '../../api/episodes';
import ProgressBar from '../../components/ProgressBar';
import { useEpisodeStore } from '../../store/useEpisodeStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import FeedbackButtons from '../../components/FeedbackButtons';
import ScreenGradientBackground from '../../components/ScreenGradientBackground';
import { useDownloadStore } from '../../store/useDownloadStore';
export default function EpisodePlayer() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const insets = useSafeAreaInsets();
  const [episode, setEpisode] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const pagerRef = useRef(null);

  const currentEpisode = usePlayerStore((s) => s.currentEpisode);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);
  const playEpisode = usePlayerStore((s) => s.playEpisode);
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const seekTo = usePlayerStore((s) => s.seekTo);
  const skip = usePlayerStore((s) => s.skip);

  const setFeedback = useEpisodeStore((s) => s.setFeedback);

  useEffect(() => {
    let cancelled = false;
    const downloadedVersion = useDownloadStore.getState().downloads[id];

    if (downloadedVersion && downloadedVersion.status === 'downloaded') {
      // Offline: downloaded data use karo, network call mat karo
      setEpisode({
        _id: downloadedVersion.episodeId,
        title: downloadedVersion.title,
        date: downloadedVersion.date,
        audioUrl: downloadedVersion.localUri,
        transcript: downloadedVersion.transcript,
        feedback: null,
      });
    } else {
      // Online: normal API se fetch karo
      getEpisodeById(id)
        .then((data) => {
          if (!cancelled) setEpisode(data);
        })
        .catch((error) => {
          console.error('Failed to fetch episode:', error.message);
          if (!cancelled) setLoadFailed(true);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [id]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  const handleRetry = () => {
    setLoadFailed(false);
    getEpisodeById(id)
      .then((data) => setEpisode(data))
      .catch((error) => {
        console.error('Failed to fetch episode:', error.message);
        setLoadFailed(true);
      });
  };

  const handleFeedback = (value) => {
    if (!episode) return;
    setFeedback(episode._id, value);
    setEpisode((prev) => (prev ? { ...prev, feedback: value } : prev));
  };

  const handleSeek = (percentage) => {
    seekTo(percentage * duration);
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const totalSeconds = Math.floor(seconds);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!episode) {
    return (
      <ScreenGradientBackground>
        <View style={[styles.container, styles.centerState, { paddingTop: insets.top + 16 }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>
          {loadFailed ? (
            <>
              <Text style={styles.stateTitle}>Couldn't load this episode</Text>
              <Text style={styles.stateText}>Check your connection and try again.</Text>
              <TouchableOpacity style={styles.retryButton} onPress={handleRetry} accessibilityRole="button" accessibilityLabel="Retry">
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.stateText}>Loading episode…</Text>
            </>
          )}
        </View>
      </ScreenGradientBackground>
    );
  }

  const isThisEpisodeActive = currentEpisode?._id === episode._id;
  const progress = isThisEpisodeActive && duration ? position / duration : 0;

  return (
    <ScreenGradientBackground>
      <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
        <View style={styles.topBar}>
          {/* Back stays visible on both pages so the user is never stuck on Transcript */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>
        </View>

        <View style={styles.tabRow}>
          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => pagerRef.current?.setPage(0)}
            accessibilityRole="tab"
            accessibilityState={{ selected: activePage === 0 }}
            accessibilityLabel="Player"
          >
            <Text style={[styles.tabLabel, activePage === 0 && styles.tabLabelActive]}>
              Player
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => pagerRef.current?.setPage(1)}
            accessibilityRole="tab"
            accessibilityState={{ selected: activePage === 1 }}
            accessibilityLabel="Transcript"
          >
            <Text style={[styles.tabLabel, activePage === 1 && styles.tabLabelActive]}>
              Transcript
            </Text>
          </TouchableOpacity>
        </View>

        <PagerView
          ref={pagerRef}
          style={styles.pager}
          initialPage={0}
          onPageSelected={(e) => setActivePage(e.nativeEvent.position)}
        >
          <View key="player" style={styles.page}>
            {episode.imageUrl ? (
              <Image source={{ uri: episode.imageUrl }} style={styles.artworkPlaceholder} />
            ) : (
              <View style={styles.artworkPlaceholder} />
            )}
            <Text style={styles.title} numberOfLines={3}>{episode.title}</Text>
            <Text style={styles.meta}>{episode.date || new Date(episode.createdAt).toLocaleDateString()}</Text>

            <View style={styles.progressSection}>
              <ProgressBar progress={progress} onSeek={handleSeek} />
              <View style={styles.timeRow}>
                <Text style={styles.timeText}>
                  {formatTime(isThisEpisodeActive ? position : 0)}
                </Text>
                <Text style={styles.timeText}>
                  {formatTime(isThisEpisodeActive ? duration : 0)}
                </Text>
              </View>
            </View>

            <View style={styles.controlsRow}>
              <TouchableOpacity
                style={styles.skipButton}
                onPress={() => skip(-10)}
                accessibilityRole="button"
                accessibilityLabel="Back 10 seconds"
              >
                <RotateCcw color={colors.text} size={28} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.playButton}
                accessibilityRole="button"
                accessibilityLabel={isThisEpisodeActive && isPlaying ? 'Pause' : 'Play'}
                onPress={() => {
                  if (isThisEpisodeActive) {
                    togglePlayPause();
                  } else {
                    playEpisode(episode);
                  }
                }}
              >
                {isThisEpisodeActive && isPlaying ? (
                  <Pause color={colors.onPrimary} size={28} fill={colors.onPrimary} />
                ) : (
                  <Play color={colors.onPrimary} size={28} fill={colors.onPrimary} />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.skipButton}
                onPress={() => skip(10)}
                accessibilityRole="button"
                accessibilityLabel="Forward 10 seconds"
              >
                <RotateCw color={colors.text} size={28} />
              </TouchableOpacity>
            </View>

            <View style={styles.feedbackSection}>
              <FeedbackButtons feedback={episode.feedback} onFeedback={handleFeedback} />
            </View>
          </View>

          <View key="transcript" style={styles.page}>
            <View style={styles.transcriptFeedbackRow}>
              <FeedbackButtons feedback={episode.feedback} onFeedback={handleFeedback} />
            </View>
            <ScrollView
              style={styles.transcriptScroll}
              contentContainerStyle={{ padding: 20 }}
            >
              <Text style={styles.transcriptText}>
                {episode.transcript?.trim() ? episode.transcript : 'No transcript is available for this episode.'}
              </Text>
            </ScrollView>
          </View>
        </PagerView>
      </View>
    </ScreenGradientBackground>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    centerState: { alignItems: 'center', gap: 14, paddingHorizontal: 24 },
    stateTitle: { color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'center' },
    stateText: { color: colors.textMuted, fontSize: 14, textAlign: 'center' },
    retryButton: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingHorizontal: 24,
      paddingVertical: 12,
      minHeight: 48,
      justifyContent: 'center',
      marginTop: 6,
    },
    retryText: { color: colors.onPrimary, fontSize: 15, fontWeight: '700' },
    backButton: {
      width: 44,
      height: 44,
      alignItems: 'flex-start',
      justifyContent: 'center',
      alignSelf: 'flex-start',
    },
    tabButton: { minHeight: 44, justifyContent: 'center' },
    skipButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    topBar: {
      paddingHorizontal: 16,
      marginBottom: 6,
      height: 44,
      justifyContent: 'center',
    },
    tabRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 30,
      marginBottom: 10,
    },
    tabLabel: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '800',
      paddingBottom: 8,
    },
    tabLabelActive: {
      color: colors.text,
      borderBottomWidth: 2,
      borderBottomColor: colors.bottom,
    },
    pager: {
      flex: 1,
    },
    page: {
      flex: 1,
      alignItems: 'center',
      paddingTop: 0,
    },
    artworkPlaceholder: {
      width: 220,
      height: 220,
      borderRadius: 16,
      backgroundColor: colors.surface,
      marginBottom: 24,
    },
    title: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '700',
      marginBottom: 4,
      textAlign: 'center',
      paddingHorizontal: 24,
    },
    meta: {
      color: colors.textMuted,
      fontSize: 14,
      marginBottom: 30,
    },
    progressSection: {
      width: '100%',
      marginBottom: 20,
    },
    timeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginHorizontal: 20,
      marginTop: 6,
    },
    timeText: {
      color: colors.textMuted,
      fontSize: 12,
    },
    controlsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 30,
    },
    playButton: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    feedbackSection: {
      marginTop: 24,
      alignItems: 'center',
    },
    transcriptFeedbackRow: {
      paddingHorizontal: 10,
      paddingTop: 6,
      alignItems: 'flex-end',
      width: '100%',
    },
    transcriptScroll: {
      flex: 1,
      width: '100%',
    },
    transcriptText: {
      color: colors.text,
      fontSize: 15,
      lineHeight: 24,
    },
  });