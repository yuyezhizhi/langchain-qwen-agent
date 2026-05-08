// 建议生成工具：推送定制化建议及场景化祝福
import { createQwenModel } from '../models/qwen.js';

export async function generateSuggestionsTool(parsedData, userData) {
  const model = createQwenModel();

  const prompt = `你是一位温暖有洞见的人生导师兼数据顾问。基于以下解析结果和用户原始数据，生成个性化建议与场景化祝福。

要求输出JSON数组格式（4-6条）：
每条包含：
- type: "advice" | "blessing" | "action"
- title: 简短标题（6字以内）
- content: 建议内容（30字以内）
- emoji: 一个emoji

参考数据：
${JSON.stringify(parsedData, null, 2)}

请只输出JSON数组，不要有其他文字。`;

  const response = await model.invoke(prompt);
  const text = response.content;

  try {
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return [{ type: 'advice', title: '继续加油', content: '基于数据，持续优化', emoji: '👍' }];
  } catch {
    return [{ type: 'advice', title: '数据驱动', content: '保持增长势头', emoji: '💪' }];
  }
}
