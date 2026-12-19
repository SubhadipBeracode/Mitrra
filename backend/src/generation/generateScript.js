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

export const generatePodcastScript = async (articles) => {
  if (!articles || articles.length === 0) {
    return { success: false, error: 'No articles provided' };
  }

  if (!process.env.DEEPSEEK_API_KEY) {
    return { success: false, error: 'DEEPSEEK_API_KEY is not set in .env' };
  }

  try {
    const script = await generateWithDeepSeek(buildPrompt(articles));
    if (!script) {
      return { success: false, error: 'DeepSeek returned an empty script' };
    }
    return { success: true, script };
  } catch (error) {
    const detail = error.response?.data?.error?.message || error.message;
    console.error('Script generation failed:', detail);
    return { success: false, error: detail };
  }
};
