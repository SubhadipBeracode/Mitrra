import { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Trash2, Play, Download } from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme'
import { useDownloadStore } from '../../store/useDownloadStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import ScreenGradientBackground from '../../components/ScreenGradientBackground';
import EmptyState from '../../components/EmptyState';
import CustomAlert from '../../components/CustomAlert';

export default function Downloads() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const downloads = useDownloadStore((s) => s.downloads);
  const removeDownload = useDownloadStore((s) => s.removeDownload);
  const playEpisode = usePlayerStore((s) => s.playEpisode);

  const [itemToDelete, setItemToDelete] = useState(null);

  const downloadsList = Object.values(downloads).filter((d) => d.status === 'downloaded');

  const handlePlayDirectly = (download) => {
    playEpisode({
      _id: download.episodeId,
      title: download.title,
      date: download.date,
      audioUrl: download.localUri,
      transcript: download.transcript,
    });
  };

  const handleOpenPlayer = (download) => {
    router.push(`/episode/${download.episodeId}`);
  };

  const handleConfirmDelete = async () => {
    if (itemToDelete) {
      await removeDownload(itemToDelete.episodeId);
      setItemToDelete(null);
    }
  };

  return (
    <ScreenGradientBackground>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Text accessibilityRole="header" style={styles.topBarTitle}>Downloads</Text>
          <View style={{ width: 28 }} />
        </View>
        {downloadsList.length > 0 ? (
          <Text style={styles.countText}>
            {downloadsList.length} {downloadsList.length === 1 ? 'episode' : 'episodes'} saved · available offline
          </Text>
        ) : null}

        <FlatList
          data={downloadsList}
          keyExtractor={(item) => item.episodeId}
          contentContainerStyle={downloadsList.length === 0 ? { flex: 1 } : { paddingBottom: 20 }}
          renderItem={({ item }) => (
            // Card, Play and Delete are siblings, not nested touchables, so taps
            // land on the button pressed instead of opening the player by accident.
            <View style={styles.item}>
              <TouchableOpacity
                style={styles.itemInfo}
                onPress={() => handleOpenPlayer(item)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.title}`}
              >
                <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.itemMeta}>Downloaded · Available offline</Text>
              </TouchableOpacity>

              <View style={styles.itemActions}>
                <TouchableOpacity
                  style={styles.playButton}
                  onPress={() => handlePlayDirectly(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Play ${item.title}`}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Play color={colors.onPrimary} size={18} fill={colors.onPrimary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => setItemToDelete(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove download ${item.title}`}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Trash2 color={colors.dangerText} size={20} />
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              imageSource={require('../../assets/image/download.png')}
              title="No downloads yet"
              subtitle="Download episodes from Home to listen offline"
              buttonText="Go to Home"
              onButtonPress={() => router.navigate('/(tabs)')}
            />
          }
        />

        <CustomAlert
          visible={!!itemToDelete}
          title="Remove Download?"
          message={`Are you sure you want to remove "${itemToDelete?.title}" from your downloads?`}
          confirmText="Remove"
          destructive
          onConfirm={handleConfirmDelete}
          onCancel={() => setItemToDelete(null)}
        />
      </View>
    </ScreenGradientBackground>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: 40,
      paddingHorizontal: 16,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20,
    },
    topBarTitle: {
      color: colors.text,
      fontSize: 24,
      fontWeight: '800',
      textAlign: 'center',
    },
    countText: {
      color: colors.textMuted,
      fontSize: 13,
      marginBottom: 12,
    },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingVertical: 8,
      paddingLeft: 16,
      paddingRight: 8,
      marginVertical: 6,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      minHeight: 68,
    },
    iconButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    itemInfo: {
      flex: 1,
      marginRight: 12,
    },
    itemTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '600',
      marginBottom: 4,
    },
    itemMeta: {
      color: colors.textMuted,
      fontSize: 12,
    },
    itemActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    playButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });