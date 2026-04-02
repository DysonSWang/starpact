/**
 * 认证 API 测试 - 用户注册/登录
 * TDD: 先写测试，再实现功能
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import authRoutes from '../src/routes/auth';

const API_BASE = '/api/auth';

// 创建独立的测试服务器
let testApp: express.Application;
let testServer: any;

beforeAll(async () => {
  testApp = express();
  testApp.use(express.json());
  testApp.use(API_BASE, authRoutes);

  await new Promise<void>((resolve) => {
    testServer = testApp.listen(0, () => resolve()); // 使用随机端口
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

describe('认证 API (TDD)', () => {
  describe('POST /api/auth/register - 用户注册', () => {
    it('应该成功注册新用户', async () => {
      const validUser = {
        email: `newuser_${Date.now()}@example.com`,
        password: 'Password123', // 至少 8 位，包含字母和数字
        nickname: '新用户',
      };

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/register`)
        .send(validUser);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(validUser.email);
      expect(response.body.user.nickname).toBe(validUser.nickname);
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.password).toBeUndefined(); // 密码不应返回
    });

    it('应该拒绝重复的邮箱', async () => {
      // 先注册一次
      await request(getBaseUrl())
        .post(`${API_BASE}/register`)
        .send({
          email: 'dup@example.com',
          password: 'Password123',
          nickname: '用户 1',
        });

      // 再次注册相同邮箱
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/register`)
        .send({
          email: 'dup@example.com',
          password: 'Password456',
          nickname: '用户 2',
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝无效的邮箱格式', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/register`)
        .send({
          email: 'invalid-email',
          password: 'Password123',
          nickname: '测试',
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝弱密码', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/register`)
        .send({
          email: 'weak@example.com',
          password: '123', // 太短
          nickname: '测试',
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝缺少必填字段', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/register`)
        .send({
          email: 'test@example.com',
          // 缺少 password
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/login - 用户登录', () => {
    it('应该使用正确的凭证登录成功', async () => {
      // 先注册
      await request(getBaseUrl())
        .post(`${API_BASE}/register`)
        .send({
          email: 'login@example.com',
          password: 'Password123',
          nickname: '登录用户',
        });

      const loginData = {
        email: 'login@example.com',
        password: 'Password123',
      };

      const response = await request(getBaseUrl())
        .post(`${API_BASE}/login`)
        .send(loginData);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(loginData.email);
      expect(response.body).toHaveProperty('token');
    });

    it('应该拒绝错误的密码', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/login`)
        .send({
          email: 'login@example.com',
          password: 'WrongPass1',
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('应该拒绝不存在的用户', async () => {
      const response = await request(getBaseUrl())
        .post(`${API_BASE}/login`)
        .send({
          email: 'nonexistent@example.com',
          password: 'Password123',
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });
  });
});
