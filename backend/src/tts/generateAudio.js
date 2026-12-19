import fs from 'fs';
import os from 'os';
import path from 'path';
import getMP3Duration from 'get-mp3-duration';
import { EdgeTTS } from 'node-edge-tts';

// Microsoft Edge TTS — neural voices, NO API key, free.
const generateWithEdgeTTS = async (scriptText) => {
  const voice = process.env.EDGE_TTS_VOICE || 'en-US-AriaNeural';
  const tempPath = path.join(os.tmpdir(), `episode_${Date.now()}_${Math.random().toString(36).slice(2)}.mp3`);
  try {
    const tts = new EdgeTTS({ voice });
    await tts.ttsPromise(scriptText, tempPath);
    return fs.readFileSync(tempPath);
  } finally {
    fs.rmSync(tempPath, { force: true });
  }
};

export const generateAudioFromScript = async (scriptText, outputFileName) => {
  try {
    const audioBuffer = await generateWithEdgeTTS(scriptText);

    const uploadsDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, outputFileName);
    fs.writeFileSync(filePath, audioBuffer);

    const durationMs = getMP3Duration(audioBuffer);
    const durationSeconds = Math.round(durationMs / 1000);

    return { success: true, filePath, fileName: outputFileName, duration: durationSeconds };
  } catch (error) {
    console.error('TTS generation failed:', error.message);
    return { success: false, error: error.message };
  }
};
