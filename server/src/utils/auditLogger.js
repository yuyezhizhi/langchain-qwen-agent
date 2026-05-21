/**
 * 审计日志系统
 * 记录操作日志、API 调用、性能指标
 */

import fs from 'fs/promises';
import path from 'path';

export class AuditLogger {
  constructor(options = {}) {
    this.logPath = options.logPath || './.agent/logs';
    this.maxFileSize = options.maxFileSize || 10 * 1024 * 1024; // 10MB
    this.retentionDays = options.retentionDays || 30;
    this.buffer = [];
    this.flushInterval = options.flushInterval || 5000;
    this.flushTimer = null;
  }

  /**
   * 初始化
   */
  async init() {
    await fs.mkdir(this.logPath, { recursive: true });
    this.startAutoFlush();
    console.log(`📝 审计日志已初始化：${this.logPath}`);
  }

  /**
   * 记录事件
   */
  log(event, data = {}) {
    const entry = {
      timestamp: Date.now(),
      event,
      userId: data.userId || 'anonymous',
      action: data.action,
      resource: data.resource,
      result: data.result,
      duration: data.duration,
      ip: data.ip,
      userAgent: data.userAgent,
      metadata: data.metadata,
    };

    // 过滤敏感信息
    entry.metadata = this.sanitizeMetadata(entry.metadata);

    this.buffer.push(entry);

    // 如果缓冲区满了，立即刷新
    if (this.buffer.length >= 100) {
      this.flush();
    }
  }

  /**
   * 记录 API 调用
   */
  logApiCall(data) {
    this.log('api_call', {
      action: `${data.method} ${data.path}`,
      resource: data.path,
      result: data.status,
      duration: data.duration,
      userId: data.userId,
      ip: data.ip,
      metadata: {
        requestBody: data.requestSize,
        responseBody: data.responseSize,
        error: data.error,
      },
    });
  }

  /**
   * 记录工具调用
   */
  logToolCall(data) {
    this.log('tool_call', {
      action: data.toolName,
      resource: 'tools',
      result: data.success ? 'success' : 'error',
      duration: data.duration,
      userId: data.userId,
      metadata: {
        params: data.params,
        error: data.error,
      },
    });
  }

  /**
   * 记录记忆操作
  */
  logMemoryOperation(data) {
    this.log('memory_operation', {
      action: data.operation,
      resource: 'memory',
      result: data.success ? 'success' : 'error',
      duration: data.duration,
      userId: data.userId,
      metadata: {
        memoryType: data.memoryType,
        count: data.count,
      },
    });
  }

  /**
   * 过滤敏感信息
   */
  sanitizeMetadata(metadata) {
    if (!metadata) return undefined;

    const sensitiveKeys = ['password', 'secret', 'key', 'token', 'authorization'];
    const sanitized = { ...metadata };

    for (const key of Object.keys(sanitized)) {
      if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk))) {
        sanitized[key] = '[REDACTED]';
      }
    }

    return sanitized;
  }

  /**
   * 刷新缓冲区到文件
   */
  async flush() {
    if (this.buffer.length === 0) return;

    const entries = [...this.buffer];
    this.buffer = [];

    const date = new Date().toISOString().split('T')[0];
    const filePath = path.join(this.logPath, `audit-${date}.jsonl`);

    try {
      const lines = entries.map(e => JSON.stringify(e)).join('\n');
      await fs.appendFile(filePath, lines + '\n');

      // 检查文件大小
      const stat = await fs.stat(filePath);
      if (stat.size > this.maxFileSize) {
        await this.rotateLog(filePath);
      }
    } catch (err) {
      console.error('刷新日志失败:', err);
    }
  }

  /**
   * 轮转日志文件
   */
  async rotateLog(filePath) {
    const timestamp = Date.now();
    const rotatedPath = `${filePath}.${timestamp}.bak`;
    await fs.rename(filePath, rotatedPath);
    console.log(`📝 日志已轮转：${rotatedPath}`);
  }

  /**
   * 启动自动刷新
   */
  startAutoFlush() {
    if (this.flushTimer) return;
    this.flushTimer = setInterval(() => this.flush(), this.flushInterval);
  }

  /**
   * 停止自动刷新
   */
  stopAutoFlush() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
  }

  /**
   * 查询日志
   */
  async query(options = {}) {
    const {
      event,
      userId,
      startDate,
      endDate,
      limit = 100,
    } = options;

    const results = [];
    const logDir = await fs.readdir(this.logPath);
    const logFiles = logDir.filter(f => f.startsWith('audit-') && f.endsWith('.jsonl'));

    for (const file of logFiles.sort().reverse()) {
      const filePath = path.join(this.logPath, file);
      const content = await fs.readFile(filePath, 'utf-8');
      const lines = content.trim().split('\n');

      for (const line of lines) {
        try {
          const entry = JSON.parse(line);

          // 过滤
          if (event && entry.event !== event) continue;
          if (userId && entry.userId !== userId) continue;
          if (startDate && entry.timestamp < startDate) continue;
          if (endDate && entry.timestamp > endDate) continue;

          results.push(entry);

          if (results.length >= limit) {
            return results;
          }
        } catch (err) {
          // 跳过无效行
        }
      }
    }

    return results;
  }

  /**
   * 获取统计信息
  */
  async getStats(options = {}) {
    const { days = 7 } = options;
    const startDate = Date.now() - days * 24 * 60 * 60 * 1000;

    const logs = await this.query({ startDate });

    const stats = {
      totalEvents: logs.length,
      byEvent: {},
      byUser: {},
      avgDuration: 0,
      errorCount: 0,
    };

    let totalDuration = 0;
    let durationCount = 0;

    for (const log of logs) {
      // 按事件类型统计
      stats.byEvent[log.event] = (stats.byEvent[log.event] || 0) + 1;

      // 按用户统计
      stats.byUser[log.userId] = (stats.byUser[log.userId] || 0) + 1;

      // 平均时长
      if (log.duration) {
        totalDuration += log.duration;
        durationCount++;
      }

      // 错误计数
      if (log.result === 'error') {
        stats.errorCount++;
      }
    }

    stats.avgDuration = durationCount > 0 ? Math.round(totalDuration / durationCount) : 0;

    return stats;
  }

  /**
   * 清理过期日志
   */
  async cleanup() {
    const cutoffDate = Date.now() - this.retentionDays * 24 * 60 * 60 * 1000;
    const logDir = await fs.readdir(this.logPath);
    let cleaned = 0;

    for (const file of logDir) {
      const filePath = path.join(this.logPath, file);
      const stat = await fs.stat(filePath);

      if (stat.mtimeMs < cutoffDate) {
        await fs.unlink(filePath);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`🧹 清理过期日志：${cleaned} 个文件`);
    }

    return cleaned;
  }

  /**
   * 关闭日志系统
   */
  async close() {
    this.stopAutoFlush();
    await this.flush();
    console.log('📝 审计日志已关闭');
  }
}

/**
 * 创建审计日志实例
 */
export async function createAuditLogger(options = {}) {
  const logger = new AuditLogger(options);
  await logger.init();
  return logger;
}
