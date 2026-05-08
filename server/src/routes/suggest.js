// 路由：生成定制化建议
import { Router } from 'express';
import { generateSuggestionsTool } from '../tools/suggestTool.js';

export const suggestRouter = Router();

suggestRouter.post('/suggest', async (req, res) => {
  try {
    const { parsedData, userData } = req.body;
    if (!parsedData) {
      return res.status(400).json({ error: 'parsedData is required' });
    }
    const result = await generateSuggestionsTool(parsedData, userData || {});
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
