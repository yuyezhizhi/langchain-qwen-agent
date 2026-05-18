import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { parseRouter } from './src/routes/parse.js';
import { generateImageRouter } from './src/routes/generateImage.js';
import { suggestRouter } from './src/routes/suggest.js';
import { streamRouter } from './src/routes/stream.js';
import { mockRouter } from './src/routes/mock.js';
import { memoryRouter } from './src/routes/memory.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api', parseRouter);
app.use('/api', generateImageRouter);
app.use('/api', suggestRouter);
app.use('/api', streamRouter);

// Mock routes (for demo without API Key)
app.use('/api/mock', mockRouter);

// Memory management routes
app.use('/api/memory', memoryRouter);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Mock mode available at http://localhost:${PORT}/api/mock/health`);
  console.log(`🧠 Memory management at http://localhost:${PORT}/api/memory/stats`);
});
