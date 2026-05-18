/**
 * 记忆存储接口 - 统一管理短期记忆和长期记忆
 */

/**
 * @typedef {Object} Memory
 * @property {string} id - 记忆唯一标识
 * @property {string} type - 记忆类型：short_term | long_term
 * @property {string} content - 记忆内容
 * @property {number} createdAt - 创建时间戳
 * @property {number} accessCount - 访问次数
 * @property {number} importance - 重要程度 (1-10)
 * @property {string[]} tags - 标签
 * @property {string} userId - 用户 ID
 */

export class MemoryStore {
  constructor(options = {}) {
    this.shortTermMemories = new Map();
    this.longTermMemories = new Map();
    this.maxShortTermSize = options.maxShortTermSize || 10;
    this.maxLongTermSize = options.maxLongTermSize || 1000;
    this.importanceThreshold = options.importanceThreshold || 7;
    this.userId = options.userId || 'default';
  }

  /**
   * 添加短期记忆
   */
  async addShortTermMemory(content, metadata = {}) {
    const memory = {
      id: this.generateId(),
      type: 'short_term',
      content,
      createdAt: Date.now(),
      accessCount: 0,
      importance: metadata.importance || 5,
      tags: metadata.tags || [],
      userId: this.userId,
      context: metadata.context || {},
    };

    this.shortTermMemories.set(memory.id, memory);

    // 如果短期记忆过多，触发 Consolidation
    if (this.shortTermMemories.size > this.maxShortTermSize) {
      await this.consolidateMemories();
    }

    return memory;
  }

