import {
  generateEpisodeForTopic,
  generateEpisodeForSingleItem,
  generateEpisodeForUrl,
} from '../generation/generateEpisodeForTopic.js';
import User from '../models/user.js';
import { sendPushNotification } from '../notifications/sendPushNotification.js';

// Tell the user (on their phone) as soon as their episode is ready, so they can
// listen right away from the notification — or hours later from the tray.
// Fire-and-forget: never blocks or fails the generation response.
const notifyEpisodeReady = (userId, episode) => {
  User.findById(userId)
    .select('pushToken')
    .then((user) => {
      if (!user?.pushToken) return;
      sendPushNotification(
        user.pushToken,
        'Your episode is ready 🎧',
        `“${episode.title}” is ready to listen.`,
        { url: `/episode/${episode._id}` }
      ).catch(() => {});
    })
    .catch(() => {});
};

export const generateEpisodeFromTopic = async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const result = await generateEpisodeForTopic(req.params.topicId, req.user._id, baseUrl);

    if (!result.success) {
      return res.status(result.status || 500).json({ message: result.error });
    }

    notifyEpisodeReady(req.user._id, result.episode);
    res.status(201).json(result.episode);
  } catch (error) {
    res.status(500).json({ message: 'Episode generation failed', error: error.message });
  }
};

export const generateEpisodeFromItem = async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const result = await generateEpisodeForSingleItem(
      req.params.topicId,
      req.params.itemId,
      req.user._id,
      baseUrl
    );

    if (!result.success) {
      return res.status(result.status || 500).json({ message: result.error });
    }

    notifyEpisodeReady(req.user._id, result.episode);
    res.status(201).json(result.episode);
  } catch (error) {
    res.status(500).json({ message: 'Episode generation failed', error: error.message });
  }
};

export const generateEpisodeFromUrl = async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const result = await generateEpisodeForUrl(req.body?.url, req.user._id, baseUrl);

    if (!result.success) {
      return res.status(result.status || 500).json({ message: result.error });
    }

    notifyEpisodeReady(req.user._id, result.episode);
    res.status(201).json(result.episode);
  } catch (error) {
    res.status(500).json({ message: 'Episode generation failed', error: error.message });
  }
};