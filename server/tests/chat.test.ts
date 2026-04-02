/**
 * 聊天系统 API 测试 - 实时消息
 * TDD: 先写测试
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import { Server } from 'socket.io';
import { createServer } from 'http';
import authRoutes from '../src/routes/auth';
import relationshipRoutes from '../src/routes/relationships';
import chatRoutes from '../src/routes/chat';

const API_BASE = '/api';

// 创建测试服务器
let testApp: express.Application;
let httpServer: any;
let io: Server;

// 测试用户 tokens
let user1Token: string = '';
let user2Token: string = '';
let relationshipId: string = '';

beforeAll(async () => {
  // 创建 Express 应用
  testApp = express();
  testApp.use(express.json());
  
  // 创建 HTTP 服务器
  httpServer = createServer(testApp);
  
  // 创建 Socket.io 服务器
  io = new Server(httpServer, {
    cors: { origin: '*' },
  });

  // 注册路由
  testApp.use('/api/auth', authRoutes);
  testApp.use('/api/relationships', relationshipRoutes);
  testApp.use('/api/chat', chatRoutes);

  // 启动服务器
  await new Promise<void>((resolve) => {
    httpServer.listen(0, () => resolve());
  });

  // 创建用户 1 并生成邀请码
  const user1Res = await request(getBaseUrl())
    .post('/api/auth/register')
    .send({
      email: `chat_user1_${Date.now()}@example.com`,
      password: 'Password123',
      nickname: '聊天用户 1',
    });
  
  user1Token = user1Res.body.token;

  // 生成邀请码
  const inviteRes = await request(getBaseUrl())
    .post('/api/relationships/invite')
    .set('Authorization', `Bearer ${user1Token}`);

  // 创建用户 2 并接受邀请
  const user2Res = await request(getBaseUrl())
    .post('/api/auth/register')
    .send({
      email: `chat_user2_${Date.now()}@example.com`,
      password: 'Password123',
      nickname: '聊天用户 2',
    });
  
  user2Token = user2Res.body.token;

  const acceptRes = await request(getBaseUrl())
    .post('/api/relationships/accept')
    .set('Authorization', `Bearer ${user2Token}`)
    .send({ inviteCode: inviteRes.body.inviteCode });

  relationshipId = acceptRes.body.relationship.id;
});

afterAll(async () => {
  if (io) {
    await new Promise<void>((resolve) => io.close(() => resolve()));
  }
  if (httpServer) {
    await new Promise<void>((resolve) => httpServer.close(() => resolve()));
  }
});

const getBaseUrl = () => {
  const address = httpServer.address();
  const port = typeof address === 'object' && address ? address.port : 3001;
  return `http://localhost:${port}`;
};

describe('聊天系统 API (TDD)', () => {
  describe('POST /api/chat/messages - 发送消息', () => {
    it('应该成功发送文字消息', async () => {
      const messageData = {
        relationshipId,
        content: '你好，这是一条测试消息',
        type: 'TEXT',
      };

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/chat/messages`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(messageData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('message');
      expect(response.body.message.content).toBe(messageData.content);
      expect(response.body.message.type).toBe('TEXT');
      expect(response.body.message).toHaveProperty('id');
      expect(response.body.message).toHaveProperty('createdAt');
    });

    it('应该拒绝空内容', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/chat/messages`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          relationshipId,
          content: '',
          type: 'TEXT',
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/chat/messages`)
        .send({
          relationshipId,
          content: '测试',
          type: 'TEXT',
        });

      expect(response.status).toBe(401);
    });

    it('应该拒绝非关系成员发送消息', async () => {
      // 创建第三个用户
      const user3Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `chat_user3_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '聊天用户 3',
        });

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/chat/messages`)
        .set('Authorization', `Bearer ${user3Res.body.token}`)
        .send({
          relationshipId,
          content: '测试',
          type: 'TEXT',
        });

      expect(response.status).toBe(403);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/chat/messages - 获取消息历史', () => {
    it('应该返回消息列表', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/chat/messages`)
        .set('Authorization', `Bearer ${user1Token}`)
        .query({ relationshipId, limit: 20 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('messages');
      expect(Array.isArray(response.body.messages)).toBe(true);
      expect(response.body.messages.length).toBeGreaterThan(0);
    });

    it('应该支持分页', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/chat/messages`)
        .set('Authorization', `Bearer ${user1Token}`)
        .query({ relationshipId, limit: 5, cursor: 0 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('messages');
      expect(response.body).toHaveProperty('nextCursor');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/chat/messages`)
        .query({ relationshipId });

      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/chat/messages/:id/read - 标记已读', () => {
    let messageId: string;

    beforeAll(async () => {
      // 先发送一条消息
      const msgRes = await request(getBaseUrl())
        .post(`${API_BASE}/chat/messages`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          relationshipId,
          content: '测试已读消息',
          type: 'TEXT',
        });
      
      messageId = msgRes.body.message.id;
    });

    it('应该成功标记消息为已读', async () => {
      const response = await request(getBaseUrl())
        .put(`${API_BASE}/chat/messages/${messageId}/read`)
        .set('Authorization', `Bearer ${user2Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .put(`${API_BASE}/chat/messages/${messageId}/read`);

      expect(response.status).toBe(401);
    });
  });

  describe('DELETE /api/chat/messages/:id - 删除消息', () => {
    let messageId: string;

    beforeAll(async () => {
      // 先发送一条消息
      const msgRes = await request(getBaseUrl())
        .post(`${API_BASE}/chat/messages`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          relationshipId,
          content: '测试删除消息',
          type: 'TEXT',
        });
      
      messageId = msgRes.body.message.id;
    });

    it('应该成功删除自己的消息', async () => {
      const response = await request(getBaseUrl())
        .delete(`${API_BASE}/chat/messages/${messageId}`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });

    it('应该拒绝删除他人的消息', async () => {
      // 用户 2 发送消息
      const msgRes = await request(getBaseUrl())
        .post(`${API_BASE}/chat/messages`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          relationshipId,
          content: '用户 2 的消息',
          type: 'TEXT',
        });

      // 用户 1 尝试删除
      const response = await request(getBaseUrl())
        .delete(`${API_BASE}/chat/messages/${msgRes.body.message.id}`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(403);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝删除不存在的消息', async () => {
      const response = await request(getBaseUrl())
        .delete(`${API_BASE}/chat/messages/nonexistent-id`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });
});
