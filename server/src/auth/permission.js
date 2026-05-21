/**
 * 权限控制系统
 * 用户认证、角色定义、API 中间件
 */

import crypto from 'crypto';

/**
 * 角色权限定义
 */
export const ROLES = {
  ADMIN: {
    name: 'admin',
    description: '管理员 - 完全权限',
    permissions: ['*'],
  },
  DEVELOPER: {
    name: 'developer',
    description: '开发者 - 开发相关权限',
    permissions: [
      'memory:read', 'memory:write',
      'context:read', 'context:write',
      'tools:execute',
      'api:call',
    ],
  },
  VIEWER: {
    name: 'viewer',
    description: '访客 - 只读权限',
    permissions: [
      'memory:read',
      'context:read',
      'api:read',
    ],
  },
};

/**
 * 用户会话管理
 */
export class SessionManager {
  constructor(options = {}) {
    this.sessions = new Map();
    this.sessionTTL = options.sessionTTL || 24 * 60 * 60 * 1000; // 24 小时
    this.cleanupInterval = options.cleanupInterval || 60 * 60 * 1000; // 1 小时
    this.timer = null;
  }

  /**
   * 创建会话
   */
  createSession(userId, role = 'viewer') {
    const token = this.generateToken();
    const session = {
      token,
      userId,
      role,
      permissions: ROLES[role.toUpperCase()]?.permissions || [],
      createdAt: Date.now(),
      lastAccessed: Date.now(),
    };

    this.sessions.set(token, session);
    console.log(`🔑 会话已创建：${userId} (${role})`);
    
    return { token, userId, role };
  }

  /**
   * 验证会话
   */
  validateSession(token) {
    const session = this.sessions.get(token);
    
    if (!session) {
      return { valid: false, error: '会话不存在' };
    }

    // 检查过期
    if (Date.now() - session.createdAt > this.sessionTTL) {
      this.sessions.delete(token);
      return { valid: false, error: '会话已过期' };
    }

    // 更新最后访问时间
    session.lastAccessed = Date.now();

    return {
      valid: true,
      userId: session.userId,
      role: session.role,
      permissions: session.permissions,
    };
  }

  /**
   * 销毁会话
   */
  destroySession(token) {
    this.sessions.delete(token);
  }

  /**
   * 检查权限
   */
  checkPermission(token, requiredPermission) {
    const validation = this.validateSession(token);
    
    if (!validation.valid) {
      return false;
    }

    const { permissions } = validation;
    
    // 管理员拥有所有权限
    if (permissions.includes('*')) {
      return true;
    }

    return permissions.includes(requiredPermission);
  }

  /**
   * 生成令牌
   */
  generateToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * 清理过期会话
   */
  cleanup() {
    const now = Date.now();
    let cleaned = 0;

    for (const [token, session] of this.sessions) {
      if (now - session.lastAccessed > this.sessionTTL) {
        this.sessions.delete(token);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`🧹 清理过期会话：${cleaned} 个`);
    }
  }

  /**
   * 启动自动清理
   */
  startCleanup() {
    if (this.timer) return;
    this.timer = setInterval(() => this.cleanup(), this.cleanupInterval);
  }

  /**
   * 停止自动清理
   */
  stopCleanup() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /**
   * 获取活跃会话数
   */
  getActiveSessionCount() {
    return this.sessions.size;
  }
}

/**
 * 权限验证中间件
 */
export function authMiddleware(options = {}) {
  const { sessionManager, requiredPermission } = options;

  return async (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '') ||
                  req.query.token;

    if (!token) {
      return res.status(401).json({
        error: '未授权',
        message: '请提供有效的认证令牌',
      });
    }

    const validation = sessionManager.validateSession(token);
    
    if (!validation.valid) {
      return res.status(401).json({
        error: '认证失败',
        message: validation.error,
      });
    }

    if (requiredPermission && !sessionManager.checkPermission(token, requiredPermission)) {
      return res.status(403).json({
        error: '权限不足',
        message: `需要权限：${requiredPermission}`,
      });
    }

    // 附加用户信息到请求
    req.user = {
      userId: validation.userId,
      role: validation.role,
      permissions: validation.permissions,
    };

    next();
  };
}

/**
 * 创建会话管理器
 */
export function createSessionManager(options = {}) {
  const manager = new SessionManager(options);
  manager.startCleanup();
  return manager;
}
