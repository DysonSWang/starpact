/**
 * 认证路由 - 用户注册/登录
 */

import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { registerSchema, loginSchema, generateToken } from '../utils/auth';

const router = Router();
const prisma = new PrismaClient();

/**
 * POST /api/auth/register - 用户注册
 */
router.post('/register', async (req: Request, res: Response) => {
  try {
    // 验证请求数据
    const validatedData = registerSchema.parse(req.body);

    // 检查邮箱是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      res.status(400).json({
        error: '该邮箱已被注册',
      });
      return;
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // 创建用户
    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        password: hashedPassword,
        nickname: validatedData.nickname,
      },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatar: true,
        createdAt: true,
      },
    });

    // 生成 token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      nickname: user.nickname || undefined,
    });

    res.status(201).json({
      user,
      token,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      res.status(400).json({
        error: '数据验证失败',
        details: (error as any).errors,
      });
      return;
    }

    console.error('注册失败:', error);
    res.status(500).json({
      error: '注册失败，请稍后重试',
    });
  }
});

/**
 * POST /api/auth/login - 用户登录（支持账号名或昵称）
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    // 验证请求数据
    const validatedData = loginSchema.parse(req.body);
    const { username, password } = validatedData;

    // 支持账号名或昵称登录
    let user;

    // 先尝试按昵称查找
    user = await prisma.user.findFirst({
      where: { nickname: username },
    });

    // 如果昵称没找到，尝试按邮箱查找（兼容旧版）
    if (!user) {
      user = await prisma.user.findUnique({
        where: { email: username },
      });
    }

    if (!user) {
      res.status(401).json({
        error: '账号或密码错误',
      });
      return;
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      res.status(401).json({
        error: '账号或密码错误',
      });
      return;
    }

    // 检查是否今日已签到
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    const lastLogin = user.lastLoginAt ? new Date(user.lastLoginAt) : null;

    let loginReward = null;
    let newConsecutiveLogins = user.consecutiveLogins;

    // 判断是否需要发放登录奖励
    const needReward = !lastLogin || lastLogin < todayStart;

    if (needReward) {
      // 更新连续登录天数
      const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);
      const wasYesterday = lastLogin && lastLogin >= yesterdayStart && lastLogin < todayStart;

      if (wasYesterday) {
        // 昨天已签到，连续登录+1
        newConsecutiveLogins = user.consecutiveLogins + 1;
      } else if (!lastLogin) {
        // 首次登录
        newConsecutiveLogins = 1;
      } else {
        // 中断了，重新计算
        newConsecutiveLogins = 1;
      }

      // 计算奖励积分（连续登录天数越多，奖励越多，上限50）
      const basePoints = 5;
      const bonusPerDay = 2;
      const maxBonus = 50;
      const rewardPoints = Math.min(basePoints + (newConsecutiveLogins - 1) * bonusPerDay, maxBonus);

      // 写入积分流水
      await prisma.pointLedger.create({
        data: {
          userId: user.id,
          amount: rewardPoints,
          type: 'LOGIN',
          description: `登录奖励：连续签到${newConsecutiveLogins}天`,
        },
      });

      // 更新用户登录信息
      await prisma.user.update({
        where: { id: user.id },
        data: {
          lastLoginAt: now,
          consecutiveLogins: newConsecutiveLogins,
        },
      });

      loginReward = {
        points: rewardPoints,
        consecutiveLogins: newConsecutiveLogins,
        isFirst: !lastLogin,
      };
    }

    // 生成 token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      nickname: user.nickname || undefined,
    });

    // 返回用户信息 (不包含密码)
    const userResponse = {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      avatar: user.avatar,
      createdAt: user.createdAt,
    };

    res.status(200).json({
      user: userResponse,
      token,
      loginReward,  // 有值表示今日获得了签到奖励
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      res.status(400).json({
        error: '数据验证失败',
        details: (error as any).errors,
      });
      return;
    }

    console.error('登录失败:', error);
    res.status(500).json({
      error: '登录失败，请稍后重试',
    });
  }
});

/**
 * PATCH /api/auth/profile - 更新当前用户信息
 */
router.patch('/profile', async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: '未认证',
      });
      return;
    }

    const { nickname, avatar } = req.body;

    // 更新用户信息
    const updateData: { nickname?: string; avatar?: string } = {};
    if (nickname !== undefined) updateData.nickname = nickname;
    if (avatar !== undefined) updateData.avatar = avatar;

    const user = await prisma.user.update({
      where: { id: req.user.userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        nickname: true,
        avatar: true,
        phone: true,
        createdAt: true,
      },
    });

    res.status(200).json(user);
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.status(500).json({
      error: '更新用户信息失败',
    });
  }
});

/**
 * GET /api/auth/me - 获取当前用户信息
 */
router.get('/me', async (req: Request, res: Response) => {
  try {
    // 从 request 中获取用户信息 (由 authMiddleware 添加)
    if (!req.user) {
      res.status(401).json({
        error: '未认证',
      });
      return;
    }

    // 查找用户
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatar: true,
        phone: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.status(404).json({
        error: '用户不存在',
      });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({
      error: '获取用户信息失败',
    });
  }
});

export default router;
