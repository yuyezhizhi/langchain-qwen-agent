<template>
  <div class="memory-panel">
    <header class="panel-header">
      <h2>🧠 记忆管理中心</h2>
      <div class="header-actions">
        <button class="btn-icon" @click="refreshStats" title="刷新">
          🔄
        </button>
        <button class="btn-icon" @click="showSettings = !showSettings" title="设置">
          ⚙️
        </button>
      </div>
    </header>

    <!-- 统计概览 -->
    <section class="stats-overview">
      <div class="stat-card">
        <div class="stat-value">{{ stats.shortTermCount }}</div>
        <div class="stat-label">短期记忆</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.longTermCount }}</div>
        <div class="stat-label">长期记忆</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.avgImportance }}</div>
        <div class="stat-label">平均重要性</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ tokenUsage.usagePercent }}%</div>
        <div class="stat-label">上下文使用率</div>
      </div>
    </section>

    <!-- 用户画像 -->
    <section class="profile-section">
      <h3>👤 用户画像</h3>
      <div v-if="profile" class="profile-card">
        <div class="profile-header">
          <div class="profile-name">{{ profile.name }}</div>
          <div class="profile-occupation">{{ profile.occupation }}</div>
        </div>
        <div class="profile-tags">
          <span 
            v-for="skill in profile.topSkills" 
            :key="skill" 
            class="skill-tag"
          >
            {{ skill }}
          </span>
        </div>
        <div class="profile-patterns">
          <strong>行为模式:</strong>
          <span v-for="pattern in profile.keyPatterns" :key="pattern" class="pattern-tag">
            {{ pattern }}
          </span>
        </div>
        <div class="profile-progress">
          <span>画像完整度</span>
          <progress :value="profile.profileCompleteness" max="100"></progress>
          <span>{{ profile.profileCompleteness }}%</span>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>暂无用户画像</p>
        <button class="btn-primary" @click="generateProfile">生成画像</button>
      </div>
    </section>

    <!-- 记忆列表 -->
    <section class="memories-section">
      <h3>📚 记忆列表</h3>
      
      <div class="memory-tabs">
        <button 
          :class="['tab', activeTab === 'short' ? 'active' : '']"
          @click="activeTab = 'short'"
        >
          短期记忆
        </button>
        <button 
          :class="['tab', activeTab === 'long' ? 'active' : '']"
          @click="activeTab = 'long'"
        >
          长期记忆
        </button>
      </div>

      <div class="memory-list">
        <div 
          v-for="mem in currentMemories" 
          :key="mem.id" 
          class="memory-item"
        >
          <div class="memory-content">{{ mem.content }}</div>
          <div class="memory-meta">
            <span class="memory-importance">⭐{{ mem.importance }}</span>
            <span class="memory-access">👁{{ mem.accessCount }}</span>
            <span class="memory-time">{{ formatTime(mem.createdAt) }}</span>
          </div>
          <div class="memory-tags">
            <span v-for="tag in mem.tags" :key="tag" class="memory-tag">
              #{{ tag }}
            </span>
          </div>
        </div>

        <div v-if="currentMemories.length === 0" class="empty-state">
          <p>暂无记忆</p>
        </div>
      </div>
    </section>

    <!-- 设置面板 -->
    <div v-if="showSettings" class="settings-overlay" @click="showSettings = false">
      <div class="settings-panel" @click.stop>
        <h3>⚙️ 记忆管理设置</h3>
        <div class="setting-item">
          <label>最大短期记忆数</label>
          <input 
            type="number" 
            v-model.number="memoryConfig.maxShortTermSize"
            min="1"
            max="50"
          />
        </div>
        <div class="setting-item">
          <label>最大长期记忆数</label>
          <input 
            type="number" 
            v-model.number="memoryConfig.maxLongTermSize"
            min="10"
            max="5000"
          />
        </div>
        <div class="setting-item">
          <label>重要性阈值</label>
          <input 
            type="number" 
            v-model.number="memoryConfig.importanceThreshold"
            min="1"
            max="10"
          />
          <p class="help-text">高于此值的重要记忆会从短期转为长期</p>
        </div>
        <div class="setting-actions">
          <button class="btn-secondary" @click="clearMemories">清空记忆</button>
          <button class="btn-primary" @click="saveSettings">保存设置</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const stats = ref({
  shortTermCount: 0,
  longTermCount: 0,
  avgImportance: 0,
  totalAccessCount: 0,
});

const tokenUsage = ref({
  currentTokens: 0,
  maxTokens: 4096,
  usagePercent: '0.0',
  messageCount: 0,
});

const profile = ref(null);
const activeTab = ref('short');
const showSettings = ref(false);
const shortTermMemories = ref([]);
const longTermMemories = ref([]);
const memoryConfig = ref({
  maxShortTermSize: 10,
  maxLongTermSize: 1000,
  importanceThreshold: 7,
});

const currentMemories = computed(() => {
  return activeTab.value === 'short' ? shortTermMemories.value : longTermMemories.value;
});

async function loadStats() {
  try {
    const res = await fetch('/api/memory/stats');
    const data = await res.json();
    if (data.success) {
      stats.value = data.data;
    }
  } catch (err) {
    console.error('加载统计失败:', err);
  }
}

async function loadProfile() {
  try {
    const res = await fetch('/api/memory/profile/summary');
    const data = await res.json();
    if (data.success) {
      profile.value = data.data;
    }
  } catch (err) {
    console.error('加载画像失败:', err);
  }
}

