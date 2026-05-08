// Shared LangGraph state schema
export function createInitialState() {
  return {
    userData: null,        // 原始用户数据
    parsedHighlights: null, // 解析后的亮点与趋势
    generatedImage: null,   // 生成的图片 URL
    suggestions: null,      // 定制化建议列表
    messages: [],           // 对话历史（用于 LangChain 追踪）
    streamEvents: [],       // SSE 待推送事件
    error: null,
  };
}
