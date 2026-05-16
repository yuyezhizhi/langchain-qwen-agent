#!/bin/bash
# =============================================
#  快速启动脚本 - 面试 Demo 专用
# =============================================

set -e

echo ""
echo "============================================="
echo "  🚀 LangChain Qwen Agent 快速启动"
echo "============================================="
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
  echo "❌ 未安装 Node.js，请先安装 Node.js 18+"
  exit 1
fi

echo "✅ Node.js 版本：$(node -v)"
echo ""

# 选择启动模式
echo "请选择启动模式:"
echo "1. Mock 模式（推荐 - 无需 API Key）"
echo "2. 真实模式（需要配置 QWEN_API_KEY）"
echo ""
read -p "输入选项 (1/2): " mode

if [ "$mode" = "1" ]; then
  echo ""
  echo "🎭 启动 Mock 模式..."
  echo ""
  
  # 后端
  cd server
  echo "📦 安装后端依赖..."
  npm install --silent
  echo "🚀 启动后端服务..."
  npm run dev &
  BACKEND_PID=$!
  cd ..
  
  # 前端
  cd client
  echo "📦 安装前端依赖..."
  npm install --silent
  echo "🚀 启动前端服务..."
  npm run dev &
  FRONTEND_PID=$!
  cd ..
  
  echo ""
  echo "============================================="
  echo "  ✅ 服务启动完成！"
  echo "============================================="
  echo ""
  echo "  🌐 前端地址：http://localhost:5173"
  echo "  🔧 后端地址：http://localhost:3000"
  echo "  🎭 模式：Mock（无需 API Key）"
  echo ""
  echo "  💡 提示:"
  echo "     - 点击'🎭 Mock 模式'按钮切换模式"
  echo "     - 选择演示用例快速体验"
  echo "     - 按 Ctrl+C 停止服务"
  echo ""
  
  # 等待进程
  wait $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
  
else
  echo ""
  echo "🔐 启动真实模式..."
  echo ""
  
  # 检查 .env
  if [ ! -f server/.env ]; then
    echo "⚠️  未找到 server/.env 文件"
    echo ""
    echo "请先配置 API Key:"
    echo "  1. cd server"
    echo "  2. cp .env.example .env"
    echo "  3. 编辑 .env，填入 QWEN_API_KEY"
    echo ""
    read -p "按任意键继续..."
  fi
  
  # 后端
  cd server
  echo "📦 安装后端依赖..."
  npm install --silent
  echo "🚀 启动后端服务..."
  npm run dev &
  BACKEND_PID=$!
  cd ..
  
  # 前端
  cd client
  echo "📦 安装前端依赖..."
  npm install --silent
  echo "🚀 启动前端服务..."
  npm run dev &
  FRONTEND_PID=$!
  cd ..
  
  echo ""
  echo "============================================="
  echo "  ✅ 服务启动完成！"
  echo "============================================="
  echo ""
  echo "  🌐 前端地址：http://localhost:5173"
  echo "  🔧 后端地址：http://localhost:3000"
  echo "  🔐 模式：真实（需要 API Key）"
  echo ""
  echo "  💡 提示:"
  echo "     - 确保 server/.env 已配置 QWEN_API_KEY"
  echo "     - 按 Ctrl+C 停止服务"
  echo ""
  
  # 等待进程
  wait $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
fi