  /**
   * 获取短期记忆
   */
  getShortTermMemories(limit = 5) {
    return Array.from(this.shortTermMemories.values())
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit);
  }

  /**
   * 添加长期记忆
   */
  async addLongTermMemory(content, metadata = {}) {
    const memory = {
      id: this.generateId(),
      type: 'long_term',
      content,
      createdAt: Date.now(),
      accessCount: 0,
      importance: metadata.importance || 7,
      tags: metadata.tags || [],
      userId: this.userId,
      embeddings: metadata.embeddings || null,
    };

    this.longTermMemories.set(memory.id, memory);

    // 如果长期记忆过多，触发遗忘机制
    if (this.longTermMemories.size > this.maxLongTermSize) {
      await this.forgetMemories();
    }

    return memory;
  }

  /**
   * 获取长期记忆（支持语义搜索）
   */
  getLongTermMemories(query = null, limit = 10) {
    let memories = Array.from(this.longTermMemories.values());

    // 如果有查询，进行相似度排序（简化版：基于标签匹配）
    if (query) {
      memories = this.semanticSearch(query, memories);
    }

    return memories
      .sort((a, b) => {
        // 按重要度和访问次数综合排序
        const scoreA = a.importance * 0.7 + a.accessCount * 0.3;
        const scoreB = b.importance * 0.7 + b.accessCount * 0.3;
        return scoreB - scoreA;
      })
      .slice(0, limit);
  }

  /**
   * 记忆巩固：将重要的短期记忆转为长期记忆
   */
  async consolidateMemories() {
    const memoriesToConsolidate = Array.from(this.shortTermMemories.values())
      .filter(m => m.importance >= this.importanceThreshold);

    for (const memory of memoriesToConsolidate) {
      // 转为长期记忆
      await this.addLongTermMemory(memory.content, {
        importance: memory.importance,
        tags: memory.tags,
        context: memory.context,
      });

      // 从短期记忆中删除
      this.shortTermMemories.delete(memory.id);
    }

    // 删除不重要的短期记忆
    const memoriesToDelete = Array.from(this.shortTermMemories.values())
      .filter(m => m.importance < this.importanceThreshold);

    for (const memory of memoriesToDelete) {
      this.shortTermMemories.delete(memory.id);
    }
  }

  /**
   * 遗忘机制：删除不重要的长期记忆
   */
  async forgetMemories() {
    const memories = Array.from(this.longTermMemories.values())
      .sort((a, b) => {
        // 计算记忆强度：重要性 * 0.6 + 访问频率 * 0.4
        const age = Date.now() - a.createdAt;
        const ageB = Date.now() - b.createdAt;
        const scoreA = a.importance * 0.6 + a.accessCount * 0.4 - age / 86400000;
        const scoreB = b.importance * 0.6 + b.accessCount * 0.4 - ageB / 86400000;
        return scoreA - scoreB;
      });

    // 删除最不重要的 10%
    const deleteCount = Math.floor(this.longTermMemories.size * 0.1);
    for (let i = 0; i < deleteCount; i++) {
      this.longTermMemories.delete(memories[i].id);
    }
  }

  /**
   * 语义搜索（简化版：基于关键词和标签匹配）
   */
  semanticSearch(query, memories) {
    const queryKeywords = query.toLowerCase().split(/\s+/);

    return memories
      .map(memory => {
        let score = 0;

        // 内容匹配
        const contentLower = memory.content.toLowerCase();
        for (const keyword of queryKeywords) {
          if (contentLower.includes(keyword)) {
            score += 2;
          }
        }

        // 标签匹配
        for (const tag of memory.tags) {
          if (queryKeywords.some(k => tag.toLowerCase().includes(k))) {
            score += 3;
          }
        }

        return { memory, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.memory);
  }

  /**
   * 更新记忆访问次数
   */
  async accessMemory(memoryId) {
    const memory = this.shortTermMemories.get(memoryId) || 
                   this.longTermMemories.get(memoryId);
    
    if (memory) {
      memory.accessCount++;
      
      // 如果是长期记忆，提升重要性
      if (memory.type === 'long_term' && memory.importance < 10) {
        memory.importance = Math.min(10, memory.importance + 0.1);
      }
    }
  }

  /**
   * 导出记忆为上下文
   */
  exportContext(options = {}) {
    const {
      includeShortTerm = true,
      includeLongTerm = true,
      shortTermLimit = 5,
      longTermLimit = 10,
      query = null,
    } = options;

    const context = {
      userId: this.userId,
      timestamp: Date.now(),
      shortTermMemories: [],
      longTermMemories: [],
      summary: '',
    };

    if (includeShortTerm) {
      context.shortTermMemories = this.getShortTermMemories(shortTermLimit);
    }

    if (includeLongTerm) {
      context.longTermMemories = this.getLongTermMemories(query, longTermLimit);
    }

    // 生成摘要
    context.summary = this.generateSummary(context);

    return context;
  }

  /**
   * 生成记忆摘要
   */
  generateSummary(context) {
    const allMemories = [
      ...context.shortTermMemories,
      ...context.longTermMemories,
    ];

    if (allMemories.length === 0) {
      return '暂无记忆';
    }

    // 提取关键信息
    const tags = new Set();
    allMemories.forEach(m => m.tags.forEach(t => tags.add(t)));

    return `用户画像：${Array.from(tags).join(', ')} | 记忆总数：${allMemories.length}`;
  }

  /**
   * 生成唯一 ID
   */
  generateId() {
    return `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 清空记忆
   */
  clear() {
    this.shortTermMemories.clear();
    this.longTermMemories.clear();
  }

  /**
   * 获取记忆统计
   */
  getStats() {
    return {
      shortTermCount: this.shortTermMemories.size,
      longTermCount: this.longTermMemories.size,
      totalAccessCount: Array.from(this.shortTermMemories.values())
        .reduce((sum, m) => sum + m.accessCount, 0) +
        Array.from(this.longTermMemories.values())
        .reduce((sum, m) => sum + m.accessCount, 0),
      avgImportance: this.calculateAvgImportance(),
    };
  }

  /**
   * 计算平均重要性
   */
  calculateAvgImportance() {
    const allMemories = [
      ...this.shortTermMemories.values(),
      ...this.longTermMemories.values(),
    ];

    if (allMemories.length === 0) return 0;

    const total = allMemories.reduce((sum, m) => sum + m.importance, 0);
    return (total / allMemories.length).toFixed(2);
  }
}

/**
 * 创建记忆存储实例
 */
export function createMemoryStore(options = {}) {
  return new MemoryStore(options);
}
