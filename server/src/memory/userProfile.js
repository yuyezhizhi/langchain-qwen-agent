/**
 * 用户画像管理器 - 持久化用户特征和偏好
 */

import { createMemoryStore } from './memoryStore.js';

export class UserProfileManager {
  constructor(userId, options = {}) {
    this.userId = userId;
    this.memoryStore = createMemoryStore({ userId, ...options });
    this.profile = {
      basicInfo: {},        // 基本信息
      preferences: {},      // 偏好设置
      behaviorPatterns: [], // 行为模式
      skillTags: [],        // 技能标签
      goals: [],            // 目标
      lastUpdated: null,
    };
  }

  /**
   * 从数据中提取用户画像
   */
  async extractProfile(userData) {
    // 提取基本信息
    if (userData.name) this.profile.basicInfo.name = userData.name;
    if (userData.age) this.profile.basicInfo.age = userData.age;
    if (userData.occupation) this.profile.basicInfo.occupation = userData.occupation;
    if (userData.company) this.profile.basicInfo.company = userData.company;

    // 提取技能标签
    if (Array.isArray(userData.skills)) {
      this.profile.skillTags = [
        ...new Set([...this.profile.skillTags, ...userData.skills]),
      ];
    }

    // 提取目标
    if (userData.goals) {
      this.profile.goals.push({
        content: userData.goals,
        createdAt: Date.now(),
      });
    }

    // 分析行为模式
    if (userData.achievements) {
      const patterns = this.analyzeAchievements(userData.achievements);
      this.profile.behaviorPatterns.push(...patterns);
    }

    this.profile.lastUpdated = Date.now();

    // 保存到长期记忆
    await this.memoryStore.addLongTermMemory(
      `用户画像更新：${JSON.stringify(this.profile.basicInfo)}`,
      {
        importance: 8,
        tags: ['用户画像', '基本信息', ...this.profile.skillTags],
        context: { type: 'profile_update' },
      }
    );

    return this.profile;
  }

  /**
   * 分析成就，提取行为模式
   */
  analyzeAchievements(achievements) {
    const patterns = [];

    const achievementPatterns = {
      // 领导力
      leadership: /主导 | 负责 | 带领 | 领导/i,
      // 创新能力
      innovation: /创新 | 研发 | 从 0| 首创/i,
      // 业绩导向
      performance: /提升 | 增长 | 突破 | 达成/i,
      // 优化能力
      optimization: /优化 | 改进 | 效率 | 性能/i,
      // 影响力
      influence: /影响 | 覆盖 | 服务 | 用户/i,
    };

    for (const achievement of achievements) {
      for (const [type, pattern] of Object.entries(achievementPatterns)) {
        if (pattern.test(achievement)) {
          patterns.push({
            type,
            evidence: achievement,
            strength: 1,
            createdAt: Date.now(),
          });
          break;
        }
      }
    }

    // 合并同类模式
    const mergedPatterns = [];
    const patternMap = new Map();

    for (const pattern of patterns) {
      if (!patternMap.has(pattern.type)) {
        patternMap.set(pattern.type, pattern);
      } else {
        patternMap.get(pattern.type).strength++;
      }
    }

    for (const pattern of patternMap.values()) {
      mergedPatterns.push(pattern);
    }

    return mergedPatterns;
  }

  /**
   * 更新用户偏好
   */
  async updatePreferences(key, value) {
    this.profile.preferences[key] = value;
    await this.memoryStore.addShortTermMemory(
      `用户偏好：${key} = ${value}`,
      {
        importance: 6,
        tags: ['偏好设置'],
        context: { type: 'preference_update', key },
      }
    );
  }

  /**
   * 记录交互历史
   */
  async logInteraction(interaction) {
    const { type, content, outcome } = interaction;

    await this.memoryStore.addLongTermMemory(
      `${type}: ${content} - 结果：${outcome}`,
      {
        importance: this.calculateImportance(type, outcome),
        tags: ['交互历史', type],
        context: { type: 'interaction', outcome },
      }
    );
  }

  /**
   * 计算交互重要性
   */
  calculateImportance(type, outcome) {
    const importanceMap = {
      'positive': 8,
      'neutral': 5,
      'negative': 7, // 负面反馈更重要
      'achievement': 9,
      'goal': 8,
    };

    return importanceMap[outcome] || 5;
  }

  /**
   * 获取用户画像摘要
   */
  getSummary() {
    const { basicInfo, skillTags, behaviorPatterns, goals } = this.profile;

    const summary = {
      name: basicInfo.name || '匿名用户',
      occupation: basicInfo.occupation || '未设置',
      topSkills: skillTags.slice(0, 5),
      keyPatterns: behaviorPatterns
        .sort((a, b) => b.strength - a.strength)
        .slice(0, 3)
        .map(p => p.type),
      activeGoals: goals.filter(g => !g.completed).length,
      profileCompleteness: this.calculateCompleteness(),
    };

    return summary;
  }

  /**
   * 计算画像完整度
   */
  calculateCompleteness() {
    const fields = [
      this.profile.basicInfo.name,
      this.profile.basicInfo.occupation,
      this.profile.skillTags.length > 0,
      this.profile.behaviorPatterns.length > 0,
      this.profile.goals.length > 0,
    ];

    const filled = fields.filter(f => f).length;
    return Math.round((filled / fields.length) * 100);
  }

  /**
   * 导出画像数据
   */
  exportProfile() {
    return {
      userId: this.userId,
      profile: this.profile,
      summary: this.getSummary(),
      stats: this.memoryStore.getStats(),
      exportedAt: Date.now(),
    };
  }

  /**
   * 清除画像数据
   */
  clear() {
    this.profile = {
      basicInfo: {},
      preferences: {},
      behaviorPatterns: [],
      skillTags: [],
      goals: [],
      lastUpdated: null,
    };
    this.memoryStore.clear();
  }
}

/**
 * 创建用户画像管理器
 */
export function createUserProfileManager(userId, options = {}) {
  return new UserProfileManager(userId, options);
}
