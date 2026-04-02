/**
 * 认证中间件 - JWT Token 验证
 */

import { Request, Response, NextFunction } from 'express';
import { extractTokenFromHeader, verifyToken, TokenPayload } from '../utils/auth';

// 扩展 Express Request 类型
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

/**
 * JWT 认证中间件
 * 验证请求中的 Token，并将用户信息添加到 request.user
 */
export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    // 从 header 中提取 token
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      res.status(401).json({
        error: '未提供认证 token',
      });
      return;
    }

    // 验证 token
    const payload = verifyToken(token);

    // 将用户信息添加到 request
    req.user = payload;

    // 继续处理请求
    next();
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({
        error: error.message,
      });
      return;
    }

    res.status(401).json({
      error: '认证失败',
    });
  }
}

/**
 * 可选认证中间件
 * 如果 token 有效则添加用户信息，否则继续 (不报错)
 */
export function optionalAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (token) {
      const payload = verifyToken(token);
      req.user = payload;
    }
  } catch (error) {
    // 忽略错误，继续处理
  }

  next();
}
