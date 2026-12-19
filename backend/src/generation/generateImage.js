import axios from 'axios';
import { InferenceClient } from '@huggingface/inference';
import fs from 'fs';
import path from 'path';

const buildImagePrompt = (transcript) => {
  const excerpt = transcript.slice(0, 400);

  return `A beautiful, abstract podcast cover art representing this topic: "${excerpt}". Modern minimalist design, vibrant gradient colors, no text, no words, no letters, artistic and premium aesthetic, suitable for a podcast app album cover.`;
};

// Primary: OpenAI image generation (ChatGPT API).
// gpt-image-1 returns b64_json; dall-e-3 returns a url (model via OPENAI_IMAGE_MODEL).
const generateWithOpenAIImage = async (prompt) => {
  const model = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1';
  const body = { model, prompt, size: '1024x1024' };
  if (model.startsWith('gpt-image')) body.quality = 'low'; // cheapest/fastest; dall-e-3 rejects this value
  const response = await axios.post(
    'https://api.openai.com/v1/images/generations',
    body,
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 90000,
    }
  );

  const item = response.data?.data?.[0];
  if (item?.b64_json) return Buffer.from(item.b64_json, 'base64');
  if (item?.url) {
    const img = await axios.get(item.url, { responseType: 'arraybuffer', timeout: 60000 });
    return Buffer.from(img.data);
  }
  throw new Error('OpenAI image generation returned no image');
};

// Fallback: Hugging Face.
const generateWithHuggingFace = async (prompt) => {
  const client = new InferenceClient(process.env.HUGGINGFACE_API_KEY);
  const imageBlob = await client.textToImage({
    model: 'stabilityai/stable-diffusion-xl-base-1.0',
    inputs: prompt,
  });
  const arrayBuffer = await imageBlob.arrayBuffer();
  return Buffer.from(arrayBuffer);
};

// Fallback: Pollinations legacy endpoint — no API key needed, but throttled
// and best-effort (may return 402/429 under load). Cover art is optional in
// the pipeline, so a failed fallback just means an episode without art.
const generateWithPollinations = async (prompt) => {
  const seed = Math.floor(Math.random() * 100000);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&seed=${seed}&nologo=true`;
  const response = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: 45000,
    headers: { Accept: 'image/jpeg,image/png' },
  });
  const buffer = Buffer.from(response.data);
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8;
  const isPng = buffer[0] === 0x89 && buffer[1] === 0x50;
  if ((!isJpeg && !isPng) || buffer.length < 10000) {
    throw new Error('Pollinations did not return a valid image');
  }
  return buffer;
};

export const generateEpisodeImage = async (transcript, outputFileName) => {
  const prompt = buildImagePrompt(transcript);

  try {
    let imageBuffer = null;

    if (process.env.OPENAI_API_KEY) {
      try {
        imageBuffer = await generateWithOpenAIImage(prompt);
      } catch (error) {
        const detail = error.response?.data?.error?.message || error.message;
        console.error('OpenAI image failed, falling back:', detail);
      }
    }

    if (!imageBuffer && process.env.HUGGINGFACE_API_KEY) {
      try {
        imageBuffer = await generateWithHuggingFace(prompt);
      } catch (error) {
        console.error('Hugging Face image failed, falling back to Pollinations:', error.message);
      }
    }
    if (!imageBuffer) {
      imageBuffer = await generateWithPollinations(prompt);
    }

    const uploadsDir = path.join(process.cwd(), 'uploads', 'images');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, outputFileName);
    fs.writeFileSync(filePath, imageBuffer);

    return { success: true, fileName: outputFileName };
  } catch (error) {
    console.error('Image generation failed:', error.message);
    return { success: false, error: error.message };
  }
};
