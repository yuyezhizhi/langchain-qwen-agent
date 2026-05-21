/**
 * 插件/Skills 系统
 * 支持动态加载、热更新、SKILL.md 规范
 */

import fs from 'fs/promises';
import path from 'path';

export class SkillManager {
  constructor(options = {}) {
    this.skillsPath = options.skillsPath || './.agent/skills';
    this.skills = new Map();
    this.loaded = false;
  }

  /**
   * 初始化并加载所有技能
   */
  async init() {
    await this.loadAllSkills();
    this.loaded = true;
    console.log(`🧩 技能系统已初始化：${this.skills.size} 个技能`);
  }

  /**
   * 加载所有技能
   */
  async loadAllSkills() {
    try {
      const skillsDir = await fs.readdir(this.skillsPath);
      
      for (const skillName of skillsDir) {
        const skillPath = path.join(this.skillsPath, skillName);
        const stat = await fs.stat(skillPath);
        
        if (stat.isDirectory()) {
          await this.loadSkill(skillName, skillPath);
        }
      }
    } catch (err) {
      console.error('加载技能失败:', err);
    }
  }

  /**
   * 加载单个技能
   */
  async loadSkill(skillName, skillPath) {
    try {
      // 读取 SKILL.md
      const skillMdPath = path.join(skillPath, 'SKILL.md');
      const skillMd = await fs.readFile(skillMdPath, 'utf-8');
      
      // 解析元数据
      const metadata = this.parseSkillMd(skillMd);
      
      // 加载实现
      const indexPath = path.join(skillPath, 'index.js');
      let implementation = null;
      
      try {
        const module = await import(`file://${indexPath}`);
        implementation = module.default || module;
      } catch (err) {
        console.warn(`技能实现加载失败：${skillName}`, err);
      }

      const skill = {
        name: skillName,
        path: skillPath,
        metadata,
        implementation,
        enabled: true,
        loadedAt: Date.now(),
      };

      this.skills.set(skillName, skill);
      console.log(`🧩 技能已加载：${skillName} - ${metadata.description}`);
    } catch (err) {
      console.error(`加载技能失败：${skillName}`, err);
    }
  }

  /**
   * 解析 SKILL.md
   */
  parseSkillMd(content) {
    const metadata = {};
    const lines = content.split('\n');
    
    // 提取 YAML front matter
    if (lines[0] === '---') {
      let endIndex = lines.findIndex((line, i) => i > 0 && line === '---');
      if (endIndex > 0) {
        const yaml = lines.slice(1, endIndex).join('\n');
        const pairs = yaml.split('\n').filter(l => l.includes(':'));
        
        for (const pair of pairs) {
          const [key, ...valueParts] = pair.split(':');
          metadata[key.trim()] = valueParts.join(':').trim();
        }
      }
    }

    // 提取描述
    const descMatch = content.match(/description:\s*(.+)/i);
    if (descMatch) {
      metadata.description = descMatch[1].trim();
    }

    // 提取触发条件
    const triggerMatch = content.match(/trigger:\s*(.+)/i);
    if (triggerMatch) {
      metadata.trigger = triggerMatch[1].trim();
    }

    return metadata;
  }

  /**
   * 执行技能
   */
  async execute(skillName, params = {}) {
    const skill = this.skills.get(skillName);
    
    if (!skill) {
      throw new Error(`技能未找到：${skillName}`);
    }

    if (!skill.enabled) {
      throw new Error(`技能已禁用：${skillName}`);
    }

    if (!skill.implementation) {
      throw new Error(`技能实现不可用：${skillName}`);
    }

    console.log(`🚀 执行技能：${skillName}`);
    return await skill.implementation(params, skill);
  }

  /**
   * 列出所有技能
   */
  listSkills(options = {}) {
    const { enabledOnly = true } = options;
    
    return Array.from(this.skills.values())
      .filter(s => !enabledOnly || s.enabled)
      .map(s => ({
        name: s.name,
        description: s.metadata.description,
        trigger: s.metadata.trigger,
        enabled: s.enabled,
        loadedAt: s.loadedAt,
      }));
  }

  /**
   * 启用/禁用技能
   */
  toggleSkill(skillName, enabled = true) {
    const skill = this.skills.get(skillName);
    if (!skill) return false;
    
    skill.enabled = enabled;
    console.log(`🧩 技能已${enabled ? '启用' : '禁用'}：${skillName}`);
    return true;
  }

  /**
   * 热重载技能
   */
  async reloadSkill(skillName) {
    const skill = this.skills.get(skillName);
    if (!skill) return false;

    // 清除缓存
    const indexPath = path.join(skill.path, 'index.js');
    const cacheKey = require.resolve?.cachePath || indexPath;
    if (require?.cache?.[cacheKey]) {
      delete require.cache[cacheKey];
    }

    // 重新加载
    await this.loadSkill(skillName, skill.path);
    console.log(`🔄 技能已重载：${skillName}`);
    return true;
  }

  /**
   * 查找匹配的技能
   */
  findMatchingSkill(query) {
    const queryLower = query.toLowerCase();
    const matches = [];

    for (const skill of this.skills.values()) {
      if (!skill.enabled) continue;

      // 匹配名称
      if (skill.name.toLowerCase().includes(queryLower)) {
        matches.push({ skill, score: 10 });
        continue;
      }

      // 匹配描述
      if (skill.metadata.description?.toLowerCase().includes(queryLower)) {
        matches.push({ skill, score: 5 });
        continue;
      }

      // 匹配触发条件
      if (skill.metadata.trigger?.toLowerCase().includes(queryLower)) {
        matches.push({ skill, score: 8 });
      }
    }

    return matches
      .sort((a, b) => b.score - a.score)
      .map(m => m.skill);
  }

  /**
   * 获取技能详情
   */
  getSkillDetail(skillName) {
    const skill = this.skills.get(skillName);
    if (!skill) return null;

    return {
      name: skill.name,
      path: skill.path,
      metadata: skill.metadata,
      enabled: skill.enabled,
      loadedAt: skill.loadedAt,
    };
  }
}

/**
 * 创建技能管理器
 */
export async function createSkillManager(options = {}) {
  const manager = new SkillManager(options);
  await manager.init();
  return manager;
}
