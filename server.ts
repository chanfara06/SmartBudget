import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Optional Gemini API endpoint for AI Money Buddy phrasing
  app.post('/api/nudge', async (req, res) => {
    try {
      const { rawMessage, context, tone } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        // Return original raw deterministic message if no key configured
        return res.json({ enhancedText: rawMessage, source: 'rule_engine' });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are "SmartBudget Money Buddy", an empathetic, practical financial coach.
Tone setting: ${tone || 'balanced'} (can be gentle, balanced, or strict).
User context: ${JSON.stringify(context || {})}
Core rule output to communicate: "${rawMessage}"

Instructions:
1. Rephrase this insight in 1-2 punchy, encouraging sentences.
2. DO NOT change or invent any numbers, dates, or percentages from the core rule output. Keep all math 100% accurate.
3. Be supportive, avoiding shame or judgment. Keep it actionable.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const enhancedText = response.text ? response.text.trim() : rawMessage;
      return res.json({ enhancedText, source: 'gemini_ai' });
    } catch (err) {
      console.error('Gemini Nudge API Error:', err);
      return res.json({ enhancedText: req.body.rawMessage, source: 'fallback_rule_engine' });
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartBudget AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
