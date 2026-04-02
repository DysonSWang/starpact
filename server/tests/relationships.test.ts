/**
 * 关系系统 API 测试 - 邀请/绑定
 * TDD: 先写测试
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import authRoutes from '../src/routes/auth';
import relationshipRoutes from '../src/routes/relationships';

const API_BASE = '/api';

// 创建独立的测试服务器
let testApp: express.Application;
let testServer: any;

beforeAll(async () => {
  testApp = express();
  testApp.use(express.json());
  
  // 注册认证路由
  testApp.use('/api/auth', authRoutes);
  
  // 注册关系路由
  testApp.use('/api/relationships', relationshipRoutes);

  await new Promise<void>((resolve) => {
    testServer = testApp.listen(0, () => resolve());
  });
});

afterAll(async () => {
  if (testServer) {
    await new Promise<void>((resolve) => testServer.close(() => resolve()));
  }
});

const getBaseUrl = () => {
  const address = testServer.address();
  const port = typeof address === 'object' && address ? address.port : 3001;
  return `http://localhost:${port}`;
};

describe('关系系统 API (TDD)', () => {
  describe('POST /api/relationships/invite - 发送邀请', () => {
    it('应该成功生成邀请码', async () => {
      // 创建用户
      const userRes = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `invite_user_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '邀请用户',
        });

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/invite`)
        .set('Authorization', `Bearer ${userRes.body.token}`)
        .send();

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('inviteCode');
      expect(typeof response.body.inviteCode).toBe('string');
      expect(response.body.inviteCode.length).toBeGreaterThan(0);
    });

    it('应该拒绝未认证的请求', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/invite`)
        .send();

      expect(response.status).toBe(401);
    });

    it('应该拒绝已有关系的用户', async () => {
      // 创建用户并生成邀请码
      const user1Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `user1_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '用户 1',
        });

      const inviteRes = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/invite`)
        .set('Authorization', `Bearer ${user1Res.body.token}`);

      // 第二个用户接受邀请
      const user2Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `user2_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '用户 2',
        });

      await request(getBaseUrl())
        .post(`${API_BASE}/relationships/accept`)
        .set('Authorization', `Bearer ${user2Res.body.token}`)
        .send({ inviteCode: inviteRes.body.inviteCode });

      // 尝试再次生成邀请码
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/invite`)
        .set('Authorization', `Bearer ${user1Res.body.token}`)
        .send();

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/relationships/accept - 接受邀请', () => {
    it('应该成功接受邀请', async () => {
      // 创建用户 1 并生成邀请码
      const user1Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `inviter_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '邀请者',
        });

      const inviteRes = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/invite`)
        .set('Authorization', `Bearer ${user1Res.body.token}`);

      // 创建用户 2 并接受邀请
      const user2Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `invitee_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '被邀请者',
        });

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/accept`)
        .set('Authorization', `Bearer ${user2Res.body.token}`)
        .send({ inviteCode: inviteRes.body.inviteCode });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('relationship');
      expect(response.body.relationship.status).toBe('ACCEPTED');
    });

    it('应该拒绝无效的邀请码', async () => {
      const userRes = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `test_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '测试用户',
        });

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/accept`)
        .set('Authorization', `Bearer ${userRes.body.token}`)
        .send({ inviteCode: 'INVALID-CODE' });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝已使用的邀请码', async () => {
      // 创建用户并生成邀请码
      const user1Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `sender_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '发送者',
        });

      const inviteRes = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/invite`)
        .set('Authorization', `Bearer ${user1Res.body.token}`);

      // 用户 2 接受
      const user2Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `acceptor1_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '接受者 1',
        });

      await request(getBaseUrl())
        .post(`${API_BASE}/relationships/accept`)
        .set('Authorization', `Bearer ${user2Res.body.token}`)
        .send({ inviteCode: inviteRes.body.inviteCode });

      // 用户 3 尝试接受
      const user3Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `acceptor2_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '接受者 2',
        });

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/accept`)
        .set('Authorization', `Bearer ${user3Res.body.token}`)
        .send({ inviteCode: inviteRes.body.inviteCode });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/relationships/status - 获取关系状态', () => {
    it('应该返回当前关系状态 (有关系)', async () => {
      // 创建用户并建立关系
      const user1Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `status1_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '状态用户 1',
        });

      const inviteRes = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/invite`)
        .set('Authorization', `Bearer ${user1Res.body.token}`);

      const user2Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `status2_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '状态用户 2',
        });

      await request(getBaseUrl())
        .post(`${API_BASE}/relationships/accept`)
        .set('Authorization', `Bearer ${user2Res.body.token}`)
        .send({ inviteCode: inviteRes.body.inviteCode });

      // 获取状态
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/relationships/status`)
        .set('Authorization', `Bearer ${user1Res.body.token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('relationship');
      expect(response.body.relationship).not.toBeNull();
      expect(response.body.relationship).toHaveProperty('status');
    });

    it('应该返回 null (无关系)', async () => {
      const userRes = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `single_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '单身用户',
        });

      const response = await request(getBaseUrl())
        .get(`${API_BASE}/relationships/status`)
        .set('Authorization', `Bearer ${userRes.body.token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('relationship', null);
    });

    it('应该拒绝未认证的请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/relationships/status`);

      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/relationships/settings - 更新关系设置', () => {
    it('应该成功更新关系设置', async () => {
      // 创建用户并建立关系
      const user1Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `settings1_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '设置用户 1',
        });

      const inviteRes = await request(getBaseUrl())
        .post(`${API_BASE}/relationships/invite`)
        .set('Authorization', `Bearer ${user1Res.body.token}`);

      const user2Res = await request(getBaseUrl())
        .post('/api/auth/register')
        .send({
          email: `settings2_${Date.now()}@example.com`,
          password: 'Password123',
          nickname: '设置用户 2',
        });

      await request(getBaseUrl())
        .post(`${API_BASE}/relationships/accept`)
        .set('Authorization', `Bearer ${user2Res.body.token}`)
        .send({ inviteCode: inviteRes.body.inviteCode });

      const settings = {
        safeWord: '苹果',
        boundaries: JSON.stringify({
          topics: ['工作', '生活'],
          limits: ['不吵架'],
        }),
      };

      const response = await request(getBaseUrl())
        .put(`${API_BASE}/relationships/settings`)
        .set('Authorization', `Bearer ${user1Res.body.token}`)
        .send(settings);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('relationship');
      expect(response.body.relationship.safeWord).toBe(settings.safeWord);
    });

    it('应该拒绝未认证的请求', async () => {
      const response = await request(getBaseUrl())
        .put(`${API_BASE}/relationships/settings`)
        .send({});

      expect(response.status).toBe(401);
    });
  });
});
