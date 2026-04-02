#!/bin/bash
# Starpact E2E 测试运行脚本

set -e

echo "🚀 启动 Starpact E2E 测试..."

# 1. 增加文件监视器限制
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p

# 2. 启动后端
echo "📦 启动后端服务..."
cd /home/admin/projects/starpact/server
npm run dev > /tmp/server.log 2>&1 &
SERVER_PID=$!
echo "后端 PID: $SERVER_PID"

# 3. 启动前端
echo "🎨 启动前端服务..."
cd /home/admin/projects/starpact/client
npm run dev > /tmp/client.log 2>&1 &
CLIENT_PID=$!
echo "前端 PID: $CLIENT_PID"

# 4. 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 5. 检查服务
echo "🔍 检查服务状态..."
curl -s http://localhost:31742/health || echo "后端未就绪"
curl -s http://localhost:25173 || echo "前端未就绪"

# 6. 运行 Playwright 测试
echo "🎭 运行 Playwright E2E 测试..."
cd /home/admin/projects/starpact
npx playwright test --reporter=list

# 7. 清理
echo "🧹 清理服务..."
kill $SERVER_PID $CLIENT_PID 2>/dev/null || true

echo "✅ 测试完成！"
