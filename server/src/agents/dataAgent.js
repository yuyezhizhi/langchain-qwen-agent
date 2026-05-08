// LangGraph 智能体：串联三大核心服务（多模型版本）
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { createAgentModel } from '../models/models.js';
import { parseUserDataTool } from '../tools/parseTool.js';
import { generateImageTool } from '../tools/imageTool.js';
import { generateSuggestionsTool } from '../tools/suggestTool.js';

const tools = [parseUserDataTool, generateImageTool, generateSuggestionsTool];

export function buildDataAgent() {
  const model = createAgentModel();
  return createReactAgent({ llm: model, tools });
}

export async function runFullPipeline(userData, streamer) {
  streamer.emit('status', { message: '开始解析数据…', step: 'parse' });
  const parsed = await parseUserDataTool(userData);
  streamer.emit('parsed', { data: parsed });

  streamer.emit('status', { message: '生成个性化配图…', step: 'image' });
  const imageResult = await generateImageTool(parsed);
  streamer.emit('image', { data: imageResult });

  streamer.emit('status', { message: '生成定制建议…', step: 'suggest' });
  const suggestions = await generateSuggestionsTool(parsed, userData);
  streamer.emit('suggestions', { data: suggestions });

  streamer.emit('status', { message: '完成', step: 'done' });
  streamer.close();

  return { parsed, image: imageResult, suggestions };
}
