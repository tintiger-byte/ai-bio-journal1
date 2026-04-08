import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import multer from 'multer';
import sharp from 'sharp';
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const upload = multer({ storage: multer.memoryStorage() });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // AI Feedback API (Server Action equivalent)
  app.post('/api/ai/analyze', async (req, res) => {
    try {
      const { content } = req.body;
      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: SchemaType.OBJECT,
            properties: {
              praise: { type: SchemaType.STRING },
              advice: { type: SchemaType.STRING },
              speciesName: { type: SchemaType.STRING }
            },
            required: ["praise", "advice", "speciesName"]
          }
        }
      });
      
      const result = await model.generateContent(`초등학생의 생물 관찰 일지를 분석해주세요. 칭찬과 조언을 포함한 JSON 형식으로 응답해주세요. 내용: ${content}`);
      res.json(JSON.parse(result.response.text()));
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // OCR / Handwriting API
  app.post('/api/ai/ocr', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) throw new Error('No image provided');
      
      const optimizedBuffer = await sharp(req.file.buffer)
        .resize(1024, 1024, { fit: 'inside' })
        .jpeg({ quality: 80 })
        .toBuffer();

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent([
        "이 이미지에서 손글씨를 텍스트로 추출해주세요.",
        { inlineData: { data: optimizedBuffer.toString('base64'), mimeType: "image/jpeg" } }
      ]);
      res.json({ text: result.response.text() });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Bio Encyclopedia API
  app.post('/api/ai/encyclopedia', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) throw new Error('No image provided');
      
      const optimizedBuffer = await sharp(req.file.buffer)
        .resize(1024, 1024, { fit: 'inside' })
        .jpeg({ quality: 80 })
        .toBuffer();

      const modelName = "gemini-1.5-flash";
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent({
        contents: [{
          role: 'user',
          parts: [
            { text: "이 생물의 이름과 특징을 초등학생 수준에서 설명해주세요." },
            { inlineData: { data: optimizedBuffer.toString('base64'), mimeType: "image/jpeg" } }
          ]
        }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: SchemaType.OBJECT,
            properties: {
              name: { type: SchemaType.STRING },
              description: { type: SchemaType.STRING }
            },
            required: ["name", "description"]
          }
        }
      });
      res.json(JSON.parse(result.response.text()));
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Bio Doctor Chat API
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, history } = req.body;
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const chat = model.startChat({
        history: history || [],
      });

      const prompt = `당신은 초등학생들을 위한 친절한 'AI 생물박사'입니다. 
      아이들의 눈높이에 맞춰 쉽고 재미있게 생물에 대해 설명해주세요. 
      질문: ${message}`;

      const result = await chat.sendMessage(prompt);
      res.json({ text: result.response.text() });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
