# 🚀 Starpact 生产环境部署指南

**版本**: v1.0  
**日期**: 2026-03-24  
**状态**: 待部署

---

## 📋 部署前检查清单

### 1. 测试验证 ✅
- [x] E2E 测试：23/23 通过 (100%)
- [x] 单元测试：18/18 通过 (100%)
- [x] 后端测试：104/104 通过 (100%)
- [x] UAT 核心测试：7/7 通过 (100%)
- [x] 截图验证：5/5 通过 (100%)

### 2. 服务状态 ✅
- [x] 前端服务运行正常
- [x] 后端服务运行正常
- [x] 数据库连接正常
- [x] API 健康检查通过

### 3. 文档完整性 ✅
- [x] README.md
- [x] UAT-TEST-CASES.md
- [x] SCREENSHOT-VERIFICATION-CHECKLIST.md
- [x] USER-STORY-FULL-JOURNEY.md
- [x] PRODUCTION-DEPLOYMENT.md

---

## 🏗️ 部署架构

```
                    ┌─────────────────┐
                    │   Nginx 反向代理  │
                    │  (端口 80/443)   │
                    └────────┬────────┘
                             │
              ┌──────────────┴──────────────┐
              │                             │
       ┌──────▼──────┐              ┌──────▼──────┐
       │  前端服务    │              │  后端服务    │
       │  (Vite)     │              │  (Express)  │
       │  端口 5173   │              │  端口 3001  │
       └─────────────┘              └─────────────┘
                                         │
                                  ┌──────▼──────┐
                                  │  SQLite DB  │
                                  │  database   │
                                  └─────────────┘
```

---

## 📦 部署步骤

### 步骤 1: 服务器准备

```bash
# 1. 更新系统
sudo yum update -y

# 2. 安装 Node.js (如未安装)
curl -fsSL https://rpm.nodesource.com/setup_22.x | sudo bash -
sudo yum install -y nodejs

# 3. 验证安装
node -v  # 应显示 v22.x
npm -v   # 应显示 10.x
```

### 步骤 2: 代码部署

```bash
# 1. 克隆代码
cd /home/admin/projects
git clone https://github.com/DysonSWang/chat.git starpact
cd starpact

# 2. 切换到生产分支
git checkout main

# 3. 安装依赖
# 后端
cd server
npm install --production

# 前端
cd ../client
npm install --production
```

### 步骤 3: 环境变量配置

```bash
# 创建后端环境变量
cd /home/admin/projects/starpact/server
cat > .env << EOF
NODE_ENV=production
PORT=3001
DATABASE_URL=file:./data/database.db
JWT_SECRET=your-production-secret-key-here
JWT_EXPIRES_IN=7d
ZHITUAI_API_KEY=your-zhituai-api-key
EOF

# 创建前端环境变量
cd ../client
cat > .env << EOF
VITE_API_URL=http://your-domain.com/api
VITE_WS_URL=ws://your-domain.com
EOF
```

### 步骤 4: 数据库初始化

```bash
cd /home/admin/projects/starpact/server

# 运行数据库迁移
npx prisma migrate deploy

# 初始化数据库
npx prisma db seed
```

### 步骤 5: PM2 进程管理

```bash
# 安装 PM2
sudo npm install -g pm2

# 配置后端服务
cd /home/admin/projects/starpact/server
pm2 start dist/index.js --name starpact-backend

# 配置前端服务
cd ../client
pm2 start npm --name starpact-frontend -- run serve

# 保存 PM2 配置
pm2 save

# 设置开机自启
pm2 startup
```

### 步骤 6: Nginx 配置

```bash
# 创建 Nginx 配置文件
sudo vim /etc/nginx/conf.d/starpact.conf
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # 后端 API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $http_host;
    }

    # WebSocket
    location /ws {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
```

```bash
# 测试 Nginx 配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### 步骤 7: SSL 证书配置 (可选但推荐)

```bash
# 安装 Certbot
sudo yum install -y certbot python3-certbot-nginx

# 获取 SSL 证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo crontab -e
# 添加：0 3 * * * certbot renew --quiet
```

---

## 🔍 部署验证

### 1. 服务状态检查

```bash
# 检查 PM2 进程
pm2 status

# 应显示:
# ┌────┬─────────────┬──────────┬──────┬───────────┬──────────┬──────────┐
# │ id │ name        │ mode     │ ↺    │ status    │ cpu      │ memory   │
# ├────┼─────────────┼──────────┼──────┼───────────┼──────────┼──────────┤
# │ 0  │ starpact-backend │ fork │ 0    │ online    │ 0%       │ 100MB    │
# │ 1  │ starpact-frontend │ fork │ 0    │ online    │ 0%       │ 150MB    │
# └────┴─────────────┴──────────┴──────┴───────────┴──────────┴──────────┘
```

### 2. API 健康检查

```bash
# 后端健康检查
curl http://your-domain.com/api/health

# 应返回:
# {"status":"ok","timestamp":"...","service":"starpact-server"}
```

### 3. 前端访问检查

```bash
# 前端页面检查
curl -I http://your-domain.com

# 应返回 HTTP 200
```

### 4. 数据库连接检查

```bash
cd /home/admin/projects/starpact/server
npx prisma db pull
# 应成功连接数据库
```

---

## 📊 监控配置

### 1. PM2 监控

```bash
# 实时监控
pm2 monit

# 查看日志
pm2 logs starpact-backend
pm2 logs starpact-frontend
```

### 2. 系统监控

```bash
# 安装监控工具
sudo yum install -y htop iotop

# 查看资源使用
htop
```

### 3. 错误告警

```bash
# 配置 PM2 错误告警
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

---

## 🔄 部署后检查

### 功能验证清单

- [ ] 注册功能正常
- [ ] 登录功能正常
- [ ] 邀请伴侣功能正常
- [ ] 聊天功能正常
- [ ] 任务系统正常
- [ ] 小屋装扮正常
- [ ] 奖励系统正常
- [ ] 成就系统正常

### 性能验证清单

- [ ] 页面加载 < 3 秒
- [ ] API 响应 < 500ms
- [ ] WebSocket 连接稳定
- [ ] 图片加载正常
- [ ] 无内存泄漏

### 安全验证清单

- [ ] HTTPS 配置正确
- [ ] JWT token 正常过期
- [ ] 密码加密存储
- [ ] SQL 注入防护
- [ ] XSS 防护

---

## 🐛 故障排查

### 问题 1: 服务无法启动

```bash
# 查看 PM2 日志
pm2 logs --err

# 检查端口占用
lsof -i :3001
lsof -i :5173

# 重启服务
pm2 restart all
```

### 问题 2: 数据库连接失败

```bash
# 检查数据库文件
ls -la /home/admin/projects/starpact/server/data/

# 重新运行迁移
cd /home/admin/projects/starpact/server
npx prisma migrate deploy
```

### 问题 3: 前端页面空白

```bash
# 清除缓存
rm -rf /home/admin/projects/starpact/client/dist
rm -rf /home/admin/projects/starpact/client/node_modules/.vite

# 重新构建
cd /home/admin/projects/starpact/client
npm run build
pm2 restart starpact-frontend
```

### 问题 4: WebSocket 连接失败

```bash
# 检查 Nginx 配置
sudo nginx -t

# 检查后端 WebSocket 代码
pm2 logs starpact-backend | grep -i websocket
```

---

## 📈 性能优化建议

### 1. 前端优化

```bash
# 启用 Gzip 压缩
# 在 Nginx 配置中添加:
gzip on;
gzip_types text/plain text/css application/json application/javascript;
gzip_min_length 1000;
```

### 2. 后端优化

```bash
# 使用 PM2 cluster 模式
pm2 start dist/index.js -i max --name starpact-backend
```

### 3. 数据库优化

```bash
# 添加数据库索引
# 在 schema.prisma 中为常用查询字段添加 @@index
```

### 4. CDN 配置

```bash
# 静态资源使用 CDN
# 在 .env 中配置:
VITE_CDN_URL=https://your-cdn.com
```

---

## 🎯 部署验收标准

### 必须满足

- [x] 所有测试通过 (100%)
- [ ] HTTPS 配置完成
- [ ] 监控告警配置完成
- [ ] 备份策略制定
- [ ] 回滚方案准备

### 建议满足

- [ ] CDN 配置完成
- [ ] 性能优化完成
- [ ] 文档完善
- [ ] 培训完成

---

## 📝 部署记录

| 日期 | 操作 | 操作人 | 结果 |
|------|------|--------|------|
| 2026-03-24 | 创建部署文档 | AI 工程师 | ✅ |
| - | - | - | - |

---

## 📞 联系方式

**技术支持**:
- GitHub Issues: https://github.com/DysonSWang/chat/issues
- 邮箱：support@starpact.com

---

**文档位置**: `/home/admin/projects/starpact/docs/PRODUCTION-DEPLOYMENT.md`  
**版本**: v1.0  
**最后更新**: 2026-03-24
