# 🚀 Demo 部署指南

本文档提供多种部署方案，从快速本地预览到云平台正式上线。

---

## 📋 目录

1. [本地快速预览](#1-本地快速预览)
2. [Docker 容器化部署](#2-docker-容器化部署)
3. [云平台部署](#3-云平台部署)
4. [Mock 模式](#4-mock 模式)

---

## 1. 本地快速预览

### 方式 A：一键启动脚本

```bash
# 授予执行权限
chmod +x deploy.sh

# 运行脚本
./deploy.sh
```

选择 `2. 仅本地启动预览`，自动安装依赖并启动服务。

### 方式 B：手动启动

```bash
# 1. 后端服务
cd server
npm install
cp .env.example .env  # 如需真实 API，填入 QWEN_API_KEY
npm run dev

# 2. 前端服务（新终端）
cd client
npm install
npm run dev
```

访问 `http://localhost:5173`

---

## 2. Docker 容器化部署

### 完整模式（需要 API Key）

```bash
# 设置环境变量
export QWEN_API_KEY=your_api_key_here

# 启动容器
docker-compose up -d
```

访问 `http://localhost:80`

### Mock 模式（无需 API Key）

```bash
# 使用 Mock 配置启动
docker-compose -f docker-compose.mock.yaml up
```

访问 `http://localhost:80`

### 构建镜像

```bash
# 后端镜像
docker build -t qwen-agent-server ./server

# 前端镜像
docker build -t qwen-agent-client ./client
```

---

## 3. 云平台部署

### 方案 A: Vercel + Railway（推荐）

**特点**: 免费额度够用，全球 CDN，自动 HTTPS

#### 步骤 1: 部署后端到 Railway

1. 访问 [Railway](https://railway.app)
2. New Project → Deploy from GitHub repo
3. 选择本项目仓库
4. 设置环境变量:
   - `QWEN_API_KEY`: 你的阿里云百炼 API Key
   - `PORT`: 3000
   - `CLIENT_URL`: Vercel 分配的域名（后续填入）
5. 部署完成后复制 Railway 分配的公网地址（如 `https://xxx.railway.app`）

#### 步骤 2: 部署前端到 Vercel

```bash
# 安装 Vercel CLI
npm install -g vercel

# 登录
vercel login

# 进入前端目录
cd client

# 创建 .env 文件
cat > .env << EOF
VITE_API_URL=https://your-railway-app.railway.app
EOF

# 部署
vercel deploy --prod
```

#### 步骤 3: 更新 CORS 配置

回到 Railway 控制台，更新 `CLIENT_URL` 为 Vercel 分配的域名。

**完成!** 现在可以访问 Vercel 分配的域名进行演示。

---

### 方案 B: Zeabur（全栈部署）

**特点**: 一站式部署，支持环境变量，免费额度

1. 访问 [Zeabur](https://zeabur.com)
2. 登录并连接 GitHub
3. Deploy Service → 选择本项目
4. 分别部署 `server` 和 `client` 目录
5. 设置环境变量:
   - Server: `QWEN_API_KEY`, `PORT=3000`
   - Client: `VITE_API_URL=<server 地址>`
6. 部署完成后访问分配域名

---

### 方案 C: Render（纯后端）

**特点**: 免费额度，支持 Docker

1. 访问 [Render](https://render.com)
2. New Web Service → Connect Repository
3. Build Command: `cd server && npm install`
4. Start Command: `cd server && npm start`
5. 设置环境变量 `QWEN_API_KEY`
6. 部署完成后配置前端 API 地址

---

### 方案 D: Netlify + Railway

类似 Vercel + Railway 方案：

```bash
# 前端部署到 Netlify
cd client
npm install -g netlify-cli
netlify deploy --prod
```

后端依然部署到 Railway。

---

## 4. Mock 模式

### 本地 Mock

前端已内置 Mock 模式开关，点击 "🎭 Mock 模式" 按钮即可切换。

### 后端 Mock API

```bash
# 后端启动后，访问 Mock 接口
curl http://localhost:3000/api/mock/health

# 测试 Mock pipeline
curl -X POST http://localhost:3000/api/mock/pipeline \
  -H "Content-Type: application/json" \
  -d '{"userData":{"name":"测试用户"}}'
```

### Docker Mock

```bash
docker-compose -f docker-compose.mock.yaml up
```

---

## 📊 面试演示脚本

### 3 分钟快速演示

**开场** (30 秒):
> "这是一个基于 LangChain 和通义千问多模态大模型的 AI 智能体项目，支持数据智能解析、个性化图片生成和定制建议推送。"

**演示流程** (2 分钟):

1. **选择演示用例**：点击"互联网产品经理"卡片
2. **切换 Mock 模式**：点击"🎭 Mock 模式"按钮（展示无 API Key 也能运行）
3. **启动智能体**：点击"🚀 启动智能体"
4. **讲解输出结果**：
   - 📊 解析结果：亮点提炼、标签、趋势分析
   - 🎨 个性图片：AI 生成的图片提示词
   - 💡 定制建议：职业发展、能力提升、人脉拓展

**技术亮点** (30 秒):
> "项目使用 LangGraph 编排 Agent 工作流，SSE 实现流式推送，Vue3 + Pinia 做状态管理。支持 Docker 容器化部署和云平台一键部署。"

### 备用方案

如遇网络问题：
1. 使用本地启动：`./deploy.sh` 选择本地模式
2. 使用 Mock 模式：无需 API Key
3. 准备录屏：提前录制演示视频

---

## 🔧 常见问题

### Q: 没有 API Key 怎么办？
A: 使用 Mock 模式，点击前端"🎭 Mock 模式"按钮即可。

### Q: Railway 部署失败？
A: 检查日志，确保 `QWEN_API_KEY` 配置正确，端口设置为 3000。

### Q: 前端无法连接后端？
A: 检查 CORS 配置，确保后端的 `CLIENT_URL` 包含前端域名。

### Q: Docker 启动失败？
A: 检查端口占用，确保 80 和 3000 端口未被占用。

### Q: 如何自定义域名？
A: 在 Vercel/Railway 控制台配置自定义域名，添加 CNAME 记录。

---

## 📦 资源清单

| 资源 | 链接 | 用途 |
|------|------|------|
| 阿里云百炼 | https://bailian.console.aliyun.com | 获取 Qwen API Key |
| Railway | https://railway.app | 后端托管 |
| Vercel | https://vercel.com | 前端托管 |
| Zeabur | https://zeabur.com | 全栈托管 |
| GitHub 仓库 | 本项目 | 代码部署 |

---

## 🎯 下一步

1. ✅ 选择部署方案
2. ✅ 准备 API Key（或使用 Mock）
3. ✅ 执行部署
4. ✅ 测试访问
5. ✅ 准备面试演示

**祝面试顺利！** 🎉
