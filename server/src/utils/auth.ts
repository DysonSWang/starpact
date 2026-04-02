/**
 * JWT 认证工具函数
 */

import jwt from 'jsonwebtoken';
import { z } from 'zod';

// JWT 配置
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Token Payload 类型
export interface TokenPayload {
  userId: string;
  email: string;
  nickname?: string;
  exp?: number;
  iat?: number;
}

// 验证 schema (宽松模式，userId 可以是任意字符串)
const tokenPayloadSchema = z.object({
  userId: z.string(),
  email: z.string().email(),
  nickname: z.string().optional(),
});

/**
 * 生成 JWT Token
 * @param payload - Token 载荷
 * @returns JWT Token 字符串
 */
export function generateToken(payload: TokenPayload): string {
  // 移除可能冲突的 exp/iat 字段，让 jwt.sign 自动设置
  const { exp, iat, ...cleanPayload } = payload;
  return jwt.sign(cleanPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * 验证 JWT Token
 * @param token - JWT Token 字符串
 * @returns 解码后的 Payload
 * @throws Error 如果 token 无效或已过期
 */
export function verifyToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return tokenPayloadSchema.parse(decoded);
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token 已过期');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('无效的 Token');
    }
    throw error;
  }
}

/**
 * 从 Authorization header 中提取 token
 * @param authHeader - Authorization header 值
 * @returns Token 字符串或 null
 */
export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader) {
    return null;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }

  return parts[1];
}

/**
 * 验证邮箱格式
 */
export const emailSchema = z.string().email('邮箱格式不正确');

/**
 * 验证密码强度 (至少 8 位，包含字母和数字)
 */
export const passwordSchema = z
  .string()
  .min(8, '密码长度至少为 8 位')
  .regex(/[A-Za-z]/, '密码必须包含字母')
  .regex(/[0-9]/, '密码必须包含数字');

/**
 * 验证注册数据
 */
export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  nickname: z.string().min(1, '昵称不能为空').max(50, '昵称长度不能超过 50 字符'),
});

/**
 * 验证登录数据 - 支持账号名或昵称登录
 */
export const loginSchema = z.object({
  username: z.string().min(1, '账号名不能为空'),
  password: z.string().min(1, '密码不能为空'),
});
