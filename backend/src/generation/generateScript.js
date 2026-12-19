import axios from 'axios';
import { GoogleGenerativeAI } from '@google/generative-ai';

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

// Primary: Groq free tier (no card, ~1,000 requests/day, OpenAI-compatible REST).
// Get a key at https://console.groq.com -> API Keys. Model is env-overridable
// because free-tier model names rotate: GROQ_MODEL in .env.
const generateWithGroq = async (prompt) => {
  const response = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 700,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  );
  return response.data?.choices?.[0]?.message?.content?.trim();
};

// Fallback: Gemini free tier (existing behaviour, kept as safety net).
const generateWithGemini = async (prompt) => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-3.6-flash' });
  const result = await model.generateContent(prompt);
  return result.response.text();
};

export const generatePodcastScript = async (articles) => {
  try {
    if (!articles || articles.length === 0) {
      return { success: false, error: 'No articles provided' };
    }

    const prompt = buildPrompt(articles);

    if (process.env.GROQ_API_KEY) {
      try {
        const script = await generateWithGroq(prompt);
        if (script) return { success: true, script };
        console.error('Groq returned an empty script, falling back to Gemini');
      } catch (error) {
        console.error('Groq script generation failed, falling back to Gemini:', error.response?.data?.error?.message || error.message);
      }
    }

    const script = await generateWithGemini(prompt);
    return { success: true, script };
  } catch (error) {
    console.error('Script generation failed:', error.message);
    return { success: false, error: error.message };
  }
};
