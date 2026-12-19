// import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
// import { Play, Trash2, Download, Check } from 'lucide-react-native';
// import { useAppTheme } from '../theme/useAppTheme';
// import { useDownloadStore } from '../store/useDownloadStore';

// export default function EpisodeCard({ episode, onPress, onPlayPress, onDeletePress }) {
//   const { colors } = useAppTheme();
//   const styles = createStyles(colors);

//   const downloadInfo = useDownloadStore((s) => s.downloads[episode._id]);
//   const downloadEpisode = useDownloadStore((s) => s.downloadEpisode);

//   const isDownloading = downloadInfo?.status === 'downloading';
//   const isDownloaded = downloadInfo?.status === 'downloaded';

//   const handleDownloadPress = (e) => {
//     e.stopPropagation?.();
//     if (!isDownloaded && !isDownloading) {
//       downloadEpisode(episode);
//     }
//   };
//   const formatDuration = (seconds) => {
//     if (!seconds) return '0:00';
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     return `${mins}:${String(secs).padStart(2, '0')}`;
//   };

//   return (
//     <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
//       <View style={styles.info}>
//         <Text style={styles.title} numberOfLines={1}>{episode.title}</Text>
//         <Text style={styles.meta}>
//           {episode.date || new Date(episode.createdAt).toLocaleDateString()} · {formatDuration(episode.duration)}
//         </Text>
//       </View>

//       <View style={styles.actions}>
//         <TouchableOpacity
//           style={styles.downloadButton}
//           onPress={handleDownloadPress}
//           hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
//         >
//           {isDownloading ? (
//             <ActivityIndicator size="small" color={colors.primary} />
//           ) : isDownloaded ? (
//             <Check color={colors.secondary} size={18} />
//           ) : (
//             <Download color={colors.textMuted} size={18} />
//           )}
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={styles.deleteButton}
//           onPress={onDeletePress}
//           hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
//         >
//           <Trash2 color={colors.danger} size={18} />
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={styles.playButton}
//           onPress={onPlayPress}
//           hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
//         >
//           <Play color={colors.background} size={20} fill={colors.background} />
//         </TouchableOpacity>
//       </View>
//     </TouchableOpacity>
//   );
// }

// const createStyles = (colors) =>
//   StyleSheet.create({
//     card: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       justifyContent: 'space-between',
//       backgroundColor: colors.surface,
//       borderRadius: 12,
//       padding: 16,
//       marginHorizontal: 16,
//       marginVertical: 6,
//     },
//     info: {
//       flex: 1,
//       marginRight: 8,
//     },
//     title: {
//       color: colors.text,
//       fontSize: 16,
//       fontWeight: '600',
//       marginBottom: 4,
//     },
//     meta: {
//       color: colors.textMuted,
//       fontSize: 13,
//     },
//     actions: {
//       flexDirection: 'row',
//       alignItems: 'center',
//       gap: 12,
//     },
//     downloadButton: {
//       width: 32,
//       height: 32,
//       justifyContent: 'center',
//       alignItems: 'center',
//     },
//     deleteButton: {
//       width: 32,
//       height: 32,
//       justifyContent: 'center',
//       alignItems: 'center',
//     },
//     playButton: {
//       width: 40,
//       height: 40,
//       borderRadius: 20,
//       backgroundColor: colors.primary,
//       justifyContent: 'center',
//       alignItems: 'center',
//     },
//   });

import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { Play, Trash2, Download, CheckCircle2, Clock, Calendar } from 'lucide-react-native';
import { useAppTheme } from '../theme/useAppTheme';
import { useDownloadStore } from '../store/useDownloadStore';

export default function EpisodeCard({ episode, onPress, onPlayPress, onDeletePress }) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const downloadInfo = useDownloadStore((s) => s.downloads[episode._id]);
  const downloadEpisode = useDownloadStore((s) => s.downloadEpisode);

  const isDownloading = downloadInfo?.status === 'downloading';
  const isDownloaded = downloadInfo?.status === 'downloaded';

  const handleDownloadPress = (e) => {
    e.stopPropagation?.();
    if (!isDownloaded && !isDownloading) {
      downloadEpisode(episode);
    }
  };

  const handleDeletePress = (e) => {
    e.stopPropagation?.();
    onDeletePress?.(e);
  };

  const handlePlayPress = (e) => {
    e.stopPropagation?.();
    onPlayPress?.(e);
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const formattedDate =
    episode.date ||
    new Date(episode.createdAt).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      {/* Main Content */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {episode.title}
        </Text>

        {/* Pill Metadata Row */}
        <View style={styles.metaRow}>
          <View style={styles.metaBadge}>
            <Calendar size={11} color={colors.textMuted} />
            <Text style={styles.metaText}>{formattedDate}</Text>
          </View>

          <View style={styles.metaBadge}>
            <Clock size={11} color={colors.textMuted} />
            <Text style={styles.metaText}>{formatDuration(episode.duration)}</Text>
          </View>

          {isDownloaded && (
            <View style={[styles.metaBadge, styles.offlineBadge]}>
              <Text style={styles.offlineText}>Offline</Text>
            </View>
          )}
        </View>
      </View>

      {/* Action Cluster */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.iconButton,
            isDownloaded && styles.downloadedButton,
          ]}
          onPress={handleDownloadPress}
          disabled={isDownloading}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          activeOpacity={0.6}
        >
          {isDownloading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : isDownloaded ? (
            <CheckCircle2 color={colors.secondary} size={18} strokeWidth={2.2} />
          ) : (
            <Download color={colors.textMuted} size={17} strokeWidth={2} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.iconButton, styles.deleteButton]}
          onPress={handleDeletePress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          activeOpacity={0.6}
        >
          <Trash2 color={colors.danger} size={16} strokeWidth={2} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.playButton}
          onPress={handlePlayPress}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          activeOpacity={0.8}
        >
          <Play
            color={colors.background}
            size={18}
            fill={colors.background}
            style={{ marginLeft: 2 }} // Visually centers the triangle
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: 14,
      paddingRight: 14,
      paddingLeft: 14,
      marginHorizontal: 16,
      marginVertical: 7,
      overflow: 'hidden',
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 10,
        },
        android: {
          elevation: 3,
        },
      }),
    },
    content: {
      flex: 1,
      marginRight: 10,
      justifyContent: 'center',
    },
    title: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '700',
      letterSpacing: -0.2,
      lineHeight: 20,
      marginBottom: 8,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 6,
    },
    metaBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.background,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 99,
    },
    metaText: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '500',
    },
    offlineBadge: {
      backgroundColor: `${colors.secondary}20`,
    },
    offlineText: {
      color: colors.secondary,
      fontSize: 11,
      fontWeight: '700',
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    iconButton: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.background,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    downloadedButton: {
      backgroundColor: `${colors.secondary}18`,
      borderColor: `${colors.secondary}40`,
    },
    deleteButton: {
      backgroundColor: `${colors.danger}12`,
      borderColor: `${colors.danger}28`,
    },
    playButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 2,
      ...Platform.select({
        ios: {
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.35,
          shadowRadius: 8,
        },
        android: {
          elevation: 5,
        },
      }),
    },
  });