/**
 * 审计日志 API 路由
 */
import { Router } from 'express';

export const auditRouter = Router();

// 存储审计日志实例（由主应用注入）
let auditLogger = null;

/**
 * 设置审计日志实例
 */
export function setAuditLogger(logger) {
  auditLogger = logger;
}

/**
 * GET /api/audit/stats
 * 获取审计统计
 */
auditRouter.get('/stats', async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const stats = await auditLogger.getStats({ days: parseInt(days) });
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/audit/query
 * 查询审计日志
 */
auditRouter.get('/query', async (req, res) => {
  try {
    const { event, userId, startDate, endDate, limit = 100 } = req.query;
    const logs = await auditLogger.query({
      event,
      userId,
      startDate: startDate ? parseInt(startDate) : undefined,
      endDate: endDate ? parseInt(endDate) : undefined,
      limit: parseInt(limit),
    });
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/audit/log
 * 记录审计日志
 */
auditRouter.post('/log', (req, res) => {
  const { event, data } = req.body;
  
  if (!event) {
    return res.status(400).json({ error: 'event is required' });
  }

  auditLogger.log(event, data);
  res.json({ success: true });
});

/**
 * POST /api/audit/cleanup
 * 清理过期日志
 */
auditRouter.post('/cleanup', async (req, res) => {
  try {
    const cleaned = await auditLogger.cleanup();
    res.json({ success: true, data: { cleaned } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
