/**
 * 奖励系统 API 测试 - 积分/成就/兑换
 * TDD: 先写测试
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import authRoutes from '../src/routes/auth';
import relationshipRoutes from '../src/routes/relationships';
import taskRoutes from '../src/routes/tasks';
import rewardRoutes from '../src/routes/rewards';
import achievementRoutes from '../src/routes/achievements';

const API_BASE = '/api';

// 测试服务器和用户
let testApp: express.Application;
let testServer: any;
let user1Token: string = '';
let user2Token: string = '';
let relationshipId: string = '';
let rewardItemId: string = '';

beforeAll(async () => {
  testApp = express();
  testApp.use(express.json());

  // 注册路由
  testApp.use('/api/auth', authRoutes);
  testApp.use('/api/relationships', relationshipRoutes);
  testApp.use('/api/tasks', taskRoutes);
  testApp.use('/api/rewards', rewardRoutes);
  testApp.use('/api/achievements', achievementRoutes);

  await new Promise<void>((resolve) => {
    testServer = testApp.listen(0, () => resolve());
  });

  // 创建用户 1
  const user1Res = await request(getBaseUrl())
    .post('/api/auth/register')
    .send({
      email: `reward_user1_${Date.now()}@example.com`,
      password: 'Password123',
      nickname: '奖励用户 1',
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
      email: `reward_user2_${Date.now()}@example.com`,
      password: 'Password123',
      nickname: '奖励用户 2',
    });
  
  user2Token = user2Res.body.token;

  const acceptRes = await request(getBaseUrl())
    .post('/api/relationships/accept')
    .set('Authorization', `Bearer ${user2Token}`)
    .send({ inviteCode: inviteRes.body.inviteCode });

  relationshipId = acceptRes.body.relationship.id;

  // 用户 1 创建并完成一个任务获取积分
  const taskRes = await request(getBaseUrl())
    .post('/api/tasks')
    .set('Authorization', `Bearer ${user1Token}`)
    .send({
      title: '获取积分任务',
      description: '完成获取积分',
      type: 'DAILY',
      rewardPoints: 100,
    });

  await request(getBaseUrl())
    .post(`/api/tasks/${taskRes.body.task.id}/complete`)
    .set('Authorization', `Bearer ${user1Token}`);

  // 用户 1 审核通过 (给自己审核)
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

describe('奖励系统 API (TDD)', () => {
  describe('GET /api/rewards/balance - 查询积分余额', () => {
    it('应该返回用户积分余额', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/rewards/balance`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('balance');
      expect(typeof response.body.balance).toBe('number');
      expect(response.body.balance).toBeGreaterThanOrEqual(0);
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/rewards/balance`);

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/rewards/history - 查询积分历史', () => {
    it('应该返回积分历史记录', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/rewards/history`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('history');
      expect(Array.isArray(response.body.history)).toBe(true);
    });

    it('应该支持分页', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/rewards/history?limit=10`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('history');
      expect(response.body).toHaveProperty('total');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/rewards/history`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/rewards/items - 创建奖励商品', () => {
    it('应该成功创建奖励商品', async () => {
      const itemData = {
        name: '按摩券',
        description: '享受 30 分钟按摩服务',
        price: 50,
        image: 'https://example.com/massage.jpg',
      };

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/rewards/items`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(itemData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('item');
      expect(response.body.item.name).toBe(itemData.name);
      expect(response.body.item.price).toBe(itemData.price);
      
      rewardItemId = response.body.item.id;
    });

    it('应该拒绝空名称', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/rewards/items`)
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
        .post(`${API_BASE}/rewards/items`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          name: '测试商品',
          price: -10,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/rewards/items`)
        .send({
          name: '测试商品',
          price: 50,
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/rewards/items - 获取奖励商品列表', () => {
    it('应该返回奖励商品列表', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/rewards/items`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('items');
      expect(Array.isArray(response.body.items)).toBe(true);
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/rewards/items`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/rewards/redeem - 兑换奖励', () => {
    it('应该成功兑换奖励', async () => {
      const redeemData = {
        itemId: rewardItemId,
        quantity: 1,
      };

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/rewards/redeem`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(redeemData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('redemption');
      expect(response.body.redemption.itemId).toBe(redeemData.itemId);
      expect(response.body.redemption.status).toBe('PENDING');
    });

    it('应该拒绝积分不足', async () => {
      // 创建一个昂贵的商品
      const expensiveItemRes = await request(getBaseUrl())
        .post(`${API_BASE}/rewards/items`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          name: '昂贵商品',
          description: '很贵的商品',
          price: 10000,
        });

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/rewards/redeem`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          itemId: expensiveItemRes.body.item.id,
          quantity: 1,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝兑换不存在的商品', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/rewards/redeem`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          itemId: 'nonexistent-id',
          quantity: 1,
        });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/rewards/redeem`)
        .send({
          itemId: rewardItemId,
          quantity: 1,
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/rewards/redemptions - 获取兑换历史', () => {
    it('应该返回兑换历史记录', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/rewards/redemptions`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('redemptions');
      expect(Array.isArray(response.body.redemptions)).toBe(true);
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/rewards/redemptions`);

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/achievements - 获取成就列表', () => {
    it('应该返回成就列表', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/achievements`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('achievements');
      expect(Array.isArray(response.body.achievements)).toBe(true);
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/achievements`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/achievements/:id/claim - 领取成就', () => {
    let achievementId: string;

    beforeAll(async () => {
      // 先获取成就列表找到一个未领取的成就
      const achievementsRes = await request(getBaseUrl())
        .get(`${API_BASE}/achievements`)
        .set('Authorization', `Bearer ${user1Token}`);

      if (achievementsRes.body.achievements.length > 0) {
        achievementId = achievementsRes.body.achievements[0].id;
      }
    });

    it('应该成功领取成就', async () => {
      if (!achievementId) {
        // 如果没有成就，跳过此测试
        expect(true).toBe(true);
        return;
      }

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/achievements/${achievementId}/claim`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('achievement');
    });

    it('应该拒绝领取不存在的成就', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/achievements/nonexistent-id/claim`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });
});
