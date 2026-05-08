// 多模型工厂：每个工具按需选择最适合的模型
import { ChatOpenAI } from '@langchain/openai';

function createModel({ modelName, apiKey, baseUrl, streaming = false, temperature = 0.7, maxTokens = 2000 }) {
  return new ChatOpenAI({
    modelName,
    apiKey,
    baseUrl,
    streaming,
    temperature,
    maxTokens,
  });
}

// ── 数据解析模型 ──
// 适合：强文本理解 + 结构化 JSON 输出
export function createParseModel() {
  return createModel({
    modelName: process.env.MODEL_PARSE_NAME   || 'qwen-vl-plus',
    apiKey:     process.env.QWEN_API_KEY,
    baseUrl:    process.env.QWEN_BASE_URL,
    streaming:  false,   // 解析不需要流式
    temperature: 0.3,    // 低温保证结构稳定
    maxTokens:   2000,
  });
}

// ── 图片提示词模型 ──
// 适合：强图像理解 + 创意描述生成
export function createImageModel() {
  return createModel({
    modelName: process.env.MODEL_IMAGE_NAME   || 'qwen-vl-plus',
    apiKey:     process.env.QWEN_API_KEY,
    baseUrl:    process.env.QWEN_BASE_URL,
    streaming:  false,
    temperature: 0.8,    // 高温增加创意
    maxTokens:   500,
  });
}

// ── 建议生成模型 ──
// 适合：对话能力强 + 有情感理解的模型
export function createSuggestModel() {
  return createModel({
    modelName: process.env.MODEL_SUGGEST_NAME || 'qwen-plus',
    apiKey:     process.env.QWEN_API_KEY,
    baseUrl:    process.env.QWEN_BASE_URL,
    streaming:  false,
    temperature: 0.75,   // 中等温度，平衡理性与温度
    maxTokens:   1500,
  });
}

// ── Agent 主模型 ──
// 调度用，需要流式 + 工具调用
export function createAgentModel() {
  return createModel({
    modelName: process.env.MODEL_AGENT_NAME   || 'qwen-max',
    apiKey:     process.env.QWEN_API_KEY,
    baseUrl:    process.env.QWEN_BASE_URL,
    streaming:  true,
    temperature: 0.7,
    maxTokens:   2000,
  });
}
