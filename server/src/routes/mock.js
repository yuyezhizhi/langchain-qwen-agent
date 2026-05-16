/**
 * Mock 模式路由 - 无 API Key 时的演示接口
 */
import { Router } from 'express';
import { runMockPipeline } from '../mock/mockData.js';

export const mockRouter = Router();

/**
 * POST /api/mock/pipeline
 * 模拟完整 pipeline，返回假数据
 */
mockRouter.post('/pipeline', async (req, res) => {
  try {
    const { userData } = req.body;
    if (!userData) {
      return res.status(400).json({ error: 'userData is required' });
    }

    const result = await runMockPipeline(userData, null);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/mock/stream-events
 * SSE 流式推送 mock 数据
 */
mockRouter.get('/stream-events', async (req, res) => {
  try {
    const userData = JSON.parse(req.query.data || '{}');
    await runMockPipeline(userData, null);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/mock/stream-events
 * SSE 流式推送 mock 数据（完整版）
 */
mockRouter.post('/stream-events', async (req, res) => {
  try {
    const { userData } = req.body;
    if (!userData) {
      return res.status(400).json({ error: 'userData is required' });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const streamer = {
      emit: (event, data) => {
        if (!res.headersSent) {
          res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        }
      },
      close: () => {
        if (!res.headersSent) {
          res.write('event: close\ndata: {}\n\n');
          res.end();
        }
      }
    };

    await runMockPipeline(userData, streamer);
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
});

/**
 * GET /api/mock/parse
 * 单独 Mock 解析接口
 */
mockRouter.post('/parse', async (req, res) => {
  try {
    const { userData } = req.body;
    const { generateMockParsedData } = await import('../mock/mockData.js');
    const parsed = generateMockParsedData(userData);
    res.json({ success: true, data: parsed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/mock/health
 * Mock 服务健康检查
 */
mockRouter.get('/health', (_req, res) => {
  res.json({ 
    status: 'ok',
    mode: 'mock',
    message: 'Mock 模式已启用，无需 API Key'
  });
});
