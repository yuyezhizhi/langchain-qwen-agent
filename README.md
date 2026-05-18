# LangChain Qwen Multi-Modal Agent

> 基于 LangChain.js 构建的轻量智能体，集成通义千问多模态大模型
> 实现：数据智能解析 · 个性化图片生成 · 定制化建议推送
> 技术栈：Node.js + LangChain.js + LangGraph + Express + SSE + Qwen + Vue3

[![Deploy](https://img.shields.io/badge/deploy-railway-0099cc?style=flat&logo=railway)](https://railway.app)
[![Vue](https://img.shields.io/badge/vue-3.5-4fc08d?style=flat&logo=vue.js)](https://vuejs.org)
[![LangChain](https://img.shields.io/badge/langchain-0.3-1c3c3c?style=flat)](https://js.langchain.com)

## 🚀 快速开始

### 方式一：一键启动（推荐）

```bash
# 克隆项目
git clone <repo-url>
cd langchain-qwen-agent

# 启动服务（选择 Mock 模式无需 API Key）
./start.sh
```

访问 `http://localhost:5173`

### 方式二：手动启动

```bash
# 后端
cd server
npm install
cp .env.example .env  # 填入 QWEN_API_KEY
npm run dev

# 前端（新终端）
cd client
npm install
npm run dev
```

### 方式三：Docker 部署

```bash
# Mock 模式（无需 API Key）
docker-compose -f docker-compose.mock.yaml up

# 真实模式
export QWEN_API_KEY=your_key
docker-compose up
```

---

## 三大核心服务

1. **智能解析** — 输入用户数据，AI 提炼核心亮点与发展趋势
2. **个性图片** — 生成贴合用户数据特征的个性化配图
3. **定制建议** — 推送个性化建议、场景化祝福、行动指引

---

## 技术架构

```
client (Vue3)  →  server (Express + LangChain.js + LangGraph)
                    ├── /api/parse        → 智能解析
                    ├── /api/generate-image → 个性图片生成
                    ├── /api/suggest      → 定制化建议
                    └── /api/stream-events → SSE 流式事件
```

### 技术栈详情

| 分层 | 技术 | 说明 |
|------|------|------|
| **AI 层** | LangChain.js + LangGraph | Agent 编排、Tool 调用 |
| **模型层** | Qwen-VL-Plus | 通义千问多模态大模型 |
| **后端** | Node.js + Express | RESTful API、SSE |
| **前端** | Vue3 + Pinia + Vite | Composition API、状态管理 |
| **通信** | SSE | 服务器推送事件 |
| **部署** | Docker + 云平台 | 容器化部署 |

---

## 📋 API 接口

| 接口 | 方法 | 说明 |
|:---|:---|:---|
| `/api/parse` | POST | 解析用户数据，提炼亮点与趋势 |
| `/api/generate-image` | POST | 生成个性化图片 |
| `/api/suggest` | POST | 生成定制化建议 |
| `/api/stream-events` | GET/POST | SSE 流式事件（智能体推理过程） |
| `/api/mock/pipeline` | POST | Mock 模式完整流程 |
| `/health` | GET | 健康检查 |

---

## 🎯 面试演示

### 3 分钟演示流程

1. **选择演示用例** - 点击预设卡片（如"互联网产品经理"）
2. **切换 Mock 模式** - 无需 API Key 也能演示
3. **启动智能体** - 观察三步处理流程
4. **展示结果** - 解析结果、图片提示词、定制建议

### 演示脚本

```bash
# 快速启动 Mock 模式
./start.sh  # 选择选项 1

# 访问 http://localhost:5173
# 在浏览器控制台执行自动演示脚本
runDemoScript()
```

详细面试指南见 [INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md)

---

## 📦 部署方案

### 本地部署
```bash
./start.sh
```

### Docker 部署
```bash
docker-compose -f docker-compose.mock.yaml up  # Mock 模式
docker-compose up                               # 真实模式
```

### 云平台部署

详见 [DEPLOYMENT.md](./DEPLOYMENT.md)

- **Vercel + Railway** - 免费额度，全球 CDN
- **Zeabur** - 全栈部署，一键发布
- **Render** - 纯后端托管

---

## 📁 项目结构

```
.
├── server/
│   ├── src/
│   │   ├── agents/          # LangGraph 智能体定义
│   │   ├── models/          # Qwen 模型封装
│   │   ├── tools/           # 工具集（解析/图片生成/建议）
│   │   ├── state/           # LangGraph 状态管理
│   │   ├── streaming/       # SSE 流式传输
│   │   ├── routes/          # Express 路由
│   │   ├── mock/            # Mock 模式数据生成
│   │   └── utils/           # 工具函数
│   ├── config/              # 环境变量 & 配置
│   └── index.js             # 服务入口
└── client/
    ├── src/
    │   ├── views/           # 页面视图
    │   ├── components/      # 通用组件
    │   ├── stores/          # Pinia 状态管理
    │   ├── composables/     # 组合式逻辑
    │   ├── services/        # API 调用层
    │   └── router/          # Vue-Router 路由
    ├── demo-data.js         # 演示数据
    └── demo-script.js       # 自动演示脚本
```

---

## 🎭 Mock 模式

项目内置 Mock 模式，无需 API Key 也能演示：

- 前端点击 "🎭 Mock 模式" 按钮切换
- 后端提供 `/api/mock/*` 接口
- Docker 提供 `docker-compose.mock.yaml` 配置

---

## 🔧 环境变量

### 后端配置 (server/.env)

```bash
# API Key（真实模式需要）
QWEN_API_KEY=your_key_here

# 模型配置
MODEL_NAME=qwen-vl-plus
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# 服务配置
PORT=3000
CLIENT_URL=http://localhost:5173
```

详见 [server/.env.example](./server/.env.example)

---

## 📚 文档

- [部署指南](./DEPLOYMENT.md) - 本地/Docker/云平台部署
- [面试指南](./INTERVIEW_GUIDE.md) - 面试话术、演示流程、高频考题

---

## 🎯 技术亮点

1. **LangGraph 工作流编排** - 多 Tool 协同、状态管理
2. **SSE 流式推送** - 实时进度更新、优化用户体验
3. **多模型路由策略** - 不同任务选择不同温度参数
4. **Prompt 工程优化** - JSON 输出格式化与容错处理
5. **Mock 模式设计** - 无 API Key 也能演示

### 🧠 高级特性（新增）

6. **记忆管理系统** - 短期/长期记忆双层架构，支持记忆巩固和语义搜索
7. **上下文窗口管理** - 智能 Token 截断，保证对话连贯性
8. **用户画像持久化** - 从交互数据自动提取用户特征和行为模式
9. **智能体反思机制** - 任务执行后自我评估，持续优化策略

### API 接口

| 接口 | 方法 | 说明 |
|:---|:---|:---|
| `/api/parse` | POST | 解析用户数据，提炼亮点与趋势 |
| `/api/generate-image` | POST | 生成个性化图片 |
| `/api/suggest` | POST | 生成定制化建议 |
| `/api/stream-events` | GET/POST | SSE 流式事件（智能体推理过程） |
| `/api/mock/pipeline` | POST | Mock 模式完整流程 |
| `/api/memory/stats` | GET | 记忆统计信息 ⭐ |
| `/api/memory/context` | GET | 导出上下文 ⭐ |
| `/api/memory/add` | POST | 添加记忆 ⭐ |
| `/api/memory/search` | GET | 语义搜索记忆 ⭐ |
| `/api/profile/summary` | GET | 获取用户画像 ⭐ |
| `/api/reflection/summary` | GET | 获取反思总结 ⭐ |
| `/health` | GET | 健康检查 |

---

## 🤝 贡献

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交改动 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

---

## 📝 许可证

MIT License

---

## 🙏 致谢

- [LangChain.js](https://js.langchain.com)
- [通义千问](https://tongyi.aliyun.com)
- [Vue.js](https://vuejs.org)
- [Vite](https://vitejs.dev)

---

**Made with ❤️ by [Your Name]**
