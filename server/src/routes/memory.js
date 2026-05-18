/**
 * 记忆管理 API 路由
 */
import { Router } from 'express';
import { createMemoryStore } from '../memory/memoryStore.js';
import { createContextManager } from '../memory/contextManager.js';
import { createUserProfileManager } from '../memory/userProfile.js';
import { createAgentReflector } from '../memory/agentReflector.js';

export const memoryRouter = Router();

// 存储实例（生产环境应该用数据库）
const stores = new Map();

/**
 * 获取或创建用户记忆存储
 */
function getMemoryStore(userId = 'default') {
  if (!stores.has(userId)) {
    stores.set(userId, createMemoryStore({ userId }));
  }
  return stores.get(userId);
}

/**
 * GET /api/memory/stats
 * 获取记忆统计
 */
memoryRouter.get('/stats', (req, res) => {
  const userId = req.query.userId || 'default';
  const store = getMemoryStore(userId);
  
  res.json({
    success: true,
    data: store.getStats(),
  });
});

/**
 * GET /api/memory/context
 * 导出上下文
 */
memoryRouter.get('/context', (req, res) => {
  const userId = req.query.userId || 'default';
  const store = getMemoryStore(userId);
  
  const context = store.exportContext({
    includeShortTerm: true,
    includeLongTerm: true,
    shortTermLimit: parseInt(req.query.shortTermLimit) || 5,
    longTermLimit: parseInt(req.query.longTermLimit) || 10,
  });
  
  res.json({
    success: true,
    data: context,
  });
});

/**
 * POST /api/memory/add
 * 添加记忆
 */
memoryRouter.post('/add', async (req, res) => {
  try {
    const { userId = 'default', content, type = 'short_term', metadata = {} } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'content is required' });
    }
    
    const store = getMemoryStore(userId);
    
    let memory;
    if (type === 'long_term') {
      memory = await store.addLongTermMemory(content, metadata);
    } else {
      memory = await store.addShortTermMemory(content, metadata);
    }
    
    res.json({
      success: true,
      data: memory,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/memory/search
 * 搜索记忆
 */
memoryRouter.get('/search', (req, res) => {
  const { userId = 'default', query, limit = 10 } = req.query;
  
  if (!query) {
    return res.status(400).json({ error: 'query is required' });
  }
  
  const store = getMemoryStore(userId);
  const memories = store.getLongTermMemories(query, parseInt(limit));
  
  res.json({
    success: true,
    data: memories,
  });
});

/**
 * POST /api/memory/clear
 * 清空记忆
 */
memoryRouter.post('/clear', (req, res) => {
  const userId = req.query.userId || 'default';
  const store = getMemoryStore(userId);
  store.clear();
  
  res.json({
    success: true,
    message: 'Memory cleared',
  });
});

/**
 * GET /api/profile/summary
 * 获取用户画像摘要
 */
memoryRouter.get('/profile/summary', (req, res) => {
  const userId = req.query.userId || 'default';
  const profileManager = createUserProfileManager(userId);
  
  res.json({
    success: true,
    data: profileManager.getSummary(),
  });
});

/**
 * POST /api/profile/update
 * 更新用户画像
 */
memoryRouter.post('/profile/update', async (req, res) => {
  try {
    const { userId = 'default', userData } = req.body;
    
    if (!userData) {
      return res.status(400).json({ error: 'userData is required' });
    }
    
    const profileManager = createUserProfileManager(userId);
    const profile = await profileManager.extractProfile(userData);
    
    res.json({
      success: true,
      data: profile,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/reflection/summary
 * 获取反思总结
 */
memoryRouter.get('/reflection/summary', (req, res) => {
  const userId = req.query.userId || 'agent';
  const reflector = createAgentReflector({ userId });
  
  res.json({
    success: true,
    data: reflector.getLearningSummary(),
  });
});

/**
 * POST /api/reflection/log
 * 记录反思
 */
memoryRouter.post('/reflection/log', async (req, res) => {
  try {
    const { userId = 'agent', task, result, metadata } = req.body;
    
    if (!task || !result) {
      return res.status(400).json({ error: 'task and result are required' });
    }
    
    const reflector = createAgentReflector({ userId });
    const reflection = await reflector.reflectOnTask(task, result, metadata);
    
    res.json({
      success: true,
      data: reflection,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
