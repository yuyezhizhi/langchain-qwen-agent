// 路由：智能解析用户数据
import { Router } from 'express';
import { parseUserDataTool } from '../tools/parseTool.js';

export const parseRouter = Router();

parseRouter.post('/parse', async (req, res) => {
  try {
    const { userData } = req.body;
    if (!userData) {
      return res.status(400).json({ error: 'userData is required' });
    }
    const result = await parseUserDataTool(userData);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
