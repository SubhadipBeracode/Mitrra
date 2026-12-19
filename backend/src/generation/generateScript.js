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

// Google Gemini (free tier via AI Studio — no card).
// Key: aistudio.google.com -> Get API key. Model overridable via GEMINI_MODEL.
const generateWithGemini = async (prompt) => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-3.6-flash' });
  const result = await model.generateContent(prompt);
  return result.response.text();
};

export const generatePodcastScript = async (articles) => {
  if (!articles || articles.length === 0) {
    return { success: false, error: 'No articles provided' };
  }

  if (!process.env.GEMINI_API_KEY) {
    return { success: false, error: 'GEMINI_API_KEY is not set in .env' };
  }

  try {
    const script = await generateWithGemini(buildPrompt(articles));
    if (!script?.trim()) {
      return { success: false, error: 'Gemini returned an empty script' };
    }
    return { success: true, script };
  } catch (error) {
    console.error('Script generation failed:', error.message);
    return { success: false, error: error.message };
  }
};
