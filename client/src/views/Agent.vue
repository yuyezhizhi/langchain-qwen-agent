<template>
  <div class="agent-page">
    <header class="header">
      <h1>🔮 智能体工作台</h1>
      <p>传数据 → 智能解析 → 个性图片 → 定制建议，一气呵成</p>
    </header>

    <main class="main">
      <!-- Demo 选择器 -->
      <section class="demo-picker">
        <h2>🎯 快速选择演示用例</h2>
        <div class="demo-cards">
          <div 
            v-for="(demo, index) in demoCases" 
            :key="index"
            class="demo-card"
            :class="{ active: selectedDemo === index }"
            @click="selectDemo(index)"
          >
            <div class="demo-card-title">{{ demo.name }}</div>
            <div class="demo-card-desc">{{ demo.description }}</div>
          </div>
        </div>
      </section>

      <!-- 输入区 -->
      <section class="input-section">
        <div class="section-header">
          <h2>📥 输入用户数据</h2>
          <button class="btn-json-fill" @click="fillCurrentDemo">
            填充选中数据
          </button>
        </div>
        <textarea
          v-model="userDataText"
          placeholder="粘贴用户数据 JSON，或描述用户特征..."
          rows="8"
        ></textarea>
        <div class="action-buttons">
          <button class="btn-primary" :disabled="loading || !userDataText.trim()" @click="startAgent">
            {{ loading ? '处理中…' : '🚀 启动智能体' }}
          </button>
          <button class="btn-secondary" :disabled="loading" @click="toggleMockMode">
            {{ mockMode ? '🔌 真实模式' : '🎭 Mock 模式' }}
          </button>
        </div>
        <div v-if="mockMode" class="mock-notice">
          ℹ️ 当前为 Mock 模式，使用预设数据演示，无需 API Key
        </div>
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

      <!-- 记忆管理面板 -->
      <MemoryPanel v-if="step === 'done'" />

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
import { ref, computed } from 'vue';
import { useAgentStore } from '../stores/agentStore.js';
import { runPipelineAPI, runMockPipeline } from '../services/api.js';
import { demoCases } from '../../demo-data.js';
import MemoryPanel from '../components/MemoryPanel.vue';

const store = useAgentStore();
const userDataText = ref('');
const loading = ref(false);
const step = ref('');
const parsedData = ref(null);
const imageData = ref(null);
const suggestions = ref(null);
const mockMode = ref(false);
const selectedDemo = ref(0);

function selectDemo(index) {
  selectedDemo.value = index;
  const demo = demoCases[index];
  userDataText.value = JSON.stringify(demo.data, null, 2);
}

function fillCurrentDemo() {
  const demo = demoCases[selectedDemo.value];
  userDataText.value = JSON.stringify(demo.data, null, 2);
}

function toggleMockMode() {
  mockMode.value = !mockMode.value;
}

function getMockResult() {
  const demo = demoCases[selectedDemo.value];
  return {
    success: true,
    data: {
      parsed: {
        summary: `基于${demo.data.name}的${demo.data.occupation}背景，展现出扎实的专业能力和突出的业绩表现。在${demo.data.company || '当前领域'}持续深耕，形成了独特的竞争优势。`,
        tags: [demo.data.occupation, ...demo.data.skills.slice(0, 3)],
        highlights: demo.data.achievements.map((achievement, i) => ({
          title: `亮点${i + 1}`,
          description: achievement
        }))
      },
      image: {
        prompt: `专业${demo.data.occupation}形象照，现代商务风格，自信微笑，背景简洁明亮，高质量摄影`,
        suggestion: '建议使用专业形象照，突出职业特质'
      },
      suggestions: [
        {
          emoji: '🎯',
          title: '短期目标',
          type: 'goal',
          content: `${demo.data.goals || '继续深耕当前领域，建立个人品牌影响力'}`
        },
        {
          emoji: '💼',
          title: '职业发展',
          type: 'career',
          content: `凭借${demo.data.skills.join('、')}等核心技能，可考虑向管理岗或专家岗发展`
        },
        {
          emoji: '📚',
          title: '能力提升',
          type: 'learning',
          content: '建议关注行业前沿动态，持续学习新技术/新方法，保持竞争力'
        },
        {
          emoji: '🤝',
          title: '人脉拓展',
          type: 'network',
          content: '积极参与行业交流，建立更广泛的专业人脉网络'
        }
      ]
    }
  };
}

async function startAgent() {
  try {
    const userData = JSON.parse(userDataText.value);
    loading.value = true;
    step.value = 'parse';
    
    let res;
    if (mockMode.value) {
      // Mock 模式：使用假数据
      await new Promise(resolve => setTimeout(resolve, 500));
      step.value = '智能解析中...';
      res = await runMockPipeline(userData);
    } else {
      // 真实模式：调用后端 API
      step.value = '智能解析中...';
      res = await runPipelineAPI(userData);
    }
    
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

// 挂载全局方法供控制台调试使用
import { onMounted } from 'vue';
onMounted(() => {
  window.fillDemoData = selectDemo;
  window.toggleMockMode = toggleMockMode;
  console.log('💡 提示：在控制台使用 fillDemoData(index) 快速切换演示数据');
});
</script>

<style scoped>
.agent-page { min-height: 100vh; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); }
.header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; padding: 2.5rem 2rem; text-align: center; box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3); }
.header h1 { font-size: 2rem; margin-bottom: 0.5rem; font-weight: 700; }
.header p { margin-top: 0.5rem; opacity: 0.9; font-size: 1rem; }
.main { max-width: 900px; margin: 0 auto; padding: 2rem; }

/* Demo Picker */
.demo-picker { margin-bottom: 2rem; }
.demo-picker h2 { font-size: 1.2rem; margin-bottom: 1rem; color: #333; }
.demo-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
.demo-card { background: #fff; border: 2px solid #e0e0e0; border-radius: 12px; padding: 1rem; cursor: pointer; transition: all 0.3s ease; }
.demo-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
.demo-card.active { border-color: #667eea; background: linear-gradient(135deg, #ede9fe 0%, #e0e7ff 100%); }
.demo-card-title { font-weight: 600; color: #667eea; margin-bottom: 0.5rem; font-size: 0.95rem; }
.demo-card-desc { font-size: 0.8rem; color: #666; line-height: 1.4; }

/* Input Section */
.input-section { background: #fff; border-radius: 16px; padding: 2rem; box-shadow: 0 4px 20px rgba(0,0,0,0.08); margin-bottom: 2rem; }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.section-header h2 { font-size: 1.2rem; color: #333; margin: 0; }
.btn-json-fill { background: #f0f0f0; color: #666; border: none; padding: 0.5rem 1rem; border-radius: 8px; font-size: 0.85rem; cursor: pointer; transition: all 0.2s; }
.btn-json-fill:hover { background: #e0e0e0; }
textarea { width: 100%; padding: 1rem; border: 2px solid #e0e0e0; border-radius: 12px; font-size: 0.9rem; font-family: 'Monaco', 'Consolas', monospace; resize: vertical; transition: border-color 0.2s; }
textarea:focus { outline: none; border-color: #667eea; }
.action-buttons { display: flex; gap: 1rem; margin-top: 1rem; }
.btn-primary { flex: 1; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; border: none; padding: 1rem 2rem; border-radius: 12px; font-size: 1rem; cursor: pointer; font-weight: 600; transition: all 0.3s; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3); }
.btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4); }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-secondary { background: #f8f9fa; color: #666; border: 2px solid #e0e0e0; padding: 1rem 1.5rem; border-radius: 12px; font-size: 0.95rem; cursor: pointer; font-weight: 500; transition: all 0.2s; }
.btn-secondary:hover:not(:disabled) { background: #e9ecef; border-color: #667eea; color: #667eea; }
.btn-secondary:disabled { opacity: 0.6; cursor: not-allowed; }
.mock-notice { margin-top: 1rem; padding: 0.75rem 1rem; background: #fff3cd; border-left: 4px solid #ffc107; border-radius: 8px; font-size: 0.85rem; color: #856404; }
.step-tracker { display: flex; align-items: center; justify-content: center; margin: 2rem 0; padding: 1.5rem; background: #fff; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.step-item { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; color: #aaa; font-size: 0.85rem; transition: all 0.3s; }
.step-item.active { color: #667eea; transform: scale(1.05); }
.step-item.done { color: #4caf50; }
.step-icon { font-size: 1.8rem; }
.step-connector { width: 50px; height: 3px; background: #e0e0e0; margin: 0 1rem; margin-bottom: 1.5rem; }
.step-connector.done { background: #4caf50; }

/* Result Section */
.result-section { margin-top: 2rem; animation: slideUp 0.4s ease; }
@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.result-section h2 { font-size: 1.3rem; margin-bottom: 1rem; color: #333; display: flex; align-items: center; gap: 0.5rem; }
.result-card { background: #fff; border-radius: 16px; padding: 2rem; box-shadow: 0 4px 20px rgba(0,0,0,0.08); margin-bottom: 1.5rem; }
.summary { font-size: 1.05rem; color: #333; margin-bottom: 1.5rem; line-height: 1.7; }
.tags { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.5rem; }
.tag { background: linear-gradient(135deg, #ede9fe 0%, #e0e7ff 100%); color: #7c3aed; padding: 0.4rem 1rem; border-radius: 20px; font-size: 0.85rem; font-weight: 500; }
.highlights { display: flex; flex-direction: column; gap: 1rem; }
.highlight { padding: 1rem; background: linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%); border-radius: 12px; font-size: 0.95rem; line-height: 1.6; border-left: 4px solid #667eea; }
.highlight strong { color: #667eea; }
.image-prompt { font-style: italic; color: #555; font-size: 0.95rem; line-height: 1.6; padding: 1rem; background: #f8f9fa; border-radius: 8px; }
.image-note { margin-top: 1rem; font-size: 0.85rem; color: #888; }
.suggestions { display: flex; flex-direction: column; gap: 1rem; }
.suggestion-item { display: flex; align-items: flex-start; gap: 1rem; background: #fff; padding: 1.25rem; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); transition: all 0.2s; }
.suggestion-item:hover { transform: translateX(4px); box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
.sug-emoji { font-size: 1.8rem; flex-shrink: 0; }
.suggestion-item strong { display: block; margin-bottom: 0.4rem; font-size: 1rem; color: #333; }
.suggestion-item p { font-size: 0.9rem; color: #666; line-height: 1.5; margin: 0; }
.suggestion-item.goal { border-left: 4px solid #667eea; }
.suggestion-item.career { border-left: 4px solid #4caf50; }
.suggestion-item.learning { border-left: 4px solid #ff9800; }
.suggestion-item.network { border-left: 4px solid #e91e63; }
</style>
