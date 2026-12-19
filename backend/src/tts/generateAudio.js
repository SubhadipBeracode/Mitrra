import axios from 'axios';
import fs from 'fs';
import os from 'os';
import path from 'path';
import getMP3Duration from 'get-mp3-duration';
import { EdgeTTS } from 'node-edge-tts';

// Primary: Microsoft Edge TTS — neural voices, NO API key, free.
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

// Google Cloud Text-to-Speech free tier — 4M Standard + 1M WaveNet
// characters/month, every month (≈2,500 of our ~260-word episodes on Standard).
// Setup: https://console.cloud.google.com -> enable "Cloud Text-to-Speech API"
// -> Credentials -> API key. Note: Google requires a billing account/profile
// for this API even though the free quota means zero charges at our volume.
// Voice is env-overridable (GOOGLE_TTS_VOICE); English (en-US) by default,
// languageCode is derived from the voice name.
const generateWithGoogleTTS = async (scriptText) => {
  const voice = process.env.GOOGLE_TTS_VOICE || 'en-US-Neural2-C';
  const languageCode = voice.split('-').slice(0, 2).join('-');

  // Google occasionally returns 503 UNAVAILABLE under load — that's
  // transient, so retry with backoff on 429/5xx instead of failing instantly.
  const RETRY_DELAYS_MS = [1500, 4000];
  let lastError = null;

  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      const response = await axios.post(
        'https://texttospeech.googleapis.com/v1/text:synthesize',
        {
          input: { text: scriptText },
          voice: { languageCode, name: voice },
          audioConfig: { audioEncoding: 'MP3' },
        },
        {
          params: { key: process.env.GOOGLE_TTS_API_KEY },
          headers: { 'Content-Type': 'application/json' },
          timeout: 60000,
        }
      );
      if (!response.data?.audioContent) throw new Error('Google TTS returned no audio');
      return Buffer.from(response.data.audioContent, 'base64');
    } catch (error) {
      lastError = error;
      const status = error.response?.status;
      const retryable = !status || [429, 500, 502, 503, 504].includes(status);
      if (!retryable || attempt === RETRY_DELAYS_MS.length) throw error;
      console.error(`Google TTS ${status} (attempt ${attempt + 1}), retrying...`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
    }
  }

  throw lastError;
};

export const generateAudioFromScript = async (scriptText, outputFileName) => {
  try {
    let audioBuffer = null;

    try {
      audioBuffer = await generateWithEdgeTTS(scriptText);
    } catch (error) {
      console.error('Edge TTS failed, falling back to Google:', error.message);
    }

    if (!audioBuffer && process.env.GOOGLE_TTS_API_KEY) {
      audioBuffer = await generateWithGoogleTTS(scriptText);
    }

    if (!audioBuffer) {
      throw new Error('No working TTS provider (Edge failed and GOOGLE_TTS_API_KEY missing/failing)');
    }

    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, outputFileName);
    fs.writeFileSync(filePath, audioBuffer);

    const durationMs = getMP3Duration(audioBuffer);
    const durationSeconds = Math.round(durationMs / 1000);

    return { success: true, filePath, fileName: outputFileName, duration: durationSeconds };
  } catch (error) {
    // Surface the provider's real reason (e.g. Google 403 "API not enabled"
    // or 400 API_KEY_INVALID) instead of axios's generic status-code text.
    const status = error.response?.status;
    const detail = error.response?.data?.error?.message || error.message;
    console.error(`TTS generation failed (${status || 'no response'}):`, detail);
    return { success: false, error: status ? `Google TTS ${status}: ${detail}` : detail };
  }
};
