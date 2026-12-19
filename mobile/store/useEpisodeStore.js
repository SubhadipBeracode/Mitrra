import { create } from 'zustand';
import { getEpisodes, updateEpisodeFeedback, deleteEpisode } from '../api/episodes';
import { generateEpisodeFromTopic, generateEpisodeFromItem, generateEpisodeFromUrl } from '../api/topics';
import { setGenerationInForeground } from '../utils/registerForPushNotifications';

export const useEpisodeStore = create((set) => ({
  episodes: [],
  loading: false,
  generating: false,

  fetchEpisodes: async () => {
    set({ loading: true });
    try {
      const data = await getEpisodes();
      set({ episodes: data, loading: false });
    } catch (error) {
      console.error('Failed to fetch episodes:', error.message);
      set({ loading: false });
      // Rethrow so callers (Home) can show their error/retry state instead of a silent empty list.
      throw error;
    }
  },

  setFeedback: async (episodeId, feedback) => {
    set((state) => ({
      episodes: state.episodes.map((ep) =>
        ep._id === episodeId ? { ...ep, feedback } : ep
      ),
    }));
    try {
      await updateEpisodeFeedback(episodeId, feedback);
    } catch (error) {
      console.error('Failed to update feedback:', error.message);
    }
  },

  generateFromTopic: async (topicId) => {
    set({ generating: true });
    // Suppress the duplicate push banner while the user watches in-app;
    // background/closed-app delivery is unaffected.
    setGenerationInForeground(true);
    try {
      const newEpisode = await generateEpisodeFromTopic(topicId);
      set((state) => ({
        episodes: [newEpisode, ...state.episodes],
        generating: false,
      }));
      return { success: true, episode: newEpisode };
    } catch (error) {
      set({ generating: false });
      return { success: false, error: error.message };
    } finally {
      setGenerationInForeground(false);
    }
  },

  generateFromItem: async (topicId, itemId) => {
    setGenerationInForeground(true);
    try {
      const newEpisode = await generateEpisodeFromItem(topicId, itemId);
      set((state) => ({
        episodes: [newEpisode, ...state.episodes],
      }));
      return { success: true, episode: newEpisode };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setGenerationInForeground(false);
    }
  },

  // One-off episode from a pasted link (used by the "From link" tab in Add source).
  generateFromUrl: async (url) => {
    setGenerationInForeground(true);
    try {
      const newEpisode = await generateEpisodeFromUrl(url);
      set((state) => ({
        episodes: [newEpisode, ...state.episodes],
      }));
      return { success: true, episode: newEpisode };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setGenerationInForeground(false);
    }
  },

  removeEpisode: async (id) => {
    try {
      await deleteEpisode(id);
      set((state) => ({ episodes: state.episodes.filter((ep) => ep._id !== id) }));
      return { success: true };
    } catch (error) {
      // Rethrow so Home's undo flow can restore the row and tell the user it failed.
      throw error;
    }
  },
}));