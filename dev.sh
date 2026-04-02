#!/bin/bash

# Starpact 项目开发脚本

set -e

echo "🌟 Starpact 开发工具"
echo "===================="
echo ""

case "$1" in
  install)
    echo "📦 安装依赖..."
    echo "后端依赖..."
    cd server && npm install
    echo "前端依赖..."
    cd ../client && npm install
    echo "✅ 安装完成"
    ;;
  
  dev)
    echo "🚀 启动开发环境..."
    echo "启动后端 (端口 31742)..."
    cd server && npm run dev &
    sleep 2
    echo "启动前端 (端口 25173)..."
    cd ../client && npm run dev
    ;;
  
  test)
    echo "🧪 运行测试..."
    echo "后端测试..."
    cd server && npm test
    echo "前端测试..."
    cd ../client && npm test
    echo "E2E 测试..."
    npm run test:e2e
    ;;
  
  build)
    echo "🏗️ 构建项目..."
    echo "构建后端..."
    cd server && npm run build
    echo "构建前端..."
    cd ../client && npm run build
    echo "✅ 构建完成"
    ;;
  
  migrate)
    echo "🗄️ 运行数据库迁移..."
    cd server && npx prisma migrate dev
    ;;
  
  studio)
    echo "🔍 启动 Prisma Studio..."
    cd server && npx prisma studio
    ;;
  
  clean)
    echo "🧹 清理构建文件..."
    rm -rf server/dist
    rm -rf client/dist
    rm -rf server/node_modules
    rm -rf client/node_modules
    echo "✅ 清理完成"
    ;;
  
  *)
    echo "用法：./dev.sh [命令]"
    echo ""
    echo "可用命令:"
    echo "  install   - 安装依赖"
    echo "  dev       - 启动开发环境"
    echo "  test      - 运行所有测试"
    echo "  build     - 构建项目"
    echo "  migrate   - 运行数据库迁移"
    echo "  studio    - 启动 Prisma Studio"
    echo "  clean     - 清理构建文件"
    echo ""
    ;;
esac
