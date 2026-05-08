// 路由：SSE 流式事件（串联三大核心服务）
import { Router } from 'express';
import { runFullPipeline } from '../agents/dataAgent.js';
import { SSEStreamer } from '../streaming/sse.js';

export const streamRouter = Router();

// GET /api/stream-events — 纯 SSE 流式推送
streamRouter.get('/stream-events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const streamer = new SSEStreamer(res);
  req.on('close', () => streamer.close());
});

// POST /api/stream-events — 传数据，启动完整 pipeline，SSE 输出过程
streamRouter.post('/stream-events', async (req, res) => {
  try {
    const { userData } = req.body;
    if (!userData) {
      return res.status(400).json({ error: 'userData is required' });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const streamer = new SSEStreamer(res);
    req.on('close', () => streamer.close());

    const result = await runFullPipeline(userData, streamer);
    res.json({ success: true, data: result });
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
});
