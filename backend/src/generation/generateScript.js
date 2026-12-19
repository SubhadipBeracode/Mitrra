import axios from 'axios';

const buildPrompt = (articles) => {
  const articlesText = articles
    .map((a, i) => `${i + 1}. ${a.title}\n${a.snippet}`)
    .join('\n\n');

  return `Write a 220-260 word daily news podcast script based on the articles below. Never exceed 260 words.

Write for text-to-speech and make it sound like a real human casually talking to one listener, not a news anchor or AI.

Keep the tone warm, relaxed, friendly, and conversational. Use natural sentence variety, contractions, short sentences, and occasional commas to create realistic pauses and rhythm. Use natural transitions such as "Well," "Now," "Meanwhile," or "And" when they fit.

Write for spoken delivery: avoid awkward punctuation, excessive dashes, parentheses, symbols, abbreviations, or overly formal wording. Write names, numbers, and technical terms clearly for TTS pronunciation.

Structure:
Start with one brief warm greeting.
Cover EVERY article in 2-3 concise sentences, explaining the important point naturally. Use smooth transitions between stories.
Finish with one very short friendly sign-off.

Do not use markdown, headings, bullets, stage directions, [pause] tags, or SSML. Do not mention AI or these instructions.

Output ONLY the spoken script.

Articles:
${articlesText}
`;
};

// Primary: DeepSeek (OpenAI-compatible REST). Key: platform.deepseek.com ->
// API Keys. Very cheap per episode (~fractions of a cent). Model overridable
// via DEEPSEEK_MODEL (default deepseek-chat — fast; deepseek-reasoner is slower).
const generateWithDeepSeek = async (prompt) => {
  const response = await axios.post(
    'https://api.deepseek.com/chat/completions',
    {
      model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 700,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 60000,
    }
  );
  return response.data?.choices?.[0]?.message?.content?.trim();
};

// Last resort, NO key needed: Pollinations anonymous text API.
// Anonymous tier = 1 reply per ~45s per IP; on 402 we wait as instructed and retry.
const generateWithPollinations = async (prompt) => {
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await axios.post(
      'https://text.pollinations.ai/',
      {
        model: 'openai-fast',
        messages: [{ role: 'user', content: prompt }],
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 90000,
        validateStatus: () => true,
      }
    );

    const status = response.status;
    const text = typeof response.data === 'string' ? response.data : JSON.stringify(response.data || '');

    if (status >= 200 && status < 300 && text.trim()) {
      return text.trim();
    }

    if (status === 402) {
      const waitSeconds = Number(text.match(/wait (\d+) seconds/i)?.[1] || 45);
      console.error(`Pollinations rate-limited, waiting ${waitSeconds}s and retrying...`);
      await new Promise((resolve) => setTimeout(resolve, waitSeconds * 1000 + 2000));
      continue;
    }

    throw new Error(`Pollinations ${status}: ${text.slice(0, 200)}`);
  }
  throw new Error('Pollinations rate limit: too many requests, try again in a minute');
};

export const generatePodcastScript = async (articles) => {
  if (!articles || articles.length === 0) {
    return { success: false, error: 'No articles provided' };
  }

  const prompt = buildPrompt(articles);
  let lastError = null;

  const providers = [];
  if (process.env.DEEPSEEK_API_KEY) providers.push(['DeepSeek', generateWithDeepSeek]);
  providers.push(['Pollinations (free, no key)', generateWithPollinations]);

  for (const [name, generate] of providers) {
    try {
      const script = await generate(prompt);
      if (script) return { success: true, script };
      lastError = `${name} returned an empty script`;
    } catch (error) {
      lastError = error.response?.data?.error?.message || error.message;
      console.error(`${name} script generation failed, trying next:`, lastError);
    }
  }

  console.error('Script generation failed (all providers):', lastError);
  return { success: false, error: lastError || 'Script generation failed on all providers' };
};
