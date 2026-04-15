/**
 * Starpact Server - 亲密关系成长平台后端
 * 
 * 技术栈：Express + Socket.io + Prisma + TypeScript
 */

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import pinoHttp from 'pino-http';
import path from 'path';
import authRoutes from './routes/auth';
import relationshipRoutes from './routes/relationships';
import chatRoutes from './routes/chat';
import taskRoutes from './routes/tasks';
import rewardRoutes from './routes/rewards';
import achievementRoutes from './routes/achievements';
import cottageRoutes from './routes/cottages';
import uploadRoutes from './routes/upload';

// 加载环境变量
dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3001;

// 日志中间件
const logger = pinoHttp({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
});

// CORS 配置
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://starpact.example.com']
    : ['http://localhost:25173', 'http://localhost:25174', 'http://localhost:25175', 'http://localhost:25176', 'http://localhost:25177', 'http://localhost:5180', 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
}));

// 请求解析
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(logger);

// 静态文件 (上传目录)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'starpact-server'
  });
});

// API 路由
app.get('/api', (req, res) => {
  res.json({
    name: 'Starpact API',
    version: '1.0.0',
    status: 'running',
  });
});

// 注册认证路由
app.use('/api/auth', authRoutes);

// 注册关系路由
app.use('/api/relationships', relationshipRoutes);

// 注册聊天路由
app.use('/api/chat', chatRoutes);

// 注册任务路由
app.use('/api/tasks', taskRoutes);

// 注册奖励路由
app.use('/api/rewards', rewardRoutes);

// 注册成就路由
app.use('/api/achievements', achievementRoutes);

// 注册小屋路由
app.use('/api/cottages', cottageRoutes);

// 注册上传路由
app.use('/api/upload', uploadRoutes);

// 启动定时任务调度器
import { startRecurringTaskScheduler } from './jobs/resetRecurringTasks';
startRecurringTaskScheduler();

// Socket.io 配置
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NODE_ENV === 'production'
      ? ['https://starpact.example.com']
      : ['http://localhost:25173', 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5180', 'http://localhost:3000', 'http://localhost:23001'],
    credentials: true,
  },
});

io.on('connection', (socket) => {
  console.log('客户端连接:', socket.id);

  socket.on('disconnect', () => {
    console.log('客户端断开:', socket.id);
  });

  // 加入聊天室
  socket.on('join', (data: { userId: string; relationshipId: string }) => {
    const roomName = `relationship_${data.relationshipId}`;
    socket.join(roomName);
    console.log(`用户 ${data.userId} 加入聊天室 ${roomName}`);
  });

  // 发送消息
  socket.on('send_message', (data: { relationshipId: string; message: any }) => {
    const roomName = `relationship_${data.relationshipId}`;
    socket.to(roomName).emit('new_message', data.message);
    console.log(`消息广播到 ${roomName}`);
  });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// 错误处理
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.logger.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

// 启动服务
httpServer.listen(PORT, () => {
  console.log(`🚀 Starpact Server 启动成功`);
  console.log(`📍 端口：${PORT}`);
  console.log(`🌐 环境：${process.env.NODE_ENV || 'development'}`);
  console.log(`🔌 Socket.io: 已启用`);
});

export { app, io, httpServer };
