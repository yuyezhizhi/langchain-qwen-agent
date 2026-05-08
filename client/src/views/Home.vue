<template>
  <div class="home">
    <header class="header">
      <h1>🤖 LangChain Qwen 智能体</h1>
      <p class="subtitle">数据驱动 · 智能解析 · 个性输出</p>
    </header>

    <main class="main">
      <section class="intro">
        <h2>三大核心服务</h2>
        <div class="cards">
          <div class="card">
            <div class="card-icon">📊</div>
            <h3>智能解析</h3>
            <p>输入用户数据，AI 提炼核心亮点与发展趋势</p>
          </div>
          <div class="card">
            <div class="card-icon">🎨</div>
            <h3>个性图片</h3>
            <p>生成贴合用户数据特征的个性化配图</p>
          </div>
          <div class="card">
            <div class="card-icon">💡</div>
            <h3>定制建议</h3>
            <p>推送个性化建议、场景化祝福、行动指引</p>
          </div>
        </div>
      </section>

      <section class="demo">
        <h2>快速体验</h2>
        <div class="demo-area">
          <textarea
            v-model="demoData"
            placeholder="粘贴一段用户数据 JSON，或任意文字描述..."
            rows="6"
          ></textarea>
          <button class="btn-primary" :disabled="loading" @click="handleRun">
            {{ loading ? '处理中…' : '启动智能体' }}
          </button>
        </div>
        <div v-if="loading" class="status-bar">
          <span class="dot"></span> 智能体运行中：{{ step }}
        </div>
        <div v-if="result" class="result">
          <pre>{{ JSON.stringify(result, null, 2) }}</pre>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { runPipelineAPI } from '../services/api.js';

const demoData = ref(JSON.stringify({
  name: '张三',
  age: 35,
  totalSteps: 12847,
  activeDays: 22,
  avgSleep: '6.5h',
  topSport: '跑步',
}, null, 2));

const loading = ref(false);
const step = ref('');
const result = ref(null);

async function handleRun() {
  try {
    const data = JSON.parse(demoData.value);
    loading.value = true;
    step.value = '启动中…';
    const res = await runPipelineAPI(data);
    result.value = res.data;
    step.value = '完成';
  } catch (e) {
    step.value = '出错：' + e.message;
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.home { min-height: 100vh; }
.header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; padding: 3rem 2rem; text-align: center; }
.header h1 { font-size: 2rem; margin-bottom: 0.5rem; }
.subtitle { opacity: 0.85; font-size: 1.1rem; }
.main { max-width: 800px; margin: 0 auto; padding: 2rem; }
.intro h2, .demo h2 { font-size: 1.4rem; margin-bottom: 1rem; }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 3rem; }
.card { background: #fff; border-radius: 12px; padding: 1.5rem; box-shadow: 0 2px 12px rgba(0,0,0,0.08); text-align: center; }
.card-icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
.card h3 { margin-bottom: 0.5rem; font-size: 1.1rem; }
.card p { font-size: 0.85rem; color: #666; }
.demo-area { display: flex; flex-direction: column; gap: 1rem; }
textarea { width: 100%; padding: 1rem; border: 1px solid #ddd; border-radius: 8px; font-size: 0.9rem; font-family: monospace; resize: vertical; }
.btn-primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; border: none; padding: 0.8rem 2rem; border-radius: 8px; font-size: 1rem; cursor: pointer; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.status-bar { margin-top: 1rem; color: #667eea; font-size: 0.9rem; display: flex; align-items: center; gap: 0.5rem; }
.dot { width: 8px; height: 8px; background: #667eea; border-radius: 50%; animation: pulse 1s infinite; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
.result { margin-top: 1rem; background: #1e1e2e; color: #cdd6f4; padding: 1rem; border-radius: 8px; font-size: 0.8rem; overflow-x: auto; }
.result pre { white-space: pre-wrap; word-break: break-all; }
</style>
