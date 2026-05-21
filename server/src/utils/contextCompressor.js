/**
 * 上下文压缩管理器
 * 智能压缩对话上下文，优化 Token 使用
 */

export class ContextCompressor {
  constructor(options = {}) {
    this.maxTokens = options.maxTokens || 4096;
    this.safetyMargin = options.safetyMargin || 500;
    this.compressionThreshold = options.compressionThreshold || 0.7;
  }

  /**
   * 估算 Token 数量
   */
  estimateTokens(text) {
    if (!text) return 0;
    
    const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
    const otherChars = text.length - chineseChars - englishWords;
    
    return Math.floor(
      chineseChars * 1.5 + 
      englishWords * 1.3 + 
      otherChars * 0.5
    );
  }

  /**
   * 智能压缩上下文
   */
  compress(messages, options = {}) {
    const {
      systemPrompt = '',
      priorityMessages = [],
      compressStrategy = 'summary',
    } = options;

    const systemTokens = this.estimateTokens(systemPrompt);
    const maxAllowed = this.maxTokens - this.safetyMargin - systemTokens;

    // 计算当前 Token 总数
    let totalTokens = systemTokens;
    const messageWithTokens = messages.map(msg => {
      const tokens = this.estimateTokens(msg.content);
      totalTokens += tokens;
      return { ...msg, tokens };
    });

    // 如果未超过阈值，直接返回
    if (totalTokens <= maxAllowed * (1 - this.compressionThreshold)) {
      return { messages: messageWithTokens, totalTokens, compressed: false };
    }

    // 需要压缩
    const compressed = this.applyCompression(messageWithTokens, maxAllowed, {
      strategy: compressStrategy,
      priorityMessages,
    });

    return {
      messages: compressed,
      totalTokens: compressed.reduce((sum, m) => sum + m.tokens, 0) + systemTokens,
      compressed: true,
    };
  }

  /**
   * 应用压缩策略
   */
  applyCompression(messages, maxTokens, options) {
    const { strategy, priorityMessages } = options;

    // 标记优先级消息
    const priorityIds = new Set(priorityMessages.map(m => m.id));
    
    // 按时间排序
    const sorted = [...messages].sort((a, b) => a.timestamp - b.timestamp);

    // 分离优先级和普通消息
    const priority = sorted.filter(m => priorityIds.has(m.id));
    const normal = sorted.filter(m => !priorityIds.has(m.id));

    let result = [...priority];
    let usedTokens = result.reduce((sum, m) => sum + m.tokens, 0);

    // 添加普通消息直到达到限制
    for (const msg of normal.reverse()) {
      if (usedTokens + msg.tokens <= maxTokens) {
        result.unshift(msg);
        usedTokens += msg.tokens;
      } else {
        // 尝试压缩而不是丢弃
        if (strategy === 'summary') {
          const compressed = this.summarizeMessage(msg);
          if (usedTokens + compressed.tokens <= maxTokens) {
            result.unshift(compressed);
            usedTokens += compressed.tokens;
          }
        }
        break;
      }
    }

    return result.sort((a, b) => a.timestamp - b.timestamp);
  }

  /**
   * 摘要单条消息
   */
  summarizeMessage(msg) {
    const content = msg.content;
    const lines = content.split('\n');
    
    // 保留首尾各 2 行
    const summary = [
      ...lines.slice(0, 2),
      '...(省略中间内容)...',
      ...lines.slice(-2),
    ].join('\n');

    return {
      ...msg,
      content: summary,
      tokens: this.estimateTokens(summary),
      compressed: true,
    };
  }

  /**
   * 裁剪工具输出
   */
  trimToolOutput(output, maxLength = 2000) {
    if (output.length <= maxLength) return output;

    const lines = output.split('\n');
    const result = [];
    let currentLength = 0;

    // 保留开头
    for (const line of lines) {
      if (currentLength + line.length <= maxLength / 2) {
        result.push(line);
        currentLength += line.length + 1;
      } else {
        break;
      }
    }

    result.push(`...(省略 ${lines.length - result.length} 行)...`);

    // 保留结尾
    const endingLines = [];
    let endingLength = 0;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (endingLength + lines[i].length <= maxLength / 2) {
        endingLines.unshift(lines[i]);
        endingLength += lines[i].length + 1;
      } else {
        break;
      }
    }

    result.push(...endingLines);

    return result.join('\n');
  }

  /**
   * 构建代码依赖上下文
   */
  buildCodeContext(files, options = {}) {
    const { maxFiles = 10, maxTokensPerFile = 1000 } = options;
    
    // 按相关性排序（简化：按修改时间）
    const sorted = files
      .sort((a, b) => (b.modifiedAt || 0) - (a.modifiedAt || 0))
      .slice(0, maxFiles);

    const context = [];
    let totalTokens = 0;

    for (const file of sorted) {
      const content = file.content || '';
      const tokens = this.estimateTokens(content);
      
      if (totalTokens + tokens <= this.maxTokens) {
        context.push({
          path: file.path,
          content: tokens > maxTokensPerFile 
            ? content.substring(0, maxTokensPerFile * 2) + '\n...(truncated)...'
            : content,
          tokens: Math.min(tokens, maxTokensPerFile),
        });
        totalTokens += Math.min(tokens, maxTokensPerFile);
      }
    }

    return { files: context, totalTokens };
  }

  /**
   * 获取上下文使用统计
   */
  getUsageStats(messages, systemPrompt = '') {
    const systemTokens = this.estimateTokens(systemPrompt);
    const messageTokens = messages.map(m => ({
      id: m.id,
      role: m.role,
      tokens: this.estimateTokens(m.content),
    }));

    const totalTokens = systemTokens + messageTokens.reduce((sum, m) => sum + m.tokens, 0);
    const usagePercent = (totalTokens / this.maxTokens * 100).toFixed(1);

    return {
      systemTokens,
      messageCount: messages.length,
      totalTokens,
      maxTokens: this.maxTokens,
      usagePercent: `${usagePercent}%`,
      messages: messageTokens,
    };
  }
}

/**
 * 创建上下文压缩器
 */
export function createContextCompressor(options = {}) {
  return new ContextCompressor(options);
}
