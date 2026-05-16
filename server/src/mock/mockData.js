/**
 * Mock 数据生成器 - 用于无 API Key 时的演示
 * 模拟 LangChain Agent 的响应结果
 */

export function generateMockParsedData(userData) {
  const name = userData.name || '用户';
  const occupation = userData.occupation || '专业人士';
  const skills = userData.skills || ['专业技能'];
  const achievements = userData.achievements || ['取得突出成绩'];
  
  return {
    summary: `基于${name}的${occupation}背景，展现出扎实的专业能力和突出的业绩表现。在${userData.company || '当前领域'}持续深耕，形成了独特的竞争优势。`,
    tags: [occupation, ...skills.slice(0, 3)],
    highlights: achievements.map((achievement, i) => ({
      title: `亮点${i + 1}`,
      description: achievement
    })),
    trends: [
      '数字化转型加速，需要持续学习新技术',
      '跨领域协作能力愈发重要',
      '数据驱动决策成为标配'
    ]
  };
}

export function generateMockImageData(parsedData) {
  const occupation = parsedData.tags[0] || '专业人士';
  return {
    prompt: `专业${occupation}形象照，现代商务风格，自信微笑，背景简洁明亮，高质量摄影，电影级光效`,
    suggestion: '建议使用专业形象照，突出职业特质和亲和力',
    style: 'professional',
    colors: ['#667eea', '#764ba2', '#f5f7fa']
  };
}

export function generateMockSuggestions(parsedData, userData) {
  return [
    {
      emoji: '🎯',
      title: '短期目标',
      type: 'goal',
      content: userData.goals || '继续深耕当前领域，建立个人品牌影响力，在 6-12 个月内实现关键突破'
    },
    {
      emoji: '💼',
      title: '职业发展',
      type: 'career',
      content: `凭借${parsedData.tags.slice(0, 2).join('、')}等核心技能，可考虑向管理岗或专家岗发展，拓展职业边界`
    },
    {
      emoji: '📚',
      title: '能力提升',
      type: 'learning',
      content: '建议关注行业前沿动态，持续学习新技术/新方法，参加专业培训或获取相关认证'
    },
    {
      emoji: '🤝',
      title: '人脉拓展',
      type: 'network',
      content: '积极参与行业交流会议、技术沙龙，建立更广泛的专业人脉网络，寻找导师或合作伙伴'
    },
    {
      emoji: '⚖️',
      title: '工作生活平衡',
      type: 'balance',
      content: '在追求职业发展的同时，注意身心健康，培养兴趣爱好，保持可持续的工作节奏'
    }
  ];
}

/**
 * Mock Pipeline - 模拟完整处理流程
 */
export async function runMockPipeline(userData, streamer) {
  // Step 1: 解析数据
  if (streamer) {
    streamer.emit('status', { message: '开始解析数据…', step: 'parse' });
  }
  await sleep(800);
  const parsed = generateMockParsedData(userData);
  if (streamer) {
    streamer.emit('parsed', { data: parsed });
  }

  // Step 2: 生成图片提示词
  if (streamer) {
    streamer.emit('status', { message: '生成个性化配图…', step: 'image' });
  }
  await sleep(800);
  const imageResult = generateMockImageData(parsed);
  if (streamer) {
    streamer.emit('image', { data: imageResult });
  }

  // Step 3: 生成建议
  if (streamer) {
    streamer.emit('status', { message: '生成定制建议…', step: 'suggest' });
  }
  await sleep(800);
  const suggestions = generateMockSuggestions(parsed, userData);
  if (streamer) {
    streamer.emit('suggestions', { data: suggestions });
  }

  // Complete
  if (streamer) {
    streamer.emit('status', { message: '完成', step: 'done' });
    streamer.close();
  }

  return { parsed, image: imageResult, suggestions };
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Mock SSE Streamer - 模拟流式输出
 */
export class MockSSEStreamer {
  constructor(res) {
    this.res = res;
    this.closed = false;
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
  }

  emit(event, data) {
    if (this.closed) return;
    this.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.res.write('event: close\ndata: {}\n\n');
    this.res.end();
  }
}
