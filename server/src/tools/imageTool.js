// 图片生成工具：生成贴合用户数据特征的个性化配图
import { createImageModel } from '../models/models.js';

export async function generateImageTool(parsedData, imageTheme = 'personal') {
  const model = createImageModel();

  const prompt = `你是一位专业的AI图片提示词工程师。根据以下解析数据，生成一个详细的英文图片生成提示词。

要求：
- 画面以人物为中心，适合作为个人数据H5的配图
- 风格：温暖、质感、杂志风
- 比例：16:9
- 不出现任何文字
- 不要有人群或拥挤场景

解析数据：
${JSON.stringify(parsedData, null, 2)}

主题类型：${imageTheme}

请只输出英文提示词，不要有其他解释文字。`;

  const promptResponse = await model.invoke(prompt);
  const imagePrompt = promptResponse.content.trim();

  // TODO: 接入图像生成服务（如阿里云图像生成、OpenAI DALL-E、Stable Diffusion）
  // 这里输出结构化的提示词结果，实际项目中调用图像生成API获取图片URL
  return {
    prompt: imagePrompt,
    imageUrl: null,
    suggestion: `提示词已生成，请接入图像生成服务以获得实际图片。`,
  };
}
