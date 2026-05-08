// LangGraph 智能体：串联三大核心服务
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { createQwenModel } from '../models/qwen.js';
import { parseUserDataTool } from '../tools/parseTool.js';
import { generateImageTool } from '../tools/imageTool.js';
import { generateSuggestionsTool } from '../tools/suggestTool.js';

// 三大工具集
const tools = [parseUserDataTool, generateImageTool, generateSuggestionsTool];

/**
 * 构建用户数据智能体
 * 输入用户数据 → 解析亮点 → 生成图片 → 输出建议
 */
export function buildDataAgent() {
  const model = createQwenModel();
  return createReactAgent({ llm: model, tools });
}

/**
 * 串联执行三大核心服务
 * 适用于 H5 页面：传数据 → 输出完整个性化内容包
 */
export async function runFullPipeline(userData, streamer) {
  const agent = buildDataAgent();

  streamer.emit('status', { message: '开始解析数据…', step: 'parse' });
  const parsed = await parseUserDataTool(userData);

  streamer.emit('parsed', { data: parsed, step: 'parse' });
  streamer.emit('status', { message: '生成个性化配图…', step: 'image' });
  const imageResult = await generateImageTool(parsed);

  streamer.emit('image', { data: imageResult, step: 'image' });
  streamer.emit('status', { message: '生成定制建议…', step: 'suggest' });
  const suggestions = await generateSuggestionsTool(parsed, userData);

  streamer.emit('suggestions', { data: suggestions, step: 'suggest' });
  streamer.emit('status', { message: '完成', step: 'done' });

  streamer.close();

  return {
    parsed,
    image: imageResult,
    suggestions,
  };
}
