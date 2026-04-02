/**
 * 成就系统路由
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// 所有成就路由都需要认证
router.use(authMiddleware);

/**
 * GET /api/achievements - 获取成就列表
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // 检查是否有成就数据，没有则初始化
    const existingAchievements = await prisma.achievement.count();
    if (existingAchievements === 0) {
      // 初始化默认成就
      await prisma.achievement.createMany({
        data: [
          { name: '初次相遇', description: '完成第一次关系绑定', icon: '🎉', points: 10, order: 1 },
          { name: '任务新手', description: '完成第一个任务', icon: '⭐', points: 20, order: 2 },
          { name: '坚持就是胜利', description: '连续 7 天完成任务', icon: '🔥', points: 100, order: 3 },
          { name: '沟通达人', description: '发送 100 条消息', icon: '💬', points: 50, order: 4 },
          { name: '温暖小屋', description: '小屋温暖度达到 100', icon: '🏠', points: 80, order: 5 },
        ],
      });
    }

    // 获取所有成就
    const achievements = await prisma.achievement.findMany({
      orderBy: { order: 'asc' },
    });

    // 获取用户已解锁的成就
    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true, unlockedAt: true },
    });

    const unlockedIds = new Set(userAchievements.map(ua => ua.achievementId));

    res.status(200).json({
      achievements: achievements.map(achievement => ({
        id: achievement.id,
        name: achievement.name,
        description: achievement.description,
        icon: achievement.icon,
        points: achievement.points,
        unlocked: unlockedIds.has(achievement.id),
        unlockedAt: userAchievements.find(ua => ua.achievementId === achievement.id)?.unlockedAt,
      })),
    });
  } catch (error) {
    console.error('获取成就列表失败:', error);
    res.status(500).json({
      error: '获取成就列表失败',
    });
  }
});

/**
 * POST /api/achievements/:id/claim - 领取成就
 */
router.post('/:id/claim', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    // 查找成就
    const achievement = await prisma.achievement.findUnique({
      where: { id },
    });

    if (!achievement) {
      res.status(404).json({ error: '成就不存在' });
      return;
    }

    // 检查是否已领取
    const existing = await prisma.userAchievement.findFirst({
      where: {
        userId,
        achievementId: id,
      },
    });

    if (existing) {
      res.status(400).json({ error: '成就已领取' });
      return;
    }

    // 检查成就是否可领取 (根据条件)
    // 这里简化处理，实际应该检查成就条件
    // 例如：完成任务数量、连续登录天数等

    // 领取成就
    const userAchievement = await prisma.userAchievement.create({
      data: {
        userId,
        achievementId: id,
      },
    });

    res.status(200).json({
      achievement: {
        id: userAchievement.achievementId,
        unlockedAt: userAchievement.unlockedAt,
      },
    });
  } catch (error) {
    console.error('领取成就失败:', error);
    res.status(500).json({
      error: '领取成就失败',
    });
  }
});

export default router;
