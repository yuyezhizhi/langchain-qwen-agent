/**
 * 智能体反思机制 - 自我评估和改进
 */

import { createContextManager } from './contextManager.js';

/**
 * 反思记录结构
 * @typedef {Object} Reflection
 * @property {string} id - 反思 ID
 * @property {string} taskId - 任务 ID
 * @property {string} action - 执行的动作
 * @property {string} outcome - 结果
 * @property {string} evaluation - 评估 (success/partial/failure)
 * @property {string} insight - 获得的洞察
 * @property {string[]} improvements - 改进建议
 * @property {number} timestamp - 时间戳
 */

export class AgentReflector {
  constructor(options = {}) {
    this.contextManager = createContextManager({
      userId: options.userId || 'agent',
      systemPrompt: '你是一个善于反思和学习的 AI 助手。',
    });
    this.reflections = [];
    this.maxReflections = options.maxReflections || 50;
    this.learningRate = options.learningRate || 0.1;
  }

  /**
   * 记录任务执行并生成反思
   */
  async reflectOnTask(task, result, metadata = {}) {
    const reflection = {
      id: `ref_${Date.now()}`,
      taskId: task.id || `task_${Date.now()}`,
      action: task.action,
      input: task.input,
      outcome: result,
      evaluation: this.evaluateResult(result, metadata.expectedOutcome),
      timestamp: Date.now(),
      metadata,
    };

    // 生成洞察
    reflection.insight = await this.generateInsight(reflection);

    // 提取改进建议
    reflection.improvements = this.extractImprovements(reflection);

    // 保存反思
    this.reflections.push(reflection);

    // 限制反思数量
    if (this.reflections.length > this.maxReflections) {
      this.reflections = this.reflections.slice(-this.maxReflections);
    }

    // 记录到上下文
    await this.contextManager.addMessage('assistant', 
      `反思：${reflection.insight}`,
      {
        importance: reflection.evaluation === 'failure' ? 8 : 6,
        tags: ['反思', reflection.evaluation],
      }
    );

    return reflection;
  }

  /**
   * 评估结果
   */
  evaluateResult(result, expected) {
    if (!result) return 'failure';
    
    if (expected && JSON.stringify(result) === JSON.stringify(expected)) {
      return 'success';
    }

    // 检查是否有错误
    if (result.error || result.success === false) {
      return 'failure';
    }

    // 部分成功
    return 'partial';
  }

  /**
   * 生成洞察
   */
  async generateInsight(reflection) {
    const { action, outcome, evaluation } = reflection;

    const insights = {
      success: [
        `${action} 执行成功，方法有效`,
        `该策略可以复用到类似场景`,
        `验证了当前方法的有效性`,
      ],
      partial: [
        `${action} 部分成功，还有优化空间`,
        `需要进一步调整参数或方法`,
        `核心逻辑正确，细节需要完善`,
      ],
      failure: [
        `${action} 未达预期，需要重新思考方法`,
        `可能存在以下问题：输入质量、参数设置、逻辑错误`,
        `建议尝试替代方案`,
      ],
    };

    const category = insights[evaluation] || insights.partial;
    return category[Math.floor(Math.random() * category.length)];
  }

  /**
   * 提取改进建议
   */
  extractImprovements(reflection) {
    const improvements = [];

    if (reflection.evaluation === 'failure' || reflection.evaluation === 'partial') {
      // 检查输入质量
      if (!reflection.input || Object.keys(reflection.input).length === 0) {
        improvements.push('提供更详细的输入数据');
      }

      // 检查参数设置
      if (reflection.metadata && reflection.metadata.temperature) {
        improvements.push('调整温度参数以获得更稳定的输出');
      }

      // 通用建议
      improvements.push('分解任务为更小的步骤');
      improvements.push('添加错误处理和重试机制');
    }

    return improvements;
  }

  /**
   * 获取历史反思
   */
  getReflections(options = {}) {
    const {
      limit = 10,
      evaluation = null,
      taskId = null,
    } = options;

    let reflections = [...this.reflections];

    // 过滤
    if (evaluation) {
      reflections = reflections.filter(r => r.evaluation === evaluation);
    }

    if (taskId) {
      reflections = reflections.filter(r => r.taskId === taskId);
    }

    // 按时间排序
    reflections.sort((a, b) => b.timestamp - a.timestamp);

    return reflections.slice(0, limit);
  }

  /**
   * 获取学习总结
   */
  getLearningSummary() {
    const total = this.reflections.length;
    if (total === 0) {
      return { message: '暂无反思记录' };
    }

    const successCount = this.reflections.filter(r => r.evaluation === 'success').length;
    const partialCount = this.reflections.filter(r => r.evaluation === 'partial').length;
    const failureCount = this.reflections.filter(r => r.evaluation === 'failure').length;

    const successRate = ((successCount / total) * 100).toFixed(1);

    // 提取最常见的改进建议
    const improvementCounts = new Map();
    for (const ref of this.reflections) {
      for (const imp of ref.improvements) {
        improvementCounts.set(imp, (improvementCounts.get(imp) || 0) + 1);
      }
    }

    const topImprovements = Array.from(improvementCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([text]) => text);

    return {
      total,
      successRate,
      distribution: {
        success: successCount,
        partial: partialCount,
        failure: failureCount,
      },
      topImprovements,
      keyInsights: this.reflections
        .slice(-5)
        .map(r => r.insight),
    };
  }

  /**
   * 导出反思数据
   */
  exportReflections() {
    return {
      reflections: this.reflections,
      summary: this.getLearningSummary(),
      exportedAt: Date.now(),
    };
  }

  /**
   * 清空反思记录
   */
  clear() {
    this.reflections = [];
    this.contextManager.clearHistory();
  }
}

/**
 * 创建反思器
 */
export function createAgentReflector(options = {}) {
  return new AgentReflector(options);
}
