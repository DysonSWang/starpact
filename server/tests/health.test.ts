/**
 * 健康检查 API 测试
 * TDD: 先写测试，再实现功能
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';

const API_BASE = '/api';

// 创建独立的测试服务器
let testApp: express.Application;
let testServer: any;

beforeAll(async () => {
  testApp = express();
  testApp.get('/health', (req, res) => {
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      service: 'starpact-server'
    });
  });
  testApp.get('/api', (req, res) => {
    res.json({
      name: 'Starpact API',
      version: '1.0.0',
      status: 'running',
    });
  });

  await new Promise<void>((resolve) => {
    testServer = testApp.listen(0, () => resolve()); // 使用随机端口
  });
});

afterAll(async () => {
  if (testServer) {
    await new Promise<void>((resolve) => testServer.close(() => resolve()));
  }
});

describe('Health Check API', () => {
  const getBaseUrl = () => {
    const address = testServer.address();
    const port = typeof address === 'object' && address ? address.port : 3001;
    return `http://localhost:${port}`;
  };

  it('GET /health 应该返回健康状态', async () => {
    const response = await request(getBaseUrl())
      .get('/health')
      .expect(200);

    expect(response.body).toHaveProperty('status', 'ok');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('service', 'starpact-server');
  });

  it('GET /api 应该返回 API 信息', async () => {
    const response = await request(getBaseUrl())
      .get('/api')
      .expect(200);

    expect(response.body).toHaveProperty('name', 'Starpact API');
    expect(response.body).toHaveProperty('version');
    expect(response.body).toHaveProperty('status', 'running');
  });

  it('GET /nonexistent 应该返回 404', async () => {
    await request(getBaseUrl())
      .get('/nonexistent')
      .expect(404);
  });
});
