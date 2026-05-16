const API_BASE = '/api';
const MOCK_BASE = '/api/mock';

/**
 * 串联三大核心服务，SSE 流式接收各阶段结果
 */
export function streamPipeline(userData, callbacks) {
  return new EventSource(`${API_BASE}/stream-events?data=${encodeURIComponent(JSON.stringify(userData))}`);
}

/**
 * POST 方式触发 pipeline，返回完整结果
 */
export async function runPipelineAPI(userData) {
  const res = await fetch(`${API_BASE}/stream-events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userData }),
  });
  return res.json();
}

/**
 * Mock 模式：模拟 pipeline 响应
 */
export async function runMockPipeline(userData) {
  const res = await fetch(`${MOCK_BASE}/pipeline`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userData }),
  });
  return res.json();
}

/**
 * 单独调用解析接口
 */
export async function parseAPI(userData) {
  const res = await fetch(`${API_BASE}/parse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userData }),
  });
  return res.json();
}

/**
 * 单独调用图片生成接口
 */
export async function generateImageAPI(parsedData, theme) {
  const res = await fetch(`${API_BASE}/generate-image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ parsedData, theme }),
  });
  return res.json();
}

/**
 * 单独调用建议生成接口
 */
export async function suggestAPI(parsedData, userData) {
  const res = await fetch(`${API_BASE}/suggest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ parsedData, userData }),
  });
  return res.json();
}
