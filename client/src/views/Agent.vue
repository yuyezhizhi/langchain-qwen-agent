<template>
  <div class="agent-page">
    <header class="header">
      <h1>🔮 智能体工作台</h1>
      <p>传数据 → 智能解析 → 个性图片 → 定制建议，一气呵成</p>
    </header>

    <main class="main">
      <!-- 输入区 -->
      <section class="input-section">
        <h2>📥 输入用户数据</h2>
        <textarea
          v-model="userDataText"
          placeholder="粘贴用户数据 JSON，或描述用户特征..."
          rows="8"
        ></textarea>
        <button class="btn-primary" :disabled="loading" @click="startAgent">
          {{ loading ? '处理中…' : '启动智能体' }}
        </button>
      </section>

      <!-- 状态追踪 -->
      <section v-if="loading || step" class="step-tracker">
        <div class="step-item" :class="{ active: true, done: step !== 'parse' }">
          <span class="step-icon">📊</span>
          <span>智能解析</span>
        </div>
        <div class="step-connector"></div>
        <div class="step-item" :class="{ active: step === 'image' || step === 'suggest' || step === 'done', done: step === 'suggest' || step === 'done' }">
          <span class="step-icon">🎨</span>
          <span>个性图片</span>
        </div>
        <div class="step-connector"></div>
        <div class="step-item" :class="{ active: step === 'suggest', done: step === 'done' }">
          <span class="step-icon">💡</span>
          <span>定制建议</span>
        </div>
      </section>

      <!-- 结果展示 -->
      <section v-if="parsedData" class="result-section">
        <h2>📊 解析结果</h2>
        <div class="result-card">
          <p class="summary">{{ parsedData.summary }}</p>
          <div class="tags">
            <span v-for="tag in parsedData.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
          <div class="highlights">
            <div v-for="h in parsedData.highlights" :key="h.title" class="highlight">
              <strong>{{ h.title }}</strong>：{{ h.description }}
            </div>
          </div>
        </div>
      </section>

      <section v-if="imageData" class="result-section">
        <h2>🎨 个性图片</h2>
        <div class="result-card">
          <p class="image-prompt">{{ imageData.prompt }}</p>
          <p v-if="imageData.suggestion" class="image-note">{{ imageData.suggestion }}</p>
        </div>
      </section>

      <section v-if="suggestions && suggestions.length" class="result-section">
        <h2>💡 定制建议</h2>
        <div class="suggestions">
          <div v-for="s in suggestions" :key="s.title" class="suggestion-item" :class="s.type">
            <span class="sug-emoji">{{ s.emoji }}</span>
            <div>
              <strong>{{ s.title }}</strong>
              <p>{{ s.content }}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useAgentStore } from '../stores/agentStore.js';
import { runPipelineAPI } from '../services/api.js';

const store = useAgentStore();
const userDataText = ref('');
const loading = ref(false);
const step = ref('');
const parsedData = ref(null);
const imageData = ref(null);
const suggestions = ref(null);

async function startAgent() {
  try {
    const userData = JSON.parse(userDataText.value);
    loading.value = true;
    step.value = 'parse';
    const res = await runPipelineAPI(userData);

    if (res.success && res.data) {
      parsedData.value = res.data.parsed;
      imageData.value = res.data.image;
      suggestions.value = res.data.suggestions;
      step.value = 'done';
    } else {
      step.value = 'error';
    }
  } catch (e) {
    step.value = 'error: ' + e.message;
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.agent-page { min-height: 100vh; background: #f5f6fa; }
.header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; padding: 2rem; text-align: center; }
.header h1 { font-size: 1.8rem; }
.header p { margin-top: 0.5rem; opacity: 0.85; }
.main { max-width: 700px; margin: 0 auto; padding: 2rem; }
.input-section h2, .result-section h2 { font-size: 1.2rem; margin-bottom: 1rem; }
textarea { width: 100%; padding: 1rem; border: 1px solid #ddd; border-radius: 8px; font-size: 0.9rem; font-family: monospace; resize: vertical; }
.btn-primary { margin-top: 1rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; border: none; padding: 0.8rem 2rem; border-radius: 8px; font-size: 1rem; cursor: pointer; width: 100%; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.step-tracker { display: flex; align-items: center; justify-content: center; margin: 2rem 0; gap: 0; }
.step-item { display: flex; flex-direction: column; align-items: center; gap: 0.3rem; color: #aaa; font-size: 0.8rem; }
.step-item.active { color: #667eea; }
.step-item.done { color: #4caf50; }
.step-icon { font-size: 1.5rem; }
.step-connector { width: 40px; height: 2px; background: #ddd; margin: 0 0.5rem; margin-bottom: 1.2rem; }
.result-section { margin-top: 2rem; }
.result-card { background: #fff; border-radius: 12px; padding: 1.5rem; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
.summary { font-size: 1rem; color: #333; margin-bottom: 1rem; line-height: 1.6; }
.tags { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
.tag { background: #ede9fe; color: #7c3aed; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; }
.highlights { display: flex; flex-direction: column; gap: 0.75rem; }
.highlight { padding: 0.75rem; background: #f8f9ff; border-radius: 8px; font-size: 0.9rem; line-height: 1.5; }
.image-prompt { font-style: italic; color: #555; font-size: 0.9rem; }
.image-note { margin-top: 0.75rem; font-size: 0.8rem; color: #999; }
.suggestions { display: flex; flex-direction: column; gap: 0.75rem; }
.suggestion-item { display: flex; align-items: flex-start; gap: 0.75rem; background: #fff; padding: 1rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.sug-emoji { font-size: 1.5rem; }
.suggestion-item strong { display: block; margin-bottom: 0.25rem; }
.suggestion-item p { font-size: 0.85rem; color: #555; }
</style>
