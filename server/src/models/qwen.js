// 创建 Qwen VL Plus LangChain compatible model
import { ChatOpenAI } from '@langchain/openai';

export function createQwenModel() {
  return new ChatOpenAI({
    modelName: process.env.MODEL_NAME || 'qwen-vl-plus',
    apiKey: process.env.QWEN_API_KEY,
    baseUrl: process.env.QWEN_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    streaming: true,
    temperature: 0.7,
    maxTokens: 2000,
  });
}

export function createQwenImageModel() {
  return new ChatOpenAI({
    modelName: process.env.IMAGE_MODEL_NAME || 'qwen-vl-plus',
    apiKey: process.env.QWEN_API_KEY,
    baseUrl: process.env.QWEN_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    temperature: 0.8,
    maxTokens: 500,
  });
}
