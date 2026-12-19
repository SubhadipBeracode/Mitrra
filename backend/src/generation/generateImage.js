import { InferenceClient } from '@huggingface/inference';
import fs from 'fs';
import path from 'path';

const buildImagePrompt = (transcript) => {
  const excerpt = transcript.slice(0, 400);

  return `A beautiful, abstract podcast cover art representing this topic: "${excerpt}". Modern minimalist design, vibrant gradient colors, no text, no words, no letters, artistic and premium aesthetic, suitable for a podcast app album cover.`;
};

// Primary: Hugging Face.
const generateWithHuggingFace = async (prompt) => {
  const client = new InferenceClient(process.env.HUGGINGFACE_API_KEY);
  const imageBlob = await client.textToImage({
    model: 'stabilityai/stable-diffusion-xl-base-1.0',
    inputs: prompt,
  });
  const arrayBuffer = await imageBlob.arrayBuffer();
  return Buffer.from(arrayBuffer);
};

export const generateEpisodeImage = async (transcript, outputFileName) => {
  const prompt = buildImagePrompt(transcript);

  try {
    let imageBuffer = null;

    if (process.env.HUGGINGFACE_API_KEY) {
      imageBuffer = await generateWithHuggingFace(prompt);
    }

    if (!imageBuffer) {
      throw new Error('No image generated (HUGGINGFACE_API_KEY missing)');
    }

    const uploadsDir = path.join(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'), 'images');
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
