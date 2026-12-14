import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Server-side cache to minimize Gemini API calls and provide 0ms instant playback
const serverTTSCache = new Map<string, string>();
let quotaCooldownUntil = 0;

// Multi-model fallback list: official supported Gemini TTS models
const TTS_MODELS = [
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-flash-tts',
];

// Humanized Text-to-Speech API using Gemini Voice Synthesis
app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = 'Kore', voiceId } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required' });
    }

    // Clean text and keep it child-friendly and pronounceable
    const cleaned = text
      .replace(/[^\w\s\d.,!?'áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ-]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleaned) {
      return res.json({ audio: null });
    }

    // Map voice aliases
    const voiceMap: Record<string, string> = {
      mel: 'Kore',
      tiamel: 'Kore',
      kore: 'Kore',
      narrator: 'Kore',
      zephyr: 'Zephyr',
      clara: 'Zephyr',
      tiaclara: 'Zephyr',
      professora: 'Zephyr',
      puck: 'Puck',
      rafa: 'Puck',
      amiguinho: 'Puck',
      fenrir: 'Fenrir',
      charon: 'Charon',
      beto: 'Charon',
      tiobeto: 'Charon',
      tio: 'Charon',
      pai: 'Charon',
      papai: 'Charon',
      aoede: 'Aoede',
    };

    const targetVoice = voiceMap[voice.toLowerCase()] || voice || 'Kore';

    const elevenVoiceMap: Record<string, string> = {
      'Kore': 'EXAVITQu4vr4xnSDxMaL',
      'Zephyr': 'AZnzlk1XvdvUeBnXmlld',
      'Puck': 'VR6AewLTigWG4xSOukaG',
      'Charon': 'TxGEqnHWrfWFTfGW9XjX',
      'Fenrir': 'TxGEqnHWrfWFTfGW9XjX'
    };
    const elVoiceId = voiceId || elevenVoiceMap[targetVoice] || 'EXAVITQu4vr4xnSDxMaL';
    const cacheKey = `${targetVoice}:::${elVoiceId}:::${cleaned.toLowerCase()}`;

    // 1. Check in-memory cache first (instant 0ms)
    if (serverTTSCache.has(cacheKey)) {
      return res.json({
        audio: serverTTSCache.get(cacheKey),
        mimeType: 'audio/mpeg',
        cached: true,
      });
    }

    // 2. Try ElevenLabs API for human-like expressive voice synthesis if key is present
    const elevenKey = process.env.ELEVENLABS_API_KEY;
    if (elevenKey) {
      try {
        const elRes = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${elVoiceId}`, {
          method: 'POST',
          headers: {
            'xi-api-key': elevenKey,
            'Content-Type': 'application/json',
            'Accept': 'audio/mpeg'
          },
          body: JSON.stringify({
            text: cleaned,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
              stability: 0.55,
              similarity_boost: 0.75,
              style: 0.2
            }
          })
        });

        if (elRes.ok) {
          const arrayBuffer = await elRes.arrayBuffer();
          const base64Audio = Buffer.from(arrayBuffer).toString('base64');
          serverTTSCache.set(cacheKey, base64Audio);
          return res.json({ audio: base64Audio, mimeType: 'audio/mpeg' });
        }
      } catch (err) {
        console.warn('ElevenLabs API request warning, falling back to Gemini TTS:', err);
      }
    }

    // 3. Fallback: Gemini TTS cascade
    let base64Audio: string | null = null;
    let lastError: any = null;

    for (const modelName of TTS_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: 'user',
              parts: [{ text: cleaned }],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: targetVoice },
              },
            },
          },
        });

        const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (audioData) {
          base64Audio = audioData;
          quotaCooldownUntil = 0;
          break;
        }
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || '');
        // If quota exceeded or error, continue to try next model in fallback list
        continue;
      }
    }

    if (!base64Audio) {
      console.log('[TTS Info] Todos os modelos de IA responderam ou limite temporário atingido, ativando fallback suave.');
      return res.json({ audio: null, fallback: true });
    }

    // Store in cache (limit cache size to 600 entries)
    if (serverTTSCache.size > 600) {
      const firstKey = serverTTSCache.keys().next().value;
      if (firstKey) serverTTSCache.delete(firstKey);
    }
    serverTTSCache.set(cacheKey, base64Audio);

    return res.json({ audio: base64Audio, mimeType: 'audio/wav' });
  } catch (error: any) {
    const errMsg = String(error?.message || error || '');
    console.log('[TTS Info] Áudio gerado ou fallback acionado:', errMsg.slice(0, 100));
    return res.json({ audio: null, fallback: true });
  }
});

// Optional MySQL Connection Pool (Hostinger Node / phpMyAdmin MySQL)
let mysqlPool: any = null;
if (process.env.MYSQL_HOST && process.env.MYSQL_DATABASE) {
  try {
    const mysql = await import('mysql2/promise');
    mysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE,
      port: Number(process.env.MYSQL_PORT) || 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
    console.log('[MySQL] Conexão com banco de dados MySQL da Hostinger configurada com sucesso!');
  } catch (err: any) {
    console.warn('[MySQL] Aviso de inicialização do MySQL:', err?.message || err);
  }
}

// Health check and system status endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mysqlConfigured: !!mysqlPool,
    time: new Date().toISOString()
  });
});

// School Management API endpoints
app.get('/api/school/status', async (req, res) => {
  res.json({
    active: true,
    mysqlConnected: !!mysqlPool,
    hostingerReady: true,
    platform: 'Node.js Express + MySQL'
  });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    // Development mode: attach Vite middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode: serve built assets
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Clube da Saúde Kids server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
