/**
 * 统一工具调用框架
 * 支持工具注册、权限控制、使用日志、超时控制
 */

export class ToolManager {
  constructor(options = {}) {
    this.tools = new Map();
    this.usageLog = [];
    this.maxLogSize = options.maxLogSize || 1000;
    this.permissions = options.permissions || new Map();
  }

  /**
   * 注册工具
   */
  register(tool) {
    const toolDef = {
      name: tool.name,
      description: tool.description || '',
      execute: tool.execute,
      schema: tool.schema || {},
      permissions: tool.permissions || [],
      timeout: tool.timeout || 30000,
      dangerous: tool.dangerous || false,
      usageCount: 0,
      lastUsed: null,
      totalDuration: 0,
      ...tool.options,
    };

    this.tools.set(toolDef.name, toolDef);
    console.log(`🔧 工具已注册：${toolDef.name}`);
  }

  /**
   * 执行工具
   */
  async execute(toolName, params, options = {}) {
    const tool = this.tools.get(toolName);
    if (!tool) {
      throw new Error(`工具未找到：${toolName}`);
    }

    // 权限检查
    if (options.userId && !this.checkPermission(options.userId, toolName)) {
      throw new Error(`权限不足：${toolName}`);
    }

    // 危险工具需要确认
    if (tool.dangerous && options.requireConfirmation) {
      if (!options.confirmed) {
        throw new Error(`危险操作需要确认：${toolName}`);
      }
    }

    const startTime = Date.now();
    let result;
    let error = null;

    try {
      // 超时控制
      result = await Promise.race([
        tool.execute(params, options),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error(`工具超时：${toolName}`)), tool.timeout)
        ),
      ]);
    } catch (err) {
      error = err;
      throw err;
    } finally {
      const duration = Date.now() - startTime;
      
      // 记录使用日志
      this.logUsage({
        toolName,
        userId: options.userId,
        params: options.logParams !== false ? params : '[REDACTED]',
        result: options.logResult !== false ? result : '[REDACTED]',
        error: error?.message,
        duration,
        timestamp: Date.now(),
      });

      // 更新工具统计
      tool.usageCount++;
      tool.lastUsed = Date.now();
      tool.totalDuration += duration;
    }

    return result;
  }

  /**
   * 检查权限
   */
  checkPermission(userId, toolName) {
    const userPerms = this.permissions.get(userId);
    if (!userPerms) return true; // 无限制则允许
    
    return userPerms.allowedTools.includes(toolName) || 
           userPerms.allowedTools.includes('*');
  }

  /**
   * 设置用户权限
   */
  setPermissions(userId, permissions) {
    this.permissions.set(userId, permissions);
  }

  /**
   * 记录使用日志
   */
  logUsage(entry) {
    this.usageLog.push(entry);
    
    // 限制日志大小
    if (this.usageLog.length > this.maxLogSize) {
      this.usageLog = this.usageLog.slice(-this.maxLogSize);
    }
  }

  /**
   * 获取工具统计
   */
  getToolStats(toolName) {
    const tool = this.tools.get(toolName);
    if (!tool) return null;

    return {
      name: tool.name,
      description: tool.description,
      usageCount: tool.usageCount,
      lastUsed: tool.lastUsed,
      avgDuration: tool.usageCount > 0 
        ? Math.round(tool.totalDuration / tool.usageCount) 
        : 0,
      dangerous: tool.dangerous,
    };
  }

  /**
   * 获取所有工具列表
   */
  listTools() {
    return Array.from(this.tools.values()).map(t => ({
      name: t.name,
      description: t.description,
      schema: t.schema,
      dangerous: t.dangerous,
      usageCount: t.usageCount,
    }));
  }

  /**
   * 获取使用日志
   */
  getUsageLog(options = {}) {
    const { limit = 50, toolName, userId } = options;
    
    let log = [...this.usageLog];

    if (toolName) {
      log = log.filter(entry => entry.toolName === toolName);
    }

    if (userId) {
      log = log.filter(entry => entry.userId === userId);
    }

    return log.slice(-limit).reverse();
  }

  /**
   * 获取使用统计
   */
  getUsageStats() {
    const toolStats = {};
    
    for (const [name, tool] of this.tools) {
      toolStats[name] = {
        usageCount: tool.usageCount,
        avgDuration: tool.usageCount > 0 
          ? Math.round(tool.totalDuration / tool.usageCount) 
          : 0,
      };
    }

    return {
      totalCalls: this.usageLog.length,
      tools: toolStats,
      recentErrors: this.usageLog
        .filter(entry => entry.error)
        .slice(-10),
    };
  }

  /**
   * 清空日志
   */
  clearLog() {
    this.usageLog = [];
  }

  /**
   * 注销工具
   */
  unregister(toolName) {
    this.tools.delete(toolName);
    console.log(`🔧 工具已注销：${toolName}`);
  }
}

/**
 * 创建工具管理器
 */
export function createToolManager(options = {}) {
  return new ToolManager(options);
}
