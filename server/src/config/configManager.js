/**
 * 分层配置管理系统
 * 支持全局配置、项目配置、环境配置、默认值
 */

import fs from 'fs/promises';
import path from 'path';

export class ConfigManager {
  constructor(options = {}) {
    this.globalConfigPath = options.globalConfigPath || path.join(process.env.HOME || '.', '.agent', 'config.json');
    this.projectConfigPath = options.projectConfigPath || './.agent/config.json';
    this.envPrefix = options.envPrefix || 'AGENT_';
    this.configs = new Map();
    this.schema = options.schema || {};
    this._loaded = false;
  }

  /**
   * 加载所有配置
   */
  async load() {
    if (this._loaded) return;

    // 1. 加载全局配置
    const globalConfig = await this.loadFile(this.globalConfigPath);
    
    // 2. 加载项目配置
    const projectConfig = await this.loadFile(this.projectConfigPath);
    
    // 3. 加载环境变量
    const envConfig = this.loadEnvVars();
    
    // 4. 合并配置（优先级：环境变量 > 项目配置 > 全局配置 > 默认值）
    this.configs = new Map([
      ...Object.entries(globalConfig || {}),
      ...Object.entries(projectConfig || {}),
      ...Object.entries(envConfig),
    ]);

    // 5. 应用默认值
    this.applyDefaults();
    
    // 6. 验证配置
    this.validate();

    this._loaded = true;
    console.log('📋 配置已加载');
  }

  /**
   * 加载 JSON 配置文件
   */
  async loadFile(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content);
    } catch (err) {
      return {};
    }
  }

  /**
   * 加载环境变量
   */
  loadEnvVars() {
    const config = {};
    
    for (const [key, value] of Object.entries(process.env)) {
      if (key.startsWith(this.envPrefix)) {
        const configKey = key
          .substring(this.envPrefix.length)
          .toLowerCase()
          .replace(/_/g, '.');
        
        // 尝试解析 JSON 值
        try {
          config[configKey] = JSON.parse(value);
        } catch {
          config[configKey] = value;
        }
      }
    }

    return config;
  }

  /**
   * 应用默认值
   */
  applyDefaults() {
    for (const [key, schema] of Object.entries(this.schema)) {
      if (!this.configs.has(key) && schema.default !== undefined) {
        this.configs.set(key, schema.default);
      }
    }
  }

  /**
   * 验证配置
   */
  validate() {
    const errors = [];

    for (const [key, schema] of Object.entries(this.schema)) {
      const value = this.configs.get(key);
      
      // 必需字段检查
      if (schema.required && value === undefined) {
        errors.push(`配置项 "${key}" 是必需的`);
        continue;
      }

      // 类型检查
      if (value !== undefined && schema.type) {
        const actualType = typeof value;
        if (actualType !== schema.type) {
          errors.push(`配置项 "${key}" 类型错误：期望 ${schema.type}，实际 ${actualType}`);
        }
      }

      // 范围检查
      if (value !== undefined && schema.range) {
        if (value < schema.range.min || value > schema.range.max) {
          errors.push(`配置项 "${key}" 超出范围：${schema.range.min}-${schema.range.max}`);
        }
      }

      // 枚举检查
      if (value !== undefined && schema.enum) {
        if (!schema.enum.includes(value)) {
          errors.push(`配置项 "${key}" 无效值：${value}，允许：${schema.enum.join(', ')}`);
        }
      }
    }

    if (errors.length > 0) {
      throw new Error(`配置验证失败：\n${errors.join('\n')}`);
    }
  }

  /**
   * 获取配置值
   */
  get(key, defaultValue = undefined) {
    if (this.configs.has(key)) {
      return this.configs.get(key);
    }
    
    // 从 schema 获取默认值
    if (this.schema[key]?.default !== undefined) {
      return this.schema[key].default;
    }
    
    return defaultValue;
  }

  /**
   * 设置配置值
   */
  set(key, value) {
    this.configs.set(key, value);
  }

  /**
   * 获取嵌套配置
   */
  getNested(path) {
    const keys = path.split('.');
    let value = this.configs;
    
    for (const key of keys) {
      if (value instanceof Map) {
        value = value.get(key);
      } else if (typeof value === 'object' && value !== null) {
        value = value[key];
      } else {
        return undefined;
      }
      
      if (value === undefined) return undefined;
    }

    return value;
  }

  /**
   * 获取所有配置
   */
  getAll() {
    return Object.fromEntries(this.configs);
  }

  /**
   * 获取配置摘要
   */
  getSummary() {
    const summary = {};
    
    for (const [key, value] of this.configs) {
      // 隐藏敏感信息
      if (key.includes('key') || key.includes('secret') || key.includes('password')) {
        summary[key] = value ? '***' : undefined;
      } else {
        summary[key] = value;
      }
    }

    return summary;
  }

  /**
   * 保存配置到文件
   */
  async save(filePath = this.projectConfigPath) {
    const config = Object.fromEntries(this.configs);
    
    // 移除敏感信息
    for (const key of Object.keys(config)) {
      if (key.includes('key') || key.includes('secret') || key.includes('password')) {
        delete config[key];
      }
    }

    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(config, null, 2));
    
    console.log(`💾 配置已保存到：${filePath}`);
  }

  /**
   * 重置配置
   */
  reset() {
    this.configs.clear();
    this._loaded = false;
  }
}

/**
 * 创建配置管理器
 */
export async function createConfigManager(options = {}) {
  const manager = new ConfigManager(options);
  await manager.load();
  return manager;
}

/**
 * 默认配置 schema
 */
export const defaultSchema = {
  'server.port': {
    type: 'number',
    default: 3000,
    range: { min: 1, max: 65535 },
  },
  'server.host': {
    type: 'string',
    default: 'localhost',
  },
  'memory.autoSaveInterval': {
    type: 'number',
    default: 60000,
    range: { min: 10000, max: 300000 },
  },
  'memory.maxShortTermSize': {
    type: 'number',
    default: 10,
    range: { min: 1, max: 100 },
  },
  'memory.maxLongTermSize': {
    type: 'number',
    default: 1000,
    range: { min: 100, max: 10000 },
  },
  'context.maxTokens': {
    type: 'number',
    default: 4096,
    range: { min: 1024, max: 32768 },
  },
  'retry.maxRetries': {
    type: 'number',
    default: 3,
    range: { min: 0, max: 10 },
  },
  'retry.baseDelay': {
    type: 'number',
    default: 1000,
    range: { min: 100, max: 10000 },
  },
  'logging.level': {
    type: 'string',
    default: 'info',
    enum: ['debug', 'info', 'warn', 'error'],
  },
  'logging.enabled': {
    type: 'boolean',
    default: true,
  },
};
