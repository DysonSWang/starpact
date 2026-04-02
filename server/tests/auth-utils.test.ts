/**
 * JWT 工具函数测试
 * TDD: 先写测试
 */

import { describe, it, expect } from 'vitest';
import { generateToken, verifyToken, TokenPayload } from '../src/utils/auth';

describe('JWT 工具函数 (TDD)', () => {
  const testPayload: TokenPayload = {
    userId: 'test-user-id-12345',
    email: 'test@example.com',
  };

  describe('generateToken', () => {
    it('应该生成有效的 JWT token', () => {
      const token = generateToken(testPayload);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT 有三部分
    });

    it('应该包含用户信息', () => {
      const token = generateToken(testPayload);
      const decoded = verifyToken(token);
      
      expect(decoded.userId).toBe(testPayload.userId);
      expect(decoded.email).toBe(testPayload.email);
    });

    it('应该设置过期时间', () => {
      const token = generateToken(testPayload);
      const jwt = require('jsonwebtoken');
      const decoded = jwt.decode(token);
      
      expect(decoded.exp).toBeDefined();
      // 过期时间应该是未来的某个时间（7 天后）
      expect(decoded.exp).toBeGreaterThan(Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 6);
    });
  });

  describe('verifyToken', () => {
    it('应该验证有效的 token', () => {
      const token = generateToken(testPayload);
      const decoded = verifyToken(token);
      
      expect(decoded.userId).toBe(testPayload.userId);
    });

    it('应该拒绝过期的 token', () => {
      // 创建一个立即过期的 token（使用 jwt 直接签名）
      const jwt = require('jsonwebtoken');
      const expiredToken = jwt.sign(
        { ...testPayload, exp: Math.floor(Date.now() / 1000) - 1000 },
        process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production'
      );
      
      expect(() => verifyToken(expiredToken)).toThrow(/过期/);
    });

    it('应该拒绝无效的 token', () => {
      expect(() => verifyToken('invalid.token.here')).toThrow();
      expect(() => verifyToken('')).toThrow();
      expect(() => verifyToken(null as any)).toThrow();
    });

    it('应该拒绝被篡改的 token', () => {
      const token = generateToken(testPayload);
      const [header, payload, signature] = token.split('.');
      const tamperedToken = `${header}.${payload}.tampered`;
      
      expect(() => verifyToken(tamperedToken)).toThrow();
    });
  });
});
