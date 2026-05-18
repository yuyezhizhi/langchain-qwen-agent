/**
 * 上下文管理器 - 管理对话上下文和 Token 限制
 */

import { createMemoryStore } from './memoryStore.js';

/**
 * 上下文窗口配置
 */
const CONTEXT_WINDOW_CONFIG = {
  maxTokens: 4096,           // 最大 Token 数
  systemPromptTokens: 200,   // 系统提示预留
  safetyMargin: 500,         // 安全边际
  maxMessages: 20,           // 最大消息数
};

/**
 * 估算 Token 数（简化版）
 */
function estimateTokens(text) {
  // 中文：1 个字 ≈ 1.5 tokens，英文：1 个单词 ≈ 1.3 tokens
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
  return Math.floor(chineseChars * 1.5 + englishWords * 1.3 + text.length * 0.2);
}

export class ContextManager {
  constructor(options = {}) {
    this.userId = options.userId || 'default';
    this.memoryStore = createMemoryStore({
      userId: this.userId,
      ...options.memoryOptions,
    });
    this.messages = [];
    this.systemPrompt = options.systemPrompt || '';
    this.config = { ...CONTEXT_WINDOW_CONFIG, ...options.config };
  }

  /**
   * 添加消息到上下文
   */
  async addMessage(role, content, metadata = {}) {
    const message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      role, // 'user' | 'assistant' | 'system'
      content,
      timestamp: Date.now(),
      tokenCount: estimateTokens(content),
      metadata,
    };

    this.messages.push(message);

    // 记录到记忆系统
    if (role === 'user') {
      await this.memoryStore.addShortTermMemory(content, {
        importance: metadata.importance || 5,
        tags: metadata.tags || [],
        context: { role: 'user_message' },
      });
    } else if (role === 'assistant') {
      // 重要回复转为长期记忆
      if (metadata.importance >= 7) {
        await this.memoryStore.addLongTermMemory(content, {
          importance: metadata.importance,
          tags: metadata.tags || [],
          context: { role: 'assistant_response' },
        });
      }
    }

    // 检查是否超出上下文窗口
    this.truncateIfNeeded();

    return message;
  }

  /**
   * 截断消息以适应上下文窗口
   */
  truncateIfNeeded() {
    let totalTokens = this.systemPrompt ? estimateTokens(this.systemPrompt) : 0;

    // 计算当前 Token 总数
    for (const msg of this.messages) {
      totalTokens += msg.tokenCount;
    }

    const maxAllowedTokens = this.config.maxTokens - 
                            this.config.systemPromptTokens - 
                            this.config.safetyMargin;

    // 如果超出限制，删除最早的消息
    while (totalTokens > maxAllowedTokens && this.messages.length > 0) {
      const removed = this.messages.shift();
      totalTokens -= removed.tokenCount;
    }

    // 限制消息数量
    if (this.messages.length > this.config.maxMessages) {
      this.messages = this.messages.slice(-this.config.maxMessages);
    }
  }

  /**
   * 获取格式化的上下文消息
   */
  getMessages(options = {}) {
    const {
      includeSystem = true,
      includeMemories = true,
      format = 'langchain', // 'langchain' | 'plain'
    } = options;

    const messages = [];

    // 系统提示
    if (includeSystem && this.systemPrompt) {
      messages.push({
        role: 'system',
        content: this.systemPrompt,
      });
    }

    // 相关记忆
    if (includeMemories) {
      const memoryContext = this.memoryStore.exportContext({
        shortTermLimit: 3,
        longTermLimit: 5,
      });

      if (memoryContext.shortTermMemories.length > 0 || 
          memoryContext.longTermMemories.length > 0) {
        
        const memoryText = this.formatMemories(memoryContext);
        messages.push({
          role: 'system',
          content: memoryText,
        });
      }
    }

    // 对话历史
    for (const msg of this.messages) {
      if (format === 'langchain') {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      } else {
        messages.push(`${msg.role}: ${msg.content}`);
      }
    }

    return messages;
  }

  /**
   * 格式化记忆为上下文文本
   */
  formatMemories(memoryContext) {
    const lines = ['【用户记忆】'];

    if (memoryContext.shortTermMemories.length > 0) {
      lines.push('\n## 近期对话');
      for (const mem of memoryContext.shortTermMemories) {
        lines.push(`- ${mem.content}`);
      }
    }

    if (memoryContext.longTermMemories.length > 0) {
      lines.push('\n## 用户信息');
      const userInfo = new Map();
      for (const mem of memoryContext.longTermMemories) {
        for (const tag of mem.tags) {
          if (!userInfo.has(tag)) {
            userInfo.set(tag, []);
          }
          userInfo.get(tag).push(mem.content);
        }
      }

      for (const [tag, contents] of userInfo.entries()) {
        lines.push(`### ${tag}`);
        lines.push(`  ${contents.slice(0, 2).join('；')}`);
      }
    }

    return lines.join('\n');
  }

  /**
   * 获取当前 Token 使用情况
   */
  getTokenUsage() {
    const totalTokens = this.messages.reduce((sum, msg) => sum + msg.tokenCount, 0);
    const systemTokens = this.systemPrompt ? estimateTokens(this.systemPrompt) : 0;
    
    return {
      currentTokens: totalTokens + systemTokens,
      maxTokens: this.config.maxTokens,
      usagePercent: ((totalTokens + systemTokens) / this.config.maxTokens * 100).toFixed(1),
      messageCount: this.messages.length,
      maxMessages: this.config.maxMessages,
    };
  }

  /**
   * 获取记忆统计
   */
  getMemoryStats() {
    return this.memoryStore.getStats();
  }

  /**
   * 更新系统提示
   */
  updateSystemPrompt(prompt) {
    this.systemPrompt = prompt;
  }

  /**
   * 清空对话历史（保留记忆）
   */
  clearHistory() {
    this.messages = [];
  }

  /**
   * 导出完整上下文
   */
  exportFullContext() {
    return {
      userId: this.userId,
      timestamp: Date.now(),
      systemPrompt: this.systemPrompt,
      messages: this.messages,
      memoryContext: this.memoryStore.exportContext(),
      tokenUsage: this.getTokenUsage(),
    };
  }
}

/**
 * 创建上下文管理器
 */
export function createContextManager(options = {}) {
  return new ContextManager(options);
}
