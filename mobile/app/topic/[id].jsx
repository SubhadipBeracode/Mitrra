import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Plus, Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme';
import { useTopicStore } from '../../store/useTopicStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import { useEpisodeStore } from '../../store/useEpisodeStore';
import TopicItemRow from '../../components/TopicItemRow';
import AddTopicItemSheet from '../../components/AddTopicItemSheet';
import EmptyState from '../../components/EmptyState';
import CustomAlert from '../../components/CustomAlert';
import ScreenGradientBackground from '../../components/ScreenGradientBackground';

export default function TopicDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const sheetRef = useRef(null);

  const topics = useTopicStore((s) => s.topics);
  const topicItems = useTopicStore((s) => s.topicItems);
  const itemsLoading = useTopicStore((s) => s.itemsLoading);
  const fetchTopicItems = useTopicStore((s) => s.fetchTopicItems);
  const addItemToTopic = useTopicStore((s) => s.addItemToTopic);
  const removeItemFromTopic = useTopicStore((s) => s.removeItemFromTopic);

  const generateFromTopic = useEpisodeStore((s) => s.generateFromTopic);
  const generateFromItem = useEpisodeStore((s) => s.generateFromItem);

  const [generatingAll, setGeneratingAll] = useState(false);
  const [generatingItemId, setGeneratingItemId] = useState(null);
  const [resultAlert, setResultAlert] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const topic = topics.find((t) => t._id === id);
  const items = topicItems[id] || [];
  const isGeneratingAny = generatingAll || generatingItemId !== null;

  const loadItems = useCallback(async () => {
    const ok = await fetchTopicItems(id);
    setLoadFailed(ok === false);
    return ok;
  }, [fetchTopicItems, id]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadItems();
    setRefreshing(false);
  }, [loadItems]);

  const goBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/sources');
  }, [router]);

  // Returns the result so AddTopicItemSheet only closes on success (and keeps the typed URL on failure).
  const handleAddItem = async (item) => {
    const result = await addItemToTopic(id, item);
    return result;
  };

  const handleGenerateAll = async () => {
    if (isGeneratingAny) return;
    if (items.length === 0) {
      setResultAlert({ title: 'No Sources', message: 'Add at least one RSS feed or link before generating.' });
      return;
    }

    setGeneratingAll(true);
    // Register the push token first (awaited) so the server can alert the user
    // the moment the episode is ready — even if they leave the app meanwhile.
    await useNotificationStore.getState().initializePush();
    const result = await generateFromTopic(id);
    setGeneratingAll(false);

    if (result.success) {
      setResultAlert({
        title: 'Episode Ready!',
        message: `Your ${topic?.name} briefing is ready to play.`,
        confirmText: 'Listen now',
        episodeId: result.episode?._id,
      });
    } else {
      setResultAlert({ title: 'Generation Failed', message: result.error || 'Something went wrong. Please try again.' });
    }
  };

  const handleGenerateItem = async (item) => {
    if (isGeneratingAny) return;
    setGeneratingItemId(item._id);
    await useNotificationStore.getState().initializePush();
    const result = await generateFromItem(id, item._id);
    setGeneratingItemId(null);

    if (result.success) {
      setResultAlert({
        title: 'Episode Ready!',
        message: 'Your episode from this source is ready to play.',
        confirmText: 'Listen now',
        episodeId: result.episode?._id,
      });
    } else {
      setResultAlert({ title: 'Generation Failed', message: result.error || 'Something went wrong. Please try again.' });
    }
  };

  const handleResultConfirm = () => {
    const episodeId = resultAlert?.episodeId;
    setResultAlert(null);
    // Jump straight to the new episode instead of making the user hunt for it on Home.
    if (episodeId) router.push(`/episode/${episodeId}`);
  };

  const handleConfirmDeleteItem = async () => {
    if (itemToDelete) {
      await removeItemFromTopic(id, itemToDelete._id);
      setItemToDelete(null);
    }
  };

  return (
    <ScreenGradientBackground>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.topBarButton}
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>

          <Text style={styles.topBarTitle} numberOfLines={1}>{topic?.name || 'Topic'}</Text>

          <TouchableOpacity
            style={styles.topBarButton}
            onPress={() => sheetRef.current?.expand()}
            accessibilityRole="button"
            accessibilityLabel="Add source to this topic"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Plus color={colors.primary} size={24} />
          </TouchableOpacity>
        </View>

        {itemsLoading && items.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading sources…</Text>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
              <TopicItemRow
                item={item}
                onDelete={() => setItemToDelete(item)}
                onGenerate={() => handleGenerateItem(item)}
                isGenerating={generatingItemId === item._id}
                disableGenerate={isGeneratingAny}
              />
            )}
            contentContainerStyle={items.length === 0 ? { flex: 1 } : { paddingBottom: 20, paddingTop: 10 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            ListEmptyComponent={
              loadFailed ? (
                <EmptyState
                  imageSource={require('../../assets/image/rss.png')}
                  title="Couldn't load sources"
                  subtitle="Check your connection and try again."
                  buttonText="Try again"
                  onButtonPress={loadItems}
                />
              ) : (
                <EmptyState
                  imageSource={require('../../assets/image/rss.png')}
                  title="No sources in this topic"
                  subtitle="Tap + to add an RSS feed or a link from Instagram, YouTube, LinkedIn, and more"
                  buttonText="Add a source"
                  onButtonPress={() => sheetRef.current?.expand()}
                />
              )
            }
          />
        )}

        {items.length > 0 ? (
          <TouchableOpacity
            style={[styles.generateAllButton, isGeneratingAny && styles.generateAllButtonDisabled]}
            onPress={handleGenerateAll}
            disabled={isGeneratingAny}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Generate episode from all sources in this topic"
            accessibilityHint="Combines every source here into one episode. This can take a little while."
            accessibilityState={{ disabled: isGeneratingAny, busy: generatingAll }}
          >
            {generatingAll ? (
              <>
                <ActivityIndicator color={colors.onPrimary} />
                <Text style={styles.generateAllText}>Generating…</Text>
              </>
            ) : (
              <>
                <Sparkles color={colors.onPrimary} size={15} />
                <Text style={styles.generateAllText}>Generate from all sources</Text>
              </>
            )}
          </TouchableOpacity>
        ) : null}

        <AddTopicItemSheet ref={sheetRef} onSubmit={handleAddItem} />

        <CustomAlert
          visible={!!itemToDelete}
          title="Remove Source?"
          message="Are you sure you want to remove this source from the topic?"
          confirmText="Remove"
          destructive
          onConfirm={handleConfirmDeleteItem}
          onCancel={() => setItemToDelete(null)}
        />

        <CustomAlert
          visible={!!resultAlert}
          title={resultAlert?.title}
          message={resultAlert?.message}
          confirmText={resultAlert?.confirmText || 'OK'}
          cancelText=""
          onConfirm={handleResultConfirm}
          onCancel={() => setResultAlert(null)}
        />
      </View>
    </ScreenGradientBackground>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: 50,
      paddingHorizontal: 16,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    topBarTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
      flex: 1,
      textAlign: 'center',
      marginHorizontal: 10,
    },
    topBarButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    center: { alignItems: 'center', marginTop: 48, gap: 12 },
    loadingText: { color: colors.textMuted, fontSize: 14 },
    generateAllButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 14,
      marginBottom: 14,
      minHeight: 42,
    },
    generateAllButtonDisabled: { opacity: 0.55 },
    generateAllText: {
      color: colors.onPrimary,
      fontSize: 13,
      fontWeight: '700',
    },
  });