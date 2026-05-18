# 🎯 面试速查表

## 1 分钟项目介绍

> "我最近做了一个基于 LangChain 和通义千问多模态大模型的 AI 智能体项目。
>
> **核心功能**是用户上传数据后，AI 自动完成三件事：智能解析数据亮点、生成个性化配图、推送定制建议。
>
> **技术架构**上，后端用 LangGraph 编排 Agent 工作流，通过 SSE 实现流式推送；前端 Vue3 + Pinia 做状态管理，实时展示处理进度。
>
> **高级特性**包括：
> - **记忆管理系统**：短期记忆 + 长期记忆双层架构，支持记忆巩固和语义搜索
> - **上下文窗口管理**：智能 Token 截断，保证对话连贯性
> - **用户画像持久化**：从交互数据自动提取用户特征和行为模式
> - **智能体反思机制**：任务执行后自我评估，持续优化策略
>
> **难点**在于多模型协同——解析用高温度模型保证创意，决策用低温度模型保证稳定性。还实现了完整的错误处理和状态追踪。
>
> 这个项目让我深入理解了 Agent 编排、Prompt 工程、记忆管理和上下文窗口优化的设计模式。"

---

## 技术栈关键词

## 技术栈关键词

| 分类 | 技术 | 考察点 |
|------|------|--------|
| AI 框架 | LangChain.js + LangGraph | Agent 编排、Tool 调用、State 管理 |
| 大模型 | 通义千问 Qwen-VL-Plus | 多模态理解、Prompt 工程 |
| 后端 | Node.js + Express | RESTful API、SSE、中间件 |
| 前端 | Vue3 + Pinia + Vite | Composition API、状态管理 |
| 通信 | SSE | 单向实时推送、流式响应 |
| 部署 | Docker + 云平台 | 容器化、CI/CD |
| **记忆管理** | **自研记忆系统** | **短期/长期记忆、记忆巩固、语义搜索** |
| **上下文** | **Token 窗口管理** | **智能截断、重要性排序、上下文压缩** |
| **用户画像** | **特征提取引擎** | **行为模式分析、技能标签、目标追踪** |
| **反思机制** | **自我评估系统** | **任务反思、错误分析、策略优化** |

---

## 高频面试题

### Q1: 为什么选择 LangGraph？

**回答要点**:
- 支持状态机，便于管理工作流
- 可视化调试工具
- 易于扩展新 Tool
- 支持条件分支和循环

### Q2: SSE 和 WebSocket 怎么选？

**回答要点**:
- SSE 更简单，原生支持断线重连
- 适合单向推送（服务器→客户端）
- WebSocket 适合双向通信场景
- 本项目只需推送进度，SSE 足够

### Q3: 如何处理大模型的不稳定性？

**回答要点**:
- 温度参数调优（创意任务 0.7-0.8，决策任务 0.3-0.5）
- JSON 输出格式约束 + 解析容错
- 超时重试机制
- 降级方案（Mock 模式）

### Q4: Prompt 怎么设计的？

**回答要点**:
- 角色设定（"你是一位资深数据分析师"）
- 输出格式约束（"请只输出 JSON"）
- Few-shot 示例（可选）
- 系统指令 + 用户数据分离

### Q5: 前端状态怎么管理？

**回答要点**:
- Pinia store 统一管理
- 组件通过 getter 响应式更新
- actions 处理异步逻辑
- 支持重置和持久化

### Q6: 如何优化响应速度？

**回答要点**:
- 流式输出，避免长时间等待
- 并行调用非依赖任务
- 缓存热点数据
- 按需加载组件

### Q7: 记忆管理系统是如何设计的？ ⭐新增

**回答要点**:
- **双层架构**：短期记忆（工作记忆）+ 长期记忆（持久化）
- **记忆巩固**：重要的短期记忆自动转为长期记忆
- **遗忘机制**：删除低重要性的老旧记忆，节省空间
- **语义搜索**：基于关键词和标签匹配快速检索相关记忆
- **重要性评分**：1-10 分，根据访问频率和任务类型动态调整

**代码示例**:
```javascript
// 短期记忆 → 长期记忆的巩固逻辑
async consolidateMemories() {
  const memoriesToConsolidate = this.shortTermMemories
    .filter(m => m.importance >= this.importanceThreshold);
  
  for (const memory of memoriesToConsolidate) {
    await this.addLongTermMemory(memory.content, {
      importance: memory.importance,
      tags: memory.tags,
    });
  }
}
```

### Q8: 上下文窗口如何管理？ ⭐新增

**回答要点**:
- **Token 估算**：中文 1 字≈1.5 tokens，英文 1 词≈1.3 tokens
- **智能截断**：优先删除最早的消息，保留最近的上下文
- **重要性排序**：重要的系统提示和记忆优先保留
- **安全边际**：预留 500 tokens 余量，防止超出限制
- **实时统计**：显示当前 Token 使用率，帮助调试

**代码示例**:
```javascript
truncateIfNeeded() {
  let totalTokens = this.calculateTotalTokens();
  const maxAllowed = this.config.maxTokens - safetyMargin;

  while (totalTokens > maxAllowed && this.messages.length > 0) {
    const removed = this.messages.shift(); // 删除最早的消息
    totalTokens -= removed.tokenCount;
  }
}
```

### Q9: 用户画像如何生成？ ⭐新增

**回答要点**:
- **基本信息提取**：姓名、职业、公司等结构化字段
- **技能标签分析**：从 achievements 中提取关键技能
- **行为模式识别**：通过正则匹配识别领导力、创新能力等
- **目标追踪**：记录用户的目标并跟踪完成状态
- **完整度评分**：计算画像字段的填充比例

**应用场景**:
- 个性化推荐
- 定制化建议生成
- 用户分群分析

### Q10: 智能体反思机制有什么作用？ ⭐新增

**回答要点**:
- **任务评估**：执行后自动评估成功/部分成功/失败
- **洞察生成**：分析失败原因，提取改进建议
- **经验积累**：将反思记录转为长期记忆，避免重复错误
- **策略优化**：根据历史反思调整未来任务的执行策略

**示例**:
```javascript
// 任务失败时的反思
if (reflection.evaluation === 'failure') {
  improvements.push('提供更详细的输入数据');
  improvements.push('分解任务为更小的步骤');
  improvements.push('添加错误处理和重试机制');
}
```

---

## 演示流程（3 分钟）

### 步骤 1: 开场（30 秒）

> "这是一个 AI 智能体工作台，支持数据智能解析、个性化图片生成和定制建议推送。"

**动作**: 打开页面，展示首页

---

### 步骤 2: 选择演示用例（30 秒）

> "我先选择一个演示用例，比如互联网产品经理。"

**动作**: 点击"互联网产品经理"卡片

---

### 步骤 3: 切换 Mock 模式（30 秒）

> "项目支持 Mock 模式，无需 API Key 也能演示。"

**动作**: 点击"🎭 Mock 模式"按钮

---

### 步骤 4: 启动智能体（1 分钟）

> "点击启动后，AI 会依次完成数据解析、图片生成、建议推送三个步骤。"

**动作**: 点击"🚀 启动智能体"

**讲解**:
- "📊 智能解析：提炼核心亮点"
- "🎨 个性图片：生成配图提示词"
- "💡 定制建议：职业发展、能力提升建议"

---

### 步骤 5: 展示记忆管理（30 秒） ⭐新增

> "处理完成后，记忆管理系统会自动记录本次交互。"

**动作**: 滚动到页面底部的"🧠 记忆管理中心"

**讲解**:
- "短期记忆记录当前对话"
- "长期记忆存储用户画像"
- "可以看到画像完整度、技能标签、行为模式"

---

### 步骤 6: 展示结果（30 秒）

> "可以看到，AI 自动生成了结构化解析结果、图片提示词和 5 条定制建议。"

**动作**: 滚动展示各模块结果

---

### 收尾（30 秒）

> "这个项目让我深入理解了 Agent 编排、多模型协同、记忆管理和上下文优化的设计模式。代码已开源，支持 Docker 容器化部署。"

---

## 代码走读重点

### 1. Agent 编排（server/src/agents/dataAgent.js）

```javascript
// 核心实现
const tools = [parseUserDataTool, generateImageTool, generateSuggestionsTool];
const agent = createReactAgent({ llm: model, tools });
```

**讲解点**: ReAct 模式、Tool 注册机制

### 2. SSE 流式传输（server/src/streaming/sse.js）

```javascript
// SSE 输出
res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
```

**讲解点**: 事件格式、前端 EventSource 监听

### 3. Prompt 工程（server/src/tools/parseTool.js）

```javascript
// Prompt 设计
const prompt = `你是一位资深数据分析师...要求输出结构化 JSON...`;
```

**讲解点**: 角色设定、格式约束

### 4. 前端状态管理（client/src/stores/agentStore.js）

```javascript
// Pinia store
export const useAgentStore = defineStore('agent', {
  state: () => ({ userData, parsedData, ... }),
  actions: { setUserData, setParsedData, ... }
});
```

**讲解点**: 状态集中管理、响应式更新

---

## 项目亮点提炼

1. **完整的 AI 工作流** — 不是单一 API 调用，而是多 Agent 协作
2. **实时用户体验** — SSE 流式推送处理进度，避免等待焦虑
3. **工程化实践** — 模块化设计、错误边界处理、环境变量配置
4. **可扩展架构** — 新增 Tool 只需注册，无需修改 Agent 核心逻辑
5. **Mock 模式** — 无 API Key 也能演示，降低面试门槛

---

## 加分项

- 提到 LangGraph 的状态机设计
- 解释 SSE 和 WebSocket 的选型理由
- 展示 Docker 部署能力
- 说明多模型路由策略（温度参数调优）
- 提到 Prompt 工程的实践经验

---

## 应急方案

### 如果网络不稳定

- 使用本地启动：`./deploy.sh` → 选择本地模式
- 使用 Mock 模式：无需 API Key
- 准备录屏：提前录制演示视频

### 如果 API Key 失效

- 切换到 Mock 模式
- 解释："出于成本考虑，今天使用 Mock 模式演示"

### 如果代码运行报错

- 检查控制台日志
- 重启服务：`npm run dev`
- 使用备用演示账号

---

## 简历描述模板

**项目名称**: LangChain Qwen 多模态 AI 智能体

**技术栈**: LangChain.js + LangGraph + Vue3 + Pinia + SSE + Docker

**项目描述**:
- 基于 LangChain 构建 AI 智能体，集成通义千问多模态大模型
- 实现数据智能解析、个性化图片生成、定制建议推送三大核心功能
- 使用 LangGraph 编排 Agent 工作流，SSE 实现流式进度推送
- 前端 Vue3 + Pinia 实现响应式状态管理
- 支持 Docker 容器化部署和云平台一键部署

**技术亮点**:
- 多模型协同策略，不同任务选择不同温度参数
- Prompt 工程优化，JSON 输出格式化与容错处理
- SSE 流式传输，提升用户体验
- Mock 模式设计，降低演示门槛

---

## 最后检查清单

- [ ] 本地服务能正常启动
- [ ] Mock 模式能正常工作
- [ ] 演示数据加载正常
- [ ] 准备好面试话术
- [ ] 测试过完整演示流程
- [ ] 准备好应急方案（录屏/本地启动）

**祝面试顺利！** 🎉
