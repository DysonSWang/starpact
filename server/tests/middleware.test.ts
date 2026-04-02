/**
 * 认证中间件测试
 * TDD: 先写测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { authMiddleware } from '../src/middleware/auth';

describe('认证中间件 (TDD)', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockRequest = {
      headers: {},
    };
    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    nextFunction = vi.fn();
  });

  it('应该拒绝没有 token 的请求', () => {
    authMiddleware(
      mockRequest as Request,
      mockResponse as Response,
      nextFunction
    );

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringContaining('token') })
    );
    expect(nextFunction).not.toHaveBeenCalled();
  });

  it('应该拒绝无效的 token', () => {
    mockRequest.headers = {
      authorization: 'Bearer invalid-token',
    };

    authMiddleware(
      mockRequest as Request,
      mockResponse as Response,
      nextFunction
    );

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(nextFunction).not.toHaveBeenCalled();
  });

  it('应该允许有效的 token 并通过 next()', () => {
    // 这里需要先实现 generateToken 才能测试
    // TDD 流程：先写测试，再实现
    // 暂时跳过，等 auth utils 实现后再测试
  });

  it('应该从有效 token 中提取用户信息并添加到 request', () => {
    // 同上，等待实现后再测试
  });
});
