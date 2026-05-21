/**
 * 持久化记忆存储 - 支持 JSON 文件持久化
 * 服务重启后自动恢复记忆
 */

import fs from 'fs/promises';
import path from 'path';
import { MemoryStore } from './memoryStore.js';

export class PersistentMemoryStore extends MemoryStore {
  constructor(options = {}) {
    super(options);
    this.storagePath = options.storagePath || './.agent/memory';
    this.autoSaveInterval = options.autoSaveInterval || 60000;
    this.saveTimer = null;
  }

  /**
   * 初始化存储
   */
  async init() {
    try {
      await fs.mkdir(this.storagePath, { recursive: true });
      await fs.mkdir(path.join(this.storagePath, 'short_term'), { recursive: true });
      await fs.mkdir(path.join(this.storagePath, 'long_term'), { recursive: true });
      await fs.mkdir(path.join(this.storagePath, 'snapshots'), { recursive: true });
      
      await this.loadFromDisk();
      this.startAutoSave();
      
      console.log(`💾 持久化记忆已初始化：${this.storagePath}`);
    } catch (err) {
      console.error('持久化记忆初始化失败:', err);
    }
  }

  /**
   * 从磁盘加载记忆
   */
  async loadFromDisk() {
    try {
      // 加载短期记忆
      const shortTermDir = path.join(this.storagePath, 'short_term');
      const files = await fs.readdir(shortTermDir);
      for (const file of files) {
        if (file.endsWith('.json')) {
          const content = await fs.readFile(path.join(shortTermDir, file), 'utf-8');
          const memory = JSON.parse(content);
          this.shortTermMemories.set(memory.id, memory);
        }
      }

      // 加载长期记忆
      const longTermDir = path.join(this.storagePath, 'long_term');
      const longFiles = await fs.readdir(longTermDir);
      for (const file of longFiles) {
        if (file.endsWith('.json')) {
          const content = await fs.readFile(path.join(longTermDir, file), 'utf-8');
          const memory = JSON.parse(content);
          this.longTermMemories.set(memory.id, memory);
        }
      }

      console.log(`📥 加载记忆：短期 ${this.shortTermMemories.size} 条，长期 ${this.longTermMemories.size} 条`);
    } catch (err) {
      console.error('加载记忆失败:', err);
    }
  }

  /**
   * 保存记忆到磁盘
   */
  async saveToDisk() {
    try {
      for (const [id, memory] of this.shortTermMemories) {
        const filePath = path.join(this.storagePath, 'short_term', `${id}.json`);
        await fs.writeFile(filePath, JSON.stringify(memory, null, 2));
      }
      for (const [id, memory] of this.longTermMemories) {
        const filePath = path.join(this.storagePath, 'long_term', `${id}.json`);
        await fs.writeFile(filePath, JSON.stringify(memory, null, 2));
      }
    } catch (err) {
      console.error('保存记忆失败:', err);
    }
  }

  /**
   * 覆盖父类方法：添加短期记忆时自动保存
   */
  async addShortTermMemory(content, metadata = {}) {
    const memory = await super.addShortTermMemory(content, metadata);
    await this.saveToDisk();
    return memory;
  }

  /**
   * 覆盖父类方法：添加长期记忆时自动保存
   */
  async addLongTermMemory(content, metadata = {}) {
    const memory = await super.addLongTermMemory(content, metadata);
    await this.saveToDisk();
    return memory;
  }

  /**
   * 创建记忆快照
   */
  async createSnapshot(label = 'manual') {
    const snapshot = {
      label,
      timestamp: Date.now(),
      userId: this.userId,
      stats: this.getStats(),
      shortTermCount: this.shortTermMemories.size,
      longTermCount: this.longTermMemories.size,
      shortTerm: Array.from(this.shortTermMemories.values()),
      longTerm: Array.from(this.longTermMemories.values()),
    };

    const filename = `snapshot_${label}_${Date.now()}.json`;
    const filePath = path.join(this.storagePath, 'snapshots', filename);
    await fs.writeFile(filePath, JSON.stringify(snapshot, null, 2));
    
    console.log(`📸 快照已创建：${label}`);
    return { filename, path: filePath, stats: snapshot.stats };
  }

  /**
   * 从快照恢复记忆
   */
  async restoreFromSnapshot(snapshotPath) {
    try {
      const content = await fs.readFile(snapshotPath, 'utf-8');
      const snapshot = JSON.parse(content);

      this.clear();

      for (const memory of snapshot.shortTerm) {
        this.shortTermMemories.set(memory.id, memory);
      }
      for (const memory of snapshot.longTerm) {
        this.longTermMemories.set(memory.id, memory);
      }

      await this.saveToDisk();
      console.log(`✅ 已从快照恢复：${snapshot.label}`);
      return true;
    } catch (err) {
      console.error('恢复快照失败:', err);
      return false;
    }
  }

  /**
   * 列出所有快照
   */
  async listSnapshots() {
    try {
      const dir = path.join(this.storagePath, 'snapshots');
      const files = await fs.readdir(dir);
      return files
        .filter(f => f.endsWith('.json'))
        .map(f => ({
          filename: f,
          path: path.join(dir, f),
          timestamp: parseInt(f.split('_').pop()),
        }))
        .sort((a, b) => b.timestamp - a.timestamp);
    } catch (err) {
      return [];
    }
  }

  /**
   * 导出记忆为 JSON
   */
  async exportMemories() {
    const data = {
      exportTime: Date.now(),
      userId: this.userId,
      shortTerm: Array.from(this.shortTermMemories.values()),
      longTerm: Array.from(this.longTermMemories.values()),
      stats: this.getStats(),
    };

    const filename = `export_${Date.now()}.json`;
    const exportDir = path.join(this.storagePath, 'exports');
    await fs.mkdir(exportDir, { recursive: true });
    const filePath = path.join(exportDir, filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));

    return { path: filePath, data };
  }

  /**
   * 从 JSON 导入记忆
   */
  async importMemories(data, mode = 'merge') {
    if (mode === 'replace') {
      this.clear();
    }

    let imported = 0;
    for (const memory of data.shortTerm || []) {
      this.shortTermMemories.set(memory.id, memory);
      imported++;
    }
    for (const memory of data.longTerm || []) {
      this.longTermMemories.set(memory.id, memory);
      imported++;
    }

    await this.saveToDisk();
    console.log(`📥 已导入 ${imported} 条记忆`);
    return { imported };
  }

  /**
   * 启动自动保存
   */
  startAutoSave() {
    if (this.saveTimer) return;
    this.saveTimer = setInterval(() => this.saveToDisk(), this.autoSaveInterval);
  }

  /**
   * 停止自动保存
   */
  stopAutoSave() {
    if (this.saveTimer) {
      clearInterval(this.saveTimer);
      this.saveTimer = null;
    }
  }

  /**
   * 清空所有记忆
   */
  async clear() {
    super.clear();
    await this.saveToDisk();
  }
}

/**
 * 创建持久化记忆存储实例
 */
export async function createPersistentMemoryStore(options = {}) {
  const store = new PersistentMemoryStore(options);
  await store.init();
  return store;
}