async function loadMemories() {
  try {
    const res = await fetch('/api/memory/context?shortTermLimit=10&longTermLimit=10');
    const data = await res.json();
    if (data.success) {
      shortTermMemories.value = data.data.shortTermMemories || [];
      longTermMemories.value = data.data.longTermMemories || [];
    }
  } catch (err) {
    console.error('加载记忆失败:', err);
  }
}

async function refreshStats() {
  await Promise.all([loadStats(), loadProfile(), loadMemories()]);
}

async function generateProfile() {
  // 从当前会话数据生成
  const userData = {
    name: '演示用户',
    occupation: 'AI 产品体验官',
    skills: ['数据分析', 'AI 应用', '产品思维'],
    goals: '探索 AI 技术在产品中的应用',
  };
  
  try {
    const res = await fetch('/api/memory/profile/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userData }),
    });
    const data = await res.json();
    if (data.success) {
      profile.value = data.data.summary;
      await loadStats();
    }
  } catch (err) {
    console.error('生成画像失败:', err);
  }
}

function saveSettings() {
  console.log('保存设置:', memoryConfig.value);
  showSettings.value = false;
}

function clearMemories() {
  if (confirm('确定要清空所有记忆吗？此操作不可恢复。')) {
    fetch('/api/memory/clear', { method: 'POST' })
      .then(() => {
        loadStats();
        loadMemories();
      });
  }
  showSettings.value = false;
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = Date.now();
  const diff = now - timestamp;
  
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
  return date.toLocaleDateString();
}

onMounted(() => {
  refreshStats();
  // 每分钟刷新一次
  setInterval(refreshStats, 60000);
});
</script>

<style scoped>
.memory-panel { 
  background: #fff; 
  border-radius: 16px; 
  padding: 1.5rem; 
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  margin-top: 2rem;
}
.panel-header { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  margin-bottom: 1.5rem;
}
.panel-header h2 { 
  font-size: 1.3rem; 
  margin: 0;
  color: #333;
}
.header-actions { 
  display: flex; 
  gap: 0.5rem;
}
.btn-icon {
  background: #f0f0f0;
  border: none;
  border-radius: 8px;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  font-size: 1.2rem;
  transition: all 0.2s;
}
.btn-icon:hover { background: #e0e0e0; }

/* Stats Overview */
.stats-overview { 
  display: grid; 
  grid-template-columns: repeat(4, 1fr); 
  gap: 1rem; 
  margin-bottom: 2rem;
}
.stat-card {
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8eb 100%);
  border-radius: 12px;
  padding: 1rem;
  text-align: center;
}
.stat-value { 
  font-size: 1.8rem; 
  font-weight: 700; 
  color: #667eea;
}
.stat-label { 
  font-size: 0.85rem; 
  color: #666; 
  margin-top: 0.25rem;
}

/* Profile Section */
.profile-section h3 {
  font-size: 1.1rem;
  margin-bottom: 1rem;
  color: #333;
}
.profile-card {
  background: #f8f9ff;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}
.profile-header {
  margin-bottom: 1rem;
}
.profile-name {
  font-size: 1.3rem;
  font-weight: 700;
  color: #333;
}
.profile-occupation {
  font-size: 0.95rem;
  color: #666;
  margin-top: 0.25rem;
}
.profile-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.skill-tag {
  background: #667eea;
  color: #fff;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
}
.profile-patterns {
  margin-bottom: 1rem;
  font-size: 0.9rem;
  color: #666;
}
.pattern-tag {
  display: inline-block;
  background: #e0e7ff;
  color: #667eea;
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.8rem;
  margin-left: 0.5rem;
}
.profile-progress {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.85rem;
  color: #666;
}
.profile-progress progress {
  flex: 1;
  height: 8px;
  border-radius: 4px;
  accent-color: #667eea;
}

/* Memories Section */
.memories-section h3 {
  font-size: 1.1rem;
  margin-bottom: 1rem;
  color: #333;
}
.memory-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.tab {
  background: #f0f0f0;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
}
.tab.active {
  background: #667eea;
  color: #fff;
}
.memory-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-height: 400px;
  overflow-y: auto;
}
.memory-item {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 1rem;
  border-left: 4px solid #667eea;
}
.memory-content {
  font-size: 0.95rem;
  color: #333;
  margin-bottom: 0.5rem;
  line-height: 1.5;
}
.memory-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.8rem;
  color: #888;
  margin-bottom: 0.5rem;
}
.memory-importance { color: #f59e0b; }
.memory-access { color: #667eea; }
.memory-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.memory-tag {
  color: #667eea;
  font-size: 0.8rem;
}

/* Settings */
.settings-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.settings-panel {
  background: #fff;
  border-radius: 16px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}
.settings-panel h3 {
  margin-bottom: 1.5rem;
  color: #333;
}
.setting-item {
  margin-bottom: 1.25rem;
}
.setting-item label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #333;
}
.setting-item input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
}
.setting-item input:focus {
  outline: none;
  border-color: #667eea;
}
.help-text {
  font-size: 0.85rem;
  color: #888;
  margin-top: 0.5rem;
}
.setting-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}

/* Common */
.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.95rem;
  cursor: pointer;
  font-weight: 500;
}
.btn-secondary {
  background: #f0f0f0;
  color: #666;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.95rem;
  cursor: pointer;
}
.empty-state {
  text-align: center;
  padding: 2rem;
  color: #888;
}
</style>
