// 图片生成工具：生成贴合用户数据特征的个性化配图
import { createQwenImageModel } from '../models/qwen.js';

export async function generateImageTool(parsedData, imageTheme = 'personal') {
  const model = createQwenImageModel();

  // 根据数据类型动态构建提示词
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

  // 调用图像生成 API（这里假设使用通义万相或类似的图像生成服务）
  // 由于 Qwen VL 是多模态模型，我们通过文本描述让模型生成/描述图像
  // 实际项目中可替换为 DALL-E、Stable Diffusion 等图像生成服务
  const imageGenModel = createQwenImageModel();

  // 这里留一个钩子，实际项目可接入图像生成服务
  // 例如：POST 到阿里云图像生成接口
  return {
    prompt: imagePrompt,
    // imageUrl: await callImageGenAPI(imagePrompt),
    imageUrl: null, // TODO: 接入实际图像生成服务后填充
    suggestion: `提示词已生成：${imagePrompt}\n请接入图像生成服务（如阿里云图像生成API）以获得实际图片。`,
  };
}
