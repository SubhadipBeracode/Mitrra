import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 8000, // 8 second timeout, taaki dead feed poore request ko atka na de
});

// 15-minute in-memory cache: generating twice from the same feeds
// shouldn't re-download every RSS feed each time.
const CACHE_TTL_MS = 15 * 60 * 1000;
const feedCache = new Map();

export const fetchArticlesFromRSS = async (feedUrl) => {
  const cached = feedCache.get(feedUrl);
  if (cached && cached.expiresAt > Date.now()) {
    return { success: true, articles: cached.articles };
  }

  try {
    const feed = await parser.parseURL(feedUrl);

    const articles = feed.items.slice(0, 10).map((item) => ({
      title: item.title || 'Untitled',
      url: item.link || '',
      publishedAt: item.pubDate || item.isoDate || null,
      snippet: item.contentSnippet || item.summary || '',
    }));

    feedCache.set(feedUrl, { articles, expiresAt: Date.now() + CACHE_TTL_MS });
    return { success: true, articles };
  } catch (error) {
    console.error(`Failed to fetch RSS from ${feedUrl}:`, error.message);
    return { success: false, articles: [], error: error.message };
  }
};