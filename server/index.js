import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { parseRouter } from './src/routes/parse.js';
import { generateImageRouter } from './src/routes/generateImage.js';
import { suggestRouter } from './src/routes/suggest.js';
import { streamRouter } from './src/routes/stream.js';
import { mockRouter } from './src/routes/mock.js';
import { memoryRouter } from './src/routes/memory.js';
import { auditRouter, setAuditLogger } from './src/routes/audit.js';
import { createPersistentMemoryStore } from './src/memory/persistentMemoryStore.js';
import { createConfigManager, defaultSchema } from './src/config/configManager.js';
import { createToolManager } from './src/tools/toolManager.js';
import { createSkillManager } from './src/plugins/skillManager.js';
import { createAuditLogger } from './src/utils/auditLogger.js';
import { createSessionManager, authMiddleware } from './src/auth/permission.js';

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10mb' }));

// 请求日志中间件
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (global.auditLogger) {
      global.auditLogger.logApiCall({
        method: req.method,
        path: req.path,
        status: res.statusCode,
        duration,
        ip: req.ip,
      });
    }
  });
  next();
});

// 初始化增强功能
async function initializeEnhancements() {
  try {
    // 1. 配置管理
    global.configManager = await createConfigManager({ schema: defaultSchema });
    console.log('✅ 配置管理系统已就绪');

    // 2. 持久化记忆
    global.memoryStore = await createPersistentMemoryStore({
      autoSaveInterval: global.configManager.get('memory.autoSaveInterval', 60000),
    });
    console.log('✅ 持久化记忆已就绪');

    // 3. 工具管理
    global.toolManager = createToolManager();
    console.log('✅ 工具管理框架已就绪');

    // 4. 技能系统
    try {
      global.skillManager = await createSkillManager();
      console.log('✅ 技能系统已就绪');
    } catch (err) {
      console.log('⚠️ 技能系统初始化失败（可选）:', err.message);
    }

    // 5. 审计日志
    global.auditLogger = await createAuditLogger();
    setAuditLogger(global.auditLogger);
    console.log('✅ 审计日志已就绪');

    // 6. 权限控制
    global.sessionManager = createSessionManager();
    console.log('✅ 权限控制已就绪');

  } catch (err) {
    console.error('增强功能初始化失败:', err);
  }
}

// 初始化
await initializeEnhancements();

// 路由
app.use('/api', parseRouter);
app.use('/api', generateImageRouter);
app.use('/api', suggestRouter);
app.use('/api', streamRouter);
app.use('/api/mock', mockRouter);
app.use('/api/memory', memoryRouter);
app.use('/api/audit', auditRouter);

// 健康检查
app.get('/health', (_req, res) => res.json({ 
  status: 'ok',
  enhancements: {
    config: !!global.configManager,
    memory: !!global.memoryStore,
    tools: !!global.toolManager,
    skills: !!global.skillManager,
    audit: !!global.auditLogger,
    auth: !!global.sessionManager,
  }
}));

// 优雅关闭
process.on('SIGTERM', async () => {
  console.log('🛑 正在关闭服务...');
  if (global.auditLogger) await global.auditLogger.close();
  if (global.memoryStore) global.memoryStore.stopAutoSave();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Mock mode: http://localhost:${PORT}/api/mock/health`);
  console.log(`🧠 Memory: http://localhost:${PORT}/api/memory/stats`);
  console.log(`📝 Audit: http://localhost:${PORT}/api/audit/stats`);
});
