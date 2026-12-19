import Topic from '../models/Topic.js';
import TopicItem from '../models/TopicItem.js';
import Episode from '../models/Episode.js';
import { fetchArticlesFromRSS } from '../ingestion/fetchSource.js';
import { fetchArticleFromUrl } from '../ingestion/fetchFromUrl.js';
import { rankArticles } from '../ranking/rankArticles.js';
import { generatePodcastScript } from '../generation/generateScript.js';
import { generateAudioFromScript } from '../tts/generateAudio.js';
import { generateEpisodeImage } from './generateImage.js';

const buildEpisodeFromArticles = async (articles, userId, topicId, topicName, rankingLabel, baseUrl) => {
  if (articles.length === 0) {
    return { success: false, error: 'Could not fetch any content from this source', status: 502 };
  }

  const rankedArticles = rankArticles(articles, rankingLabel);
  const topArticles = rankedArticles.slice(0, 6);

  const scriptResult = await generatePodcastScript(topArticles);
  if (!scriptResult.success) {
    return { success: false, error: scriptResult.error, status: 502 };
  }

  const fileName = `episode_${userId}_${Date.now()}.mp3`;
  const imageFileName = `image_${userId}_${Date.now()}.png`;

  // Voice first — episode is usable the moment audio is ready.
  // Cover art (slowest step, 10-40s) runs in the BACKGROUND after the
  // episode is created and saves itself onto the document when done.
  // Image is optional: fail ho jaye to episode bina cover ke rahega.
  const audioResult = await generateAudioFromScript(scriptResult.script, fileName).catch(
    (error) => ({ success: false, error: error.message })
  );

  if (!audioResult?.success) {
    return {
      success: false,
      error: audioResult?.error || 'Audio generation failed',
      status: 502,
    };
  }

  // Prefer the host actually serving this request (always reachable);
  // env SERVER_BASE_URL is only a fallback (it may hold a stale LAN IP).
  const serverBase = (baseUrl || process.env.SERVER_BASE_URL || '').replace(/\/$/, '');
  const audioUrl = `${serverBase}/uploads/${fileName}`;

  const episode = await Episode.create({
    user: userId,
    topic: topicId,
    topicName,
    title: `Your ${rankingLabel} Briefing`,
    audioUrl,
    imageUrl: null,
    transcript: scriptResult.script,
    duration: audioResult.duration || 0,
    feedback: null,
    sourceArticles: topArticles.map((a) => ({ title: a.title, url: a.url })),
  });

  // Background cover art — does not block the response (or the ready-push).
  generateEpisodeImage(scriptResult.script, imageFileName)
    .then(async (imageResult) => {
      if (!imageResult?.success) return;
      const imageUrl = `${serverBase}/uploads/images/${imageFileName}`;
      await Episode.findByIdAndUpdate(episode._id, { imageUrl });
    })
    .catch((error) => console.error('Background cover art failed:', error.message));

  return { success: true, episode };
};

export const generateEpisodeForTopic = async (topicId, userId, baseUrl) => {
  const topic = await Topic.findOne({ _id: topicId, user: userId });
  if (!topic) {
    return { success: false, error: 'Topic not found', status: 404 };
  }

  const items = await TopicItem.find({ topic: topicId, user: userId });
  if (items.length === 0) {
    return { success: false, error: 'This topic has no sources yet. Add an RSS feed or link first.', status: 422 };
  }

  // Fetch all sources in PARALLEL (was sequential: one slow/dead feed
  // used to block every other source, up to ~8-10s each).
  const fetched = await Promise.all(
    items.map(async (item) => {
      try {
        if (item.type === 'RSS') {
          const result = await fetchArticlesFromRSS(item.url);
          return result.success ? result.articles : [];
        }
        if (item.type === 'Link') {
          const result = await fetchArticleFromUrl(item.url);
          return result.success ? [result.article] : [];
        }
      } catch {
        return [];
      }
      return [];
    })
  );
  const allArticles = fetched.flat();

  return buildEpisodeFromArticles(allArticles, userId, topic._id, topic.name, topic.name, baseUrl);
};

export const generateEpisodeForSingleItem = async (topicId, itemId, userId, baseUrl) => {
  const topic = await Topic.findOne({ _id: topicId, user: userId });
  if (!topic) {
    return { success: false, error: 'Topic not found', status: 404 };
  }

  const item = await TopicItem.findOne({ _id: itemId, topic: topicId, user: userId });
  if (!item) {
    return { success: false, error: 'Source not found', status: 404 };
  }

  let articles = [];

  if (item.type === 'RSS') {
    const result = await fetchArticlesFromRSS(item.url);
    if (result.success) articles = result.articles;
  } else if (item.type === 'Link') {
    const result = await fetchArticleFromUrl(item.url);
    if (result.success) articles = [result.article];
  }

  const label = item.name || item.platform || topic.name;

  return buildEpisodeFromArticles(articles, userId, topic._id, topic.name, label, baseUrl);
};

// One-off episode from a single pasted link (no topic/source needed).
// Used by the "generate from link" flow in the app.
export const generateEpisodeForUrl = async (url, userId, baseUrl) => {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return { success: false, error: 'Please provide a link to generate from', status: 400 };
  }

  const result = await fetchArticleFromUrl(url.trim());
  if (!result.success) {
    return { success: false, error: result.error || 'Could not read that link', status: 502 };
  }

  const label = (result.article.title || 'Link').slice(0, 60);
  return buildEpisodeFromArticles([result.article], userId, null, null, label, baseUrl);
};