/**
 * 任务系统 API 测试 - 任务管理
 * TDD: 先写测试
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import authRoutes from '../src/routes/auth';
import relationshipRoutes from '../src/routes/relationships';
import taskRoutes from '../src/routes/tasks';

const API_BASE = '/api';

// 测试服务器和用户
let testApp: express.Application;
let testServer: any;
let user1Token: string = '';
let user2Token: string = '';
let relationshipId: string = '';
let taskId: string = '';

beforeAll(async () => {
  testApp = express();
  testApp.use(express.json());

  // 注册路由
  testApp.use('/api/auth', authRoutes);
  testApp.use('/api/relationships', relationshipRoutes);
  testApp.use('/api/tasks', taskRoutes);

  await new Promise<void>((resolve) => {
    testServer = testApp.listen(0, () => resolve());
  });

  // 创建用户 1
  const user1Res = await request(getBaseUrl())
    .post('/api/auth/register')
    .send({
      email: `task_user1_${Date.now()}@example.com`,
      password: 'Password123',
      nickname: '任务用户 1',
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
      email: `task_user2_${Date.now()}@example.com`,
      password: 'Password123',
      nickname: '任务用户 2',
    });
  
  user2Token = user2Res.body.token;

  const acceptRes = await request(getBaseUrl())
    .post('/api/relationships/accept')
    .set('Authorization', `Bearer ${user2Token}`)
    .send({ inviteCode: inviteRes.body.inviteCode });

  relationshipId = acceptRes.body.relationship.id;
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

describe('任务系统 API (TDD)', () => {
  describe('POST /api/tasks - 创建任务', () => {
    it('应该成功创建任务', async () => {
      const taskData = {
        title: '每日晨跑',
        description: '每天早上跑步 30 分钟',
        type: 'DAILY',
        rewardPoints: 10,
      };

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/tasks`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(taskData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('task');
      expect(response.body.task.title).toBe(taskData.title);
      expect(response.body.task.description).toBe(taskData.description);
      expect(response.body.task.type).toBe(taskData.type);
      expect(response.body.task.rewardPoints).toBe(taskData.rewardPoints);
      expect(response.body.task.status).toBe('PENDING');
      
      taskId = response.body.task.id;
    });

    it('应该拒绝空标题', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/tasks`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: '',
          description: '测试',
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/tasks`)
        .send({
          title: '测试任务',
          description: '测试',
        });

      expect(response.status).toBe(401);
    });

    it('应该支持创建每周任务', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/tasks`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: '每周总结',
          description: '每周日写周总结',
          type: 'WEEKLY',
          rewardPoints: 50,
        });

      expect(response.status).toBe(201);
      expect(response.body.task.type).toBe('WEEKLY');
    });

    it('应该支持创建挑战任务', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/tasks`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: '30 天健身挑战',
          description: '连续 30 天健身',
          type: 'CHALLENGE',
          rewardPoints: 500,
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        });

      expect(response.status).toBe(201);
      expect(response.body.task.type).toBe('CHALLENGE');
      expect(response.body.task.dueDate).toBeDefined();
    });
  });

  describe('GET /api/tasks - 获取任务列表', () => {
    it('应该返回任务列表', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/tasks`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('tasks');
      expect(Array.isArray(response.body.tasks)).toBe(true);
      expect(response.body.tasks.length).toBeGreaterThan(0);
    });

    it('应该支持按状态筛选', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/tasks?status=PENDING`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('tasks');
    });

    it('应该支持按类型筛选', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/tasks?type=DAILY`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('tasks');
    });

    it('应该拒绝未认证请求', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/tasks`);

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/tasks/:id - 获取任务详情', () => {
    it('应该返回任务详情', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('task');
      expect(response.body.task.id).toBe(taskId);
    });

    it('应该拒绝访问不存在的任务', async () => {
      const response = await request(getBaseUrl())
        .get(`${API_BASE}/tasks/nonexistent-id`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/tasks/:id - 更新任务', () => {
    it('应该成功更新任务', async () => {
      const updateData = {
        title: '每日晨跑 (更新版)',
        description: '每天早上跑步 40 分钟',
        rewardPoints: 15,
      };

      const response = await request(getBaseUrl())
        .put(`${API_BASE}/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.task.title).toBe(updateData.title);
      expect(response.body.task.description).toBe(updateData.description);
      expect(response.body.task.rewardPoints).toBe(updateData.rewardPoints);
    });

    it('应该拒绝更新他人的任务', async () => {
      // 用户 2 创建任务
      const taskRes = await request(getBaseUrl())
        .post(`${API_BASE}/tasks`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          title: '用户 2 的任务',
          description: '测试',
        });

      // 用户 1 尝试更新
      const response = await request(getBaseUrl())
        .put(`${API_BASE}/tasks/${taskRes.body.task.id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: '被修改' });

      expect(response.status).toBe(403);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/tasks/:id/complete - 完成任务', () => {
    let taskToCompleteId: string;

    beforeAll(async () => {
      const taskRes = await request(getBaseUrl())
        .post(`${API_BASE}/tasks`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: '待完成任务',
          description: '测试完成',
          type: 'DAILY',
        });
      
      taskToCompleteId = taskRes.body.task.id;
    });

    it('应该成功完成任务', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/tasks/${taskToCompleteId}/complete`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          notes: '今天完成了！',
        });

      expect(response.status).toBe(200);
      expect(response.body.task.status).toBe('COMPLETED');
      expect(response.body.task.completedAt).toBeDefined();
    });

    it('应该拒绝重复完成', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/tasks/${taskToCompleteId}/complete`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/tasks/:id/review - 审核任务', () => {
    let taskToReviewId: string;

    beforeAll(async () => {
      // 用户 2 创建任务并完成
      const taskRes = await request(getBaseUrl())
        .post(`${API_BASE}/tasks`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          title: '待审核任务',
          description: '需要审核',
          type: 'DAILY',
          rewardPoints: 20,
        });

      taskToReviewId = taskRes.body.task.id;

      await request(getBaseUrl())
        .post(`${API_BASE}/tasks/${taskToReviewId}/complete`)
        .set('Authorization', `Bearer ${user2Token}`);
    });

    it('应该成功审核通过任务', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/tasks/${taskToReviewId}/review`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          approved: true,
          comment: '完成得很好！',
        });

      expect(response.status).toBe(200);
      expect(response.body.task.status).toBe('APPROVED');
      expect(response.body.task.reviewComment).toBe('完成得很好！');
    });

    it('应该成功审核拒绝任务', async () => {
      // 创建新任务用于拒绝测试
      const taskRes = await request(getBaseUrl())
        .post(`${API_BASE}/tasks`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          title: '待拒绝任务',
          description: '需要审核',
          type: 'DAILY',
        });

      await request(getBaseUrl())
        .post(`${API_BASE}/tasks/${taskRes.body.task.id}/complete`)
        .set('Authorization', `Bearer ${user2Token}`);

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/tasks/${taskRes.body.task.id}/review`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          approved: false,
          comment: '未完成要求',
        });

      expect(response.status).toBe(200);
      expect(response.body.task.status).toBe('REJECTED');
    });
  });

  describe('DELETE /api/tasks/:id - 删除任务', () => {
    let taskToDeleteId: string;

    beforeAll(async () => {
      const taskRes = await request(getBaseUrl())
        .post(`${API_BASE}/tasks`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: '待删除任务',
          description: '测试删除',
        });
      
      taskToDeleteId = taskRes.body.task.id;
    });

    it('应该成功删除任务', async () => {
      const response = await request(getBaseUrl())
        .delete(`${API_BASE}/tasks/${taskToDeleteId}`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });

    it('应该拒绝删除不存在的任务', async () => {
      const response = await request(getBaseUrl())
        .delete(`${API_BASE}/tasks/nonexistent-id`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });
});
