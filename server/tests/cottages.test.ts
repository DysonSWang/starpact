/**
 * 小屋装扮系统 API 测试
 * TDD: 先写测试
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import authRoutes from '../src/routes/auth';
import relationshipRoutes from '../src/routes/relationships';
import taskRoutes from '../src/routes/tasks';
import cottageRoutes from '../src/routes/cottages';

const API_BASE = '/api';

// 测试服务器和用户
let testApp: express.Application;
let testServer: any;
let user1Token: string = '';
let user2Token: string = '';
let user1Id: string = '';
let user2Id: string = '';
let relationshipId: string = '';
let decorationId: string = '';

beforeAll(async () => {
  testApp = express();
  testApp.use(express.json());

  // 注册路由
  testApp.use('/api/auth', authRoutes);
  testApp.use('/api/relationships', relationshipRoutes);
  testApp.use('/api/tasks', taskRoutes);
  testApp.use('/api/cottages', cottageRoutes);

  await new Promise<void>((resolve) => {
    testServer = testApp.listen(0, () => resolve());
  });

  // 创建用户 1
  const user1Res = await request(getBaseUrl())
    .post('/api/auth/register')
    .send({
      email: `cottage_user1_${Date.now()}@example.com`,
      password: 'Password123',
      nickname: '小屋用户 1',
    });
  
  user1Token = user1Res.body.token;
  user1Id = user1Res.body.user.id;

  // 生成邀请码
  const inviteRes = await request(getBaseUrl())
    .post('/api/relationships/invite')
    .set('Authorization', `Bearer ${user1Token}`);

  // 创建用户 2 并接受邀请
  const user2Res = await request(getBaseUrl())
    .post('/api/auth/register')
    .send({
      email: `cottage_user2_${Date.now()}@example.com`,
      password: 'Password123',
      nickname: '小屋用户 2',
    });
  
  user2Token = user2Res.body.token;
  user2Id = user2Res.body.user.id;

  const acceptRes = await request(getBaseUrl())
    .post('/api/relationships/accept')
    .set('Authorization', `Bearer ${user2Token}`)
    .send({ inviteCode: inviteRes.body.inviteCode });

  relationshipId = acceptRes.body.relationship.id;

  // 用户 1 创建并完成一个任务获取积分 (用于购买装饰)
  const taskRes = await request(getBaseUrl())
    .post('/api/tasks')
    .set('Authorization', `Bearer ${user1Token}`)
    .send({
      title: '获取积分买装饰',
      description: '完成获取积分',
      type: 'DAILY',
      rewardPoints: 500,
    });

  await request(getBaseUrl())
    .post(`/api/tasks/${taskRes.body.task.id}/complete`)
    .set('Authorization', `Bearer ${user1Token}`);

  // 用户 1 审核通过
  await request(getBaseUrl())
    .post(`/api/tasks/${taskRes.body.task.id}/review`)
    .set('Authorization', `Bearer ${user1Token}`)
    .send({ approved: true, comment: '完成得很好' });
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

describe('小屋装扮系统 API (TDD)', () => {
  describe('GET /api/cottages/my - 获取我的小屋', () => {
    it('应该返回小屋信息 (自动创建)', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/cottages/my`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('cottage');
      expect(response.body.cottage).toHaveProperty('id');
      expect(response.body.cottage.warmthScore).toBe(0);
      expect(response.body.cottage.level).toBe(1);
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/cottages/my`);

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/cottages/:userId - 获取他人小屋', () => {
    it('应该返回伴侣的小屋信息', async () => {
      // 先获取用户 2 的小屋（会自动创建）
      await request(getBaseUrl())
        .get(`${API_BASE}/cottages/my`)
        .set('Authorization', `Bearer ${user2Token}`);

      // 用户 1 访问用户 2 的小屋
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/cottages/${user2Id}`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('cottage');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/cottages/${user2Token.split('.')[0]}`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/cottages/decorations - 购买装饰', () => {
    it('应该成功购买装饰', async () => {
      const decorationData = {
        name: '温馨台灯',
        description: '柔和的台灯，增加温暖度',
        price: 50,
        warmthBonus: 10,
        image: 'https://example.com/lamp.png',
        type: 'FURNITURE',
      };

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(decorationData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('decoration');
      expect(response.body.decoration.name).toBe(decorationData.name);
      expect(response.body.decoration.price).toBe(decorationData.price);
      
      decorationId = response.body.decoration.id;
    });

    it('应该拒绝空名称', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          name: '',
          price: 50,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝负价格', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          name: '测试装饰',
          price: -10,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations`)
        .send({
          name: '测试装饰',
          price: 50,
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/cottages/decorations - 获取装饰列表', () => {
    it('应该返回装饰列表', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/cottages/decorations`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('decorations');
      expect(Array.isArray(response.body.decorations)).toBe(true);
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/cottages/decorations`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/cottages/decorations/:id/place - 摆放装饰', () => {
    it('应该成功摆放装饰', async () => {
      const placeData = {
        position: { x: 100, y: 200 },
        rotation: 0,
        scale: 1,
      };

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations/${decorationId}/place`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(placeData);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });

    it('应该拒绝摆放不存在的装饰', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations/nonexistent-id/place`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          position: { x: 100, y: 200 },
        });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations/${decorationId}/place`)
        .send({
          position: { x: 100, y: 200 },
        });

      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/cottages/layout - 更新小屋布局', () => {
    it('应该成功更新布局', async () => {
      const layoutData = {
        decorations: [
          { id: decorationId, position: { x: 150, y: 250 }, rotation: 45 },
        ],
        background: 'https://example.com/bg.png',
      };

      const response = await request(getBaseUrl())
        .put(`${API_BASE}/cottages/layout`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(layoutData);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('cottage');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .put(`${API_BASE}/cottages/layout`)
        .send({
          decorations: [],
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/cottages/warmth - 获取温暖度', () => {
    it('应该返回温暖度信息', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/cottages/warmth`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('warmthScore');
      expect(response.body).toHaveProperty('level');
      expect(response.body).toHaveProperty('nextLevelScore');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/cottages/warmth`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/cottages/decorations/:id/remove - 移除装饰', () => {
    let newDecorationId: string;

    beforeAll(async () => {
      // 先购买一个新装饰
      const decRes = await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          name: '测试移除装饰',
          price: 30,
          warmthBonus: 5,
          type: 'FURNITURE',
        });
      
      newDecorationId = decRes.body.decoration.id;

      // 摆放装饰
      await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations/${newDecorationId}/place`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          position: { x: 50, y: 50 },
        });
    });

    it('应该成功移除装饰', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations/${newDecorationId}/remove`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });

    it('应该拒绝移除不存在的装饰', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/cottages/decorations/nonexistent-id/remove`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });
});
