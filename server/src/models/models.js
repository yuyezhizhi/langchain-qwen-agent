// 多模型工厂：支持 Qwen / DeepSeek / Kimi / MiniMax / GLM / OpenAI
// 每个工具按场景选最合适的模型 + baseUrl + key

import { ChatOpenAI } from '@langchain/openai';

// ─────────────────────────────────────────
//  模型枚举（方便切换）
// ─────────────────────────────────────────
// Qwen       → 阿里云百炼
// DeepSeek   → DeepSeek 官方
// Kimi       → Moonshot 月之暗面
// MiniMax    → MiniMax 官方
// GLM        → 智谱 AI
// OpenAI     → OpenAI 官方 / SiliconFlow 等兼容平台
// Ollama     → 本地自部署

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

// ─────────────────────────────────────────
// ① 数据解析模型
// 能力要求：文本理解强、结构化 JSON 输出稳定
// 推荐：GLM-4 / DeepSeek-Chat / Qwen-Plus
// ─────────────────────────────────────────
export function createParseModel() {
  return createModel({
    modelName: process.env.MODEL_PARSE_NAME     || 'glm-4-flash',
    apiKey:     process.env.MODEL_PARSE_KEY      || process.env.GLKM_API_KEY,
    baseUrl:    process.env.MODEL_PARSE_URL      || 'https://open.bigmodel.cn/api/paas/v4',
    streaming:  false,
    temperature: 0.3,    // 低温保证 JSON 结构稳定
    maxTokens:   2000,
  });
}

// ─────────────────────────────────────────
// ② 图片提示词模型
// 能力要求：图像理解 + 英文描述生成创意
// 推荐：Qwen-VL / MiniMax-V01 / Kimi-V1.5
// ─────────────────────────────────────────
export function createImageModel() {
  return createModel({
    modelName: process.env.MODEL_IMAGE_NAME     || 'MiniMax-V01',
    apiKey:     process.env.MODEL_IMAGE_KEY      || process.env.MINIMAX_API_KEY,
    baseUrl:    process.env.MODEL_IMAGE_URL        || 'https://api.minimax.chat/v1',
    streaming:  false,
    temperature: 0.8,    // 高温增加创意自由度
    maxTokens:   500,
  });
}

// ─────────────────────────────────────────
// ③ 建议生成模型
// 能力要求：对话自然、有情感理解、长文本连贯
// 推荐：DeepSeek-Chat / Kimi-Chat / GLM-4
// ─────────────────────────────────────────
export function createSuggestModel() {
  return createModel({
    modelName: process.env.MODEL_SUGGEST_NAME   || 'deepseek-chat',
    apiKey:     process.env.MODEL_SUGGEST_KEY    || process.env.DEEPSEEK_API_KEY,
    baseUrl:    process.env.MODEL_SUGGEST_URL     || 'https://api.deepseek.com/v1',
    streaming:  false,
    temperature: 0.75,   // 中高温度，平衡理性与温度
    maxTokens:   1500,
  });
}

// ─────────────────────────────────────────
// ④ Agent 调度模型
// 能力要求：工具调用 + 流式输出 + 综合能力强
// 推荐：Qwen-Max / DeepSeek-Coder / Kimi-128K
// ─────────────────────────────────────────
export function createAgentModel() {
  return createModel({
    modelName: process.env.MODEL_AGENT_NAME     || 'qwen-max',
    apiKey:     process.env.MODEL_AGENT_KEY      || process.env.QWEN_API_KEY,
    baseUrl:    process.env.MODEL_AGENT_URL        || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    streaming:  true,
    temperature: 0.7,
    maxTokens:   2000,
  });
}
