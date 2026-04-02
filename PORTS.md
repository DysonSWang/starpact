# Starpact 端口配置

## 固定端口分配

为避免与其他项目冲突，本项目使用以下固定端口：

| 服务 | 端口 | 说明 |
|------|------|------|
| **后端 API** | `31742` | 谐音"星契 - 爱" |
| **前端** | `25173` | 谐音"爱我一起" |
| **数据库** | SQLite | 文件数据库，无端口 |

## 配置文件

### 后端 (.env)
```bash
# server/.env
PORT=31742
```

### 前端 (.env)
```bash
VITE_API_URL=http://localhost:31742/api
VITE_WS_URL=ws://localhost:31742
```

### Vite 代理 (client/vite.config.ts)
```typescript
server: {
  port: 25173,
  proxy: {
    '/api': {
      target: 'http://localhost:31742',
      changeOrigin: true,
    },
  },
}
```

### CORS 配置 (server/src/index.ts)
```typescript
app.use(cors({
  origin: ['http://localhost:25173'],
  credentials: true,
}));
```

## 启动命令

```bash
# 一键启动开发环境
./dev.sh dev

# 或分别启动
cd server && npm run dev  # 后端：http://localhost:31742
cd client && npm run dev # 前端：http://localhost:25173
```

## 访问地址

- 前端：http://localhost:25173
- 后端 API: http://localhost:31742/api
- 健康检查：http://localhost:31742/health

## 测试账号

| 账号名 | 密码 | 说明 |
|--------|------|------|
| admin | 123456 | 管理员账号 |
| user1 | 123456 | 测试用户 1（主导者） |
| user2 | 123456 | 测试用户 2（服从者） |
| 关系 A | 123456 | 关系测试账号 A |
| 关系 B | 123456 | 关系测试账号 B |
