# LangChain Qwen Multi-Modal Agent

> 基于 LangChain.js 构建的轻量智能体，集成通义千问多模态大模型
> 实现：数据智能解析 · 个性化图片生成 · 定制化建议推送
> 技术栈：Node.js + LangChain.js + LangGraph + Express + SSE + Qwen + Vue3

## 三大核心服务

1. **智能解析** — 输入用户数据，AI 提炼核心亮点与发展趋势
2. **个性图片** — 生成贴合用户数据特征的个性化配图
3. **定制建议** — 推送个性化建议、场景化祝福、行动指引

## 技术架构

```
client (Vue3)  →  server (Express + LangChain.js + LangGraph)
                    ├── /api/parse        → 智能解析
                    ├── /api/generate-image → 个性图片生成
                    ├── /api/suggest      → 定制化建议
                    └── /api/stream-events → SSE流式事件
```

## 快速开始

### 前置依赖

- Node.js ≥ 18
- 通义千问 API Key ([阿里云百炼](https://bailian.console.aliyun.com))

### 后端启动

```bash
cd server
cp .env.example .env  # 填入 QWEN_API_KEY
npm install
npm run dev
```

### 前端启动

```bash
cd client
npm install
npm run dev
```

访问 `http://localhost:5173`

## 项目结构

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
│   │   └── utils/           # 工具函数
│   ├── config/              # 环境变量 & 配置
│   └── index.js             # 服务入口
└── client/
    └── src/
        ├── views/           # 页面视图
        ├── components/      # 通用组件
        ├── stores/          # Pinia 状态管理
        ├── composables/      # 组合式逻辑
        ├── services/         # API 调用层
        └── router/           # Vue-Router 路由
```

## API 接口

| 接口 | 方法 | 说明 |
|:---|:---|:---|
| `/api/parse` | POST | 解析用户数据，提炼亮点与趋势 |
| `/api/generate-image` | POST | 生成个性化图片 |
| `/api/suggest` | POST | 生成定制化建议 |
| `/api/stream-events` | GET | SSE 流式事件（智能体推理过程） |

## 许可证

MIT
