import axios from 'axios';
import * as cheerio from 'cheerio';

const INSTAGRAM_ERROR =
  'Instagram post could not be read (private post, login wall, or Instagram blocked the server). Try a public post link, or use an RSS/blog link instead.';

// Instagram blocks normal scraping (login wall + JS-only content), but link-
// preview crawlers (facebookexternalhit — the UA WhatsApp/Facebook use) get
// the full caption in og:title/og:description on the normal post page.
const fetchInstagramPost = async (url, shortcode) => {
  try {
    const response = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent':
          'facebookexternalhit/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    const $ = cheerio.load(response.data);
    const ogTitle = $('meta[property="og:title"]').attr('content') || '';
    const ogDescription = $('meta[property="og:description"]').attr('content') || '';

    // JSON-LD (articleBody/caption) agar embed page mein ho to sabse saaf text wahi hai
    let jsonLdText = '';
    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const parsed = JSON.parse($(el).text());
        const item = Array.isArray(parsed) ? parsed[0] : parsed;
        jsonLdText = item?.caption || item?.articleBody || item?.description || jsonLdText;
      } catch {}
    });

    // og:description format: '6,378 likes, 93 comments - natgeo on Dec 19, 2026: "caption..."'
    // (usually longer than og:title's caption, so prefer it)
    const descCaption = ogDescription.match(/:\s*"([\s\S]*?)"?\s*$/)?.[1]?.trim();
    // og:title format: 'username on Instagram: "caption..."'
    const quoted = ogTitle.match(/on Instagram:\s*"([\s\S]*?)"?\s*$/);
    const username =
      ogDescription.match(/comments?\s*-\s*(\S+)\s+on\s/)?.[1]?.trim() ||
      ogTitle.match(/^(.+?)\s+on Instagram/)?.[1]?.trim();
    const caption =
      jsonLdText || descCaption || quoted?.[1]?.trim() || ogDescription.replace(/\s+/g, ' ').trim();
    const content = caption.replace(/\s+/g, ' ').trim();

    if (!content || content.length < 20 || /^login/i.test(content)) {
      return { success: false, error: INSTAGRAM_ERROR };
    }

    return {
      success: true,
      article: {
        title: username ? `Instagram post by @${username}` : 'Instagram post',
        url,
        snippet: content.slice(0, 300),
        content: content.slice(0, 3000),
        publishedAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    console.error(`Failed to fetch Instagram post ${shortcode}:`, error.message);
    return { success: false, error: INSTAGRAM_ERROR };
  }
};

export const fetchArticleFromUrl = async (url) => {
  // Instagram (post/reel) ko generic scraper se alag handle karo
  const igMatch = typeof url === 'string' && url.match(/instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/i);
  if (igMatch) {
    return fetchInstagramPost(url, igMatch[1]);
  }

  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });

    const $ = cheerio.load(response.data);

    // Open Graph tags — jyada websites (news, blogs, social previews) inhe set karti hain
    const ogTitle = $('meta[property="og:title"]').attr('content');
    const ogDescription = $('meta[property="og:description"]').attr('content');

    // Fallback: normal HTML tags
    const htmlTitle = $('title').text();
    const metaDescription = $('meta[name="description"]').attr('content');

    const title = ogTitle || htmlTitle || 'Untitled';
    const description = ogDescription || metaDescription || '';

    // Main body text nikalne ki koshish — common content containers try karo
    let bodyText = '';
    const contentSelectors = ['article', 'main', '[role="main"]', '.post-content', '.article-content', '.entry-content'];

    for (const selector of contentSelectors) {
      const el = $(selector).first();
      if (el.length && el.text().trim().length > 200) {
        bodyText = el.text().trim();
        break;
      }
    }

    // Agar kuch nahi mila, saare <p> tags combine karo
    if (!bodyText) {
      bodyText = $('p')
        .map((i, el) => $(el).text())
        .get()
        .join(' ')
        .trim();
    }

    // Clean up: extra whitespace hatao
    bodyText = bodyText.replace(/\s+/g, ' ').trim();

    if (!title && !description && !bodyText) {
      return { success: false, error: 'Could not extract any content from this URL' };
    }

    return {
      success: true,
      article: {
        title,
        url,
        snippet: description || bodyText.slice(0, 300),
        content: bodyText.slice(0, 3000), // limit rakhte hain taaki LLM prompt zyada bada na ho
        publishedAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    console.error(`Failed to fetch content from ${url}:`, error.message);
    return { success: false, error: error.message };
  }
};