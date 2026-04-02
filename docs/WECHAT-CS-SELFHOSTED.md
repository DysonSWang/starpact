# 公众号智能客服 - 自研方案详细设计

**版本**: v1.0  
**时间**: 2026-03-25  
**状态**: 待开发

---

## 📋 需求规格

### 核心功能（P0）
- [ ] 微信公众号消息接收/发送
- [ ] 用户识别（OpenID/UnionID）
- [ ] 知识库问答（RAG）
- [ ] 对话上下文管理
- [ ] 管理后台（知识库管理）

### 进阶功能（P1）
- [ ] 多轮对话
- [ ] 转人工客服
- [ ] 对话记录分析
- [ ] 用户画像
- [ ] 常见问题推荐

### 扩展功能（P2）
- [ ] 语音消息处理
- [ ] 图片识别
- [ ] 菜单自定义
- [ ] 群发消息
- [ ] 数据报表

---

## 🏗️ 系统架构

```
┌─────────────────────────────────────────────────────────────────┐
│                        微信生态层                                │
├─────────────┬─────────────┬─────────────────────────────────────┤
│  服务号 API  │  开放平台    │  小程序（可选）                     │
└──────┬──────┴──────┬──────┴──────────┬─────────────────────────┘
       │             │                  │
       ▼             ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                      网关层（Node.js）                           │
├─────────────┬─────────────┬─────────────────┬─────────────────┤
│ 消息路由    │ 用户识别     │  会话管理        │  限流/鉴权       │
└──────┬──────┴──────┬──────┴──────────┬──────┴────────┬────────┘
       │             │                  │               │
       ▼             ▼                  ▼               ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ 知识库服务   │ │  用户服务    │ │  对话服务    │ │  管理服务    │
│  (Dify)     │ │  (MySQL)    │ │  (Redis)    │ │  (Admin)     │
└─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘
```

---

## 🗄️ 数据库设计

### 1. 用户表 (wechat_users)
```sql
CREATE TABLE wechat_users (
  id VARCHAR(64) PRIMARY KEY,
  openid VARCHAR(128) NOT NULL UNIQUE,
  unionid VARCHAR(128),
  nickname VARCHAR(64),
  avatar VARCHAR(256),
  phone VARCHAR(20),
  gender TINYINT DEFAULT 0,
  city VARCHAR(64),
  province VARCHAR(64),
  country VARCHAR(64),
  subscribed TINYINT DEFAULT 1,
  subscribe_time BIGINT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_openid (openid),
  INDEX idx_unionid (unionid),
  INDEX idx_phone (phone)
);
```

### 2. 对话记录表 (conversations)
```sql
CREATE TABLE conversations (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  session_id VARCHAR(64) NOT NULL,
  message_type VARCHAR(20) DEFAULT 'text',
  content TEXT,
  role ENUM('user', 'assistant') NOT NULL,
  tokens_used INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_session (session_id),
  INDEX idx_created (created_at)
);
```

### 3. 知识库文档表 (knowledge_docs)
```sql
CREATE TABLE knowledge_docs (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(256) NOT NULL,
  content TEXT,
  file_path VARCHAR(512),
  file_type VARCHAR(20),
  status ENUM('pending', 'processing', 'ready', 'failed') DEFAULT 'pending',
  metadata JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status)
);
```

### 4. 客服会话表 (support_sessions)
```sql
CREATE TABLE support_sessions (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  agent_id VARCHAR(64),
  status ENUM('waiting', 'active', 'closed') DEFAULT 'waiting',
  wait_time INT DEFAULT 0,
  started_at TIMESTAMP,
  closed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  INDEX idx_agent (agent_id)
);
```

---

## 🔌 API 设计

### 1. 微信公众号回调
```
POST /api/wechat/callback
Content-Type: application/xml

验证签名 → 解析消息 → 路由处理 → 返回响应
```

### 2. 用户识别
```
POST /api/users/identify
Body: { openid, unionid, nickname, avatar }
Response: { user_id, is_new, profile }
```

### 3. 知识库问答
```
POST /api/chat
Body: { user_id, message, session_id }
Response: { reply, session_id, tokens_used }
```

### 4. 转人工客服
```
POST /api/support/transfer
Body: { user_id, reason }
Response: { session_id, wait_time, queue_position }
```

### 5. 对话记录
```
GET /api/conversations?user_id=xxx&page=1&limit=20
Response: { conversations, total, page }
```

---

## 📁 项目结构

```
wechat-cs/
├── server/
│   ├── src/
│   │   ├── index.ts              # 入口文件
│   │   ├── config/
│   │   │   ├── index.ts          # 配置管理
│   │   │   └── wechat.ts         # 微信配置
│   │   ├── routes/
│   │   │   ├── wechat.ts         # 微信回调路由
│   │   │   ├── chat.ts           # 聊天 API
│   │   │   ├── users.ts          # 用户 API
│   │   │   ├── support.ts        # 客服 API
│   │   │   └── admin.ts          # 管理后台 API
│   │   ├── services/
│   │   │   ├── wechat.ts         # 微信服务
│   │   │   ├── user.ts           # 用户服务
│   │   │   ├── chat.ts           # 聊天服务
│   │   │   ├── knowledge.ts      # 知识库服务
│   │   │   └── support.ts        # 客服服务
│   │   ├── models/
│   │   │   ├── user.ts           # 用户模型
│   │   │   ├── conversation.ts   # 对话模型
│   │   │   └── knowledge.ts      # 知识库模型
│   │   ├── middleware/
│   │   │   ├── auth.ts           # 鉴权中间件
│   │   │   └── wechat.ts         # 微信签名验证
│   │   └── utils/
│   │       ├── logger.ts         # 日志工具
│   │       └── llm.ts            # LLM 调用
│   ├── prisma/
│   │   └── schema.prisma         # 数据库 Schema
│   ├── tests/
│   └── package.json
├── client/                       # 管理后台（React）
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx     # 数据看板
│   │   │   ├── Knowledge.tsx     # 知识库管理
│   │   │   ├── Conversations.tsx # 对话记录
│   │   │   ├── Users.tsx         # 用户管理
│   │   │   └── Support.tsx       # 客服会话
│   │   └── components/
│   └── package.json
├── docker/
│   ├── Dockerfile
│   └── docker-compose.yml
├── docs/
└── README.md
```

---

## 🔧 技术栈详细

### 后端
```json
{
  "runtime": "Node.js 20+",
  "framework": "Express 4.x",
  "language": "TypeScript 5.x",
  "database": "MySQL 8.0 / SQLite",
  "orm": "Prisma",
  "cache": "Redis 7.x",
  "queue": "Bull (Redis-based)"
}
```

### 知识库
```json
{
  "rag_engine": "Dify (自部署)",
  "embedding": "智谱 AI Embedding / text2vec",
  "vector_db": "Dify 内置 (Chroma)",
  "llm": "智谱 GLM-4 / DeepSeek-V2"
}
```

### 前端
```json
{
  "framework": "React 18 + Vite",
  "ui": "Ant Design / Chakra UI",
  "state": "Zustand",
  "charts": "ECharts"
}
```

### 部署
```yaml
services:
  - wechat-cs-server (Node.js)
  - wechat-cs-client (React)
  - dify (知识库 RAG)
  - mysql (数据库)
  - redis (缓存/队列)
  - nginx (反向代理)
```

---

## 📅 开发计划

### Phase 1: 基础框架（3 天）
- [ ] 项目初始化
- [ ] 数据库设计
- [ ] 微信公众号对接
- [ ] 消息收发测试

### Phase 2: 核心功能（5 天）
- [ ] 用户识别服务
- [ ] Dify 集成
- [ ] 知识库问答
- [ ] 对话管理

### Phase 3: 管理后台（4 天）
- [ ] 知识库管理界面
- [ ] 对话记录查看
- [ ] 用户管理
- [ ] 数据统计

### Phase 4: 进阶功能（3 天）
- [ ] 转人工客服
- [ ] 多轮对话优化
- [ ] 性能优化
- [ ] 日志监控

### Phase 5: 测试上线（2 天）
- [ ] 单元测试
- [ ] 集成测试
- [ ] 压力测试
- [ ] 部署上线

**总计**: 17 天（约 2.5 周）

---

## 💰 成本详细估算

### 开发成本
| 角色 | 人天 | 单价 | 小计 |
|------|------|------|------|
| 后端开发 | 10 | ¥2000 | ¥20,000 |
| 前端开发 | 5 | ¥2000 | ¥10,000 |
| 测试 | 2 | ¥1500 | ¥3,000 |
| **合计** | **17** | - | **¥33,000** |

### 运营成本（月）
| 项目 | 配置 | 费用 |
|------|------|------|
| 云服务器 | 2 核 4G 5M | ¥300/月 |
| 数据库 | MySQL 基础版 | ¥200/月 |
| Redis | 基础版 | ¥100/月 |
| LLM API | 1 万次调用 | ¥500-1000/月 |
| Dify 服务器 | 2 核 4G | ¥300/月 |
| **月合计** | - | **¥1400-1900/月** |

### 首年总成本
```
开发成本：¥33,000（一次性）
运营成本：¥1900 × 12 = ¥22,800
首年总计：¥55,800
```

---

## 🚀 快速启动

### 1. 环境准备
```bash
# 安装依赖
node --version  # v20+
npm --version   # v9+
docker --version # v24+
```

### 2. 克隆项目
```bash
git clone https://github.com/your-org/wechat-cs.git
cd wechat-cs
```

### 3. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件，填写微信配置、数据库配置等
```

### 4. Docker 启动
```bash
docker-compose up -d
```

### 5. 访问管理后台
```
http://localhost:3000/admin
```

---

## ⚠️ 风险与应对

### 技术风险
| 风险 | 概率 | 影响 | 应对措施 |
|------|------|------|---------|
| 微信 API 变更 | 低 | 中 | 关注官方文档，及时适配 |
| LLM 响应慢 | 中 | 中 | 设置超时、降级策略 |
| 知识库不准 | 中 | 高 | 持续优化、人工审核 |
| 并发不足 | 低 | 中 | 负载均衡、缓存优化 |

### 运营风险
| 风险 | 概率 | 影响 | 应对措施 |
|------|------|------|---------|
| 用户投诉 | 中 | 高 | 快速转人工、问题跟踪 |
| 敏感内容 | 中 | 高 | 内容审核、关键词过滤 |
| 数据泄露 | 低 | 高 | 数据加密、权限控制 |

---

## 📊 成功指标

### 技术指标
- 响应时间 < 3 秒
- 可用性 > 99.5%
- 问答准确率 > 85%
- 并发支持 > 1000 QPS

### 业务指标
- 自动解决率 > 70%
- 用户满意度 > 4.5/5
- 人工转接率 < 30%
- 平均响应时间 < 5 秒

---

## 🎯 下一步行动

1. **确认需求**：细化功能列表、优先级
2. **准备资源**：服务器、微信公众号、LLM API
3. **启动开发**：按 Phase 1-5 逐步实施
4. **测试上线**：灰度发布、监控优化

---

**需要我立即开始搭建项目框架吗？** 🚀
