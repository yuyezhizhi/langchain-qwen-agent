// 路由：生成个性化图片
import { Router } from 'express';
import { generateImageTool } from '../tools/imageTool.js';

export const generateImageRouter = Router();

generateImageRouter.post('/generate-image', async (req, res) => {
  try {
    const { parsedData, theme } = req.body;
    if (!parsedData) {
      return res.status(400).json({ error: 'parsedData is required' });
    }
    const result = await generateImageTool(parsedData, theme || 'personal');
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
