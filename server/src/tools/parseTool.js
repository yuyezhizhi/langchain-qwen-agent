// 数据解析工具：提炼用户数据的核心亮点与趋势
import { createQwenModel } from '../models/qwen.js';

export async function parseUserDataTool(userData) {
  const model = createQwenModel();

  const prompt = `你是一位资深数据分析师。请对以下用户数据进行深度解析，提取核心亮点与发展趋势。

要求输出结构化JSON，包含：
1. highlights: 3-5个核心亮点（每个包含 title 和 description）
2. trends: 2-3个发展趋势
3. summary: 一段80字以内的综合摘要
4. tags: 3-5个标签词

用户数据：
${JSON.stringify(userData, null, 2)}

请只输出JSON，不要有其他文字。`;

  const response = await model.invoke(prompt);
  const text = response.content;

  try {
    // 尝试从响应中提取 JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return { raw: text };
  } catch {
    return { raw: text };
  }
}
