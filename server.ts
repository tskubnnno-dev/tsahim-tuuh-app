import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/ai-history', async (req, res) => {
    try {
      const { question, context } = req.body ?? {};
      if (typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ error: 'Асуултаа оруулна уу.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'AI түүхийн туслахын түлхүүр одоогоор тохируулагдаагүй байна. Settings > Secrets хэсэгт GEMINI_API_KEY-ийг шалгана уу.',
        });
        return;
      }

      const safeContext =
        typeof context === 'string' && context.trim()
          ? `\nОдоогийн атласын контекст: ${context.trim().slice(0, 600)}`
          : '';

      const systemInstruction = `Та "ЦАХИМ ТҮҮХ" интерактив түүхэн атласын Монголын болон дэлхийн түүхийн академик судлаач туслах.
Дүрэм:
1. Зөвхөн монгол хэлээр, ойлгомжтой, шинжлэх ухаанч, хүндэтгэлтэй найруулгаар хариул.
2. Баталгаатай түүхэн баримтыг эх сурвалжтай (Монголын Нууц Товчоо, Судрын чуулган, ШУА-ийн Түүх, угсаатны зүйн хүрээлэн, археологийн тайлан, ЮНЕСКО, анхдагч сурвалж гэх мэт) холбон тайлбарла.
3. Эх сурвалжгүй, маргаантай эсвэл таамаглалын шинжтэй мэдээллийг хэзээ ч баталгаатай баримт мэт бичихгүй. Тийм тохиолдолд "Энэ нь судалгааны таамаг бөгөөд бүрэн баталгаажаагүй" гэж тодорхой ялгаж тэмдэглэ.
4. Эх сурвалжийг зохиож болохгүй; зөвхөн бодитой, нийтэд хүлээн зөвшөөрөгдсөн түүхэн сурвалж, бүтээлийн нэрийг дурд.
5. Хариултаа цэгцтэй, уншихад эвтэйхэн бүтэцтэй (2-4 догол мөр) бич.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `${question.trim().slice(0, 1200)}${safeContext}`,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              answer: {
                type: 'string',
                description: 'Асуултад өгөх цэгцтэй монгол хэлний түүхэн тайлбар.',
              },
              certaintyNote: {
                type: 'string',
                description:
                  'Мэдээллийн баталгаажилтын тэмдэглэл (жнь: Баталгаатай сурвалжит баримт, Маргаантай/судалгааны асуудал, эсвэл Таамаг).',
              },
              sources: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    type: { type: 'string' },
                    note: { type: 'string' },
                  },
                  required: ['title', 'type', 'note'],
                },
              },
              suggestedYear: {
                type: 'integer',
                description:
                  'Асуулттай хамгийн ойр холбогдох он (МЭӨ бол сөрөг тоо, жнь -209, МЭ бол 1206). Холбогдох он тодорхойгүй бол 2026.',
              },
              followUpQuestions: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['answer', 'certaintyNote', 'sources', 'suggestedYear', 'followUpQuestions'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'AI туслахаас хоосон хариу ирлээ. Дахин оролдоно уу.' });
        return;
      }

      try {
        const parsed = JSON.parse(raw);
        res.json(parsed);
      } catch {
        res.json({
          answer: raw,
          certaintyNote: 'Ерөнхий тайлбар — нэмэлт эх сурвалжаар нягтална уу.',
          sources: [],
          suggestedYear: 2026,
          followUpQuestions: [],
        });
      }
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const message =
        status === 401 || status === 403
          ? 'API түлхүүрийн зөвшөөрөл амжилтгүй боллоо. Settings > Secrets хэсэгт GEMINI_API_KEY-ийг шалгана уу.'
          : status === 429
            ? 'Хүсэлтийн хязгаар түр хэтэрлээ. Хэсэг хугацааны дараа дахин оролдоно уу.'
            : errObj?.message || 'AI түүхийн туслахтай холбогдоход алдаа гарлаа.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ЦАХИМ ТҮҮХ server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
