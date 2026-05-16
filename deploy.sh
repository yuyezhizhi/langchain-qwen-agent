#!/bin/bash
# =============================================
#  一键部署脚本 - LangChain Qwen Agent
#  支持：Vercel + Railway 部署
# =============================================

set -e

echo "🚀 开始部署 LangChain Qwen Agent..."

# 检查必要工具
check_command() {
  if ! command -v $1 &> /dev/null; then
    echo "❌ 未找到 $1，请先安装：npm install -g $1"
    exit 1
  fi
}

# 检查依赖
echo "📦 检查部署工具..."
check_command vercel
check_command gh

# 确认部署目标
echo ""
echo "请选择部署方式:"
echo "1. Vercel (前端) + Railway (后端)"
echo "2. 仅本地启动预览"
read -p "输入选项 (1/2): " deploy_choice

if [ "$deploy_choice" = "2" ]; then
  echo "🏠 启动本地预览模式..."
  
  # 后端
  cd server
  if [ ! -f .env ]; then
    cp .env.example .env
    echo "⚠️  请编辑 server/.env 填入 API Key"
  fi
  npm install &
  BACKEND_PID=$!
  
  # 前端
  cd ../client
  npm install &
  FRONTEND_PID=$!
  
  wait $BACKEND_PID
  wait $FRONTEND_PID
  
  echo ""
  echo "✅ 本地服务启动完成！"
  echo "   前端：http://localhost:5173"
  echo "   后端：http://localhost:3000"
  exit 0
fi

# =============================================
#  Vercel + Railway 部署
# =============================================

# 1. 部署前端到 Vercel
echo ""
echo "📦 部署前端到 Vercel..."
cd client

# 修改 vite.config.js 使用环境变量
cat > vite.config.js << 'EOF'
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
EOF

vercel deploy --prod --yes
FRONTEND_URL=$(vercel ls --all | grep -o 'https://[^"]*' | head -1)
echo "✅ 前端部署完成：$FRONTEND_URL"

cd ..

# 2. 部署后端到 Railway
echo ""
echo "📦 部署后端到 Railway..."
echo "   请手动在 Railway 创建项目：https://railway.app"
echo "   1. New Project -> Deploy from GitHub repo"
echo "   2. 选择本项目仓库"
echo "   3. 设置环境变量:"
echo "      - QWEN_API_KEY"
echo "      - PORT=3000"
echo "      - CLIENT_URL=$FRONTEND_URL"
echo ""
read -p "输入 Railway 生成的公网地址 (如 https://xxx.railway.app): " RAILWAY_URL

# 3. 更新前端环境变量
echo ""
echo "🔧 更新前端 API 地址..."
cd client
cat > .env << EOF
VITE_API_URL=$RAILWAY_URL
EOF

# 重新部署前端
vercel deploy --prod --yes

echo ""
echo "============================================="
echo "✅ 部署完成！"
echo "============================================="
echo "前端地址：$(vercel ls --all | grep -o 'https://[^"]*' | head -1)"
echo "后端地址：$RAILWAY_URL"
echo ""
echo "📝 下一步:"
echo "   1. 访问前端地址测试"
echo "   2. 检查 Railway 控制台日志"
echo "   3. 如需自定义域名，在 Vercel/Railway 控制台配置"
