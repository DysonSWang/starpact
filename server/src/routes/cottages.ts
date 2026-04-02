/**
 * 小屋装扮系统路由
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// 所有小屋路由都需要认证
router.use(authMiddleware);

/**
 * GET /api/cottages/my - 获取我的小屋
 */
router.get('/my', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // 查找小屋，不存在则创建
    let cottage = await prisma.cottage.findUnique({
      where: { userId },
    });

    if (!cottage) {
      cottage = await prisma.cottage.create({
        data: {
          userId,
          warmthScore: 0,
          level: 1,
        },
      });
    }

    res.status(200).json({
      cottage: {
        id: cottage.id,
        userId: cottage.userId,
        warmthScore: cottage.warmthScore,
        level: cottage.level,
        decorations: cottage.decorations ? JSON.parse(cottage.decorations) : [],
        layout: cottage.layout ? JSON.parse(cottage.layout) : null,
        createdAt: cottage.createdAt,
        updatedAt: cottage.updatedAt,
      },
    });
  } catch (error) {
    console.error('获取小屋失败:', error);
    res.status(500).json({
      error: '获取小屋失败',
    });
  }
});

/**
 * GET /api/cottages/warmth - 获取温暖度
 */
router.get('/warmth', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const cottage = await prisma.cottage.findUnique({
      where: { userId },
    });

    if (!cottage) {
      res.status(404).json({ error: '小屋不存在' });
      return;
    }

    // 计算下一等级所需温暖度
    const nextLevelScore = cottage.level * 100;

    res.status(200).json({
      warmthScore: cottage.warmthScore,
      level: cottage.level,
      nextLevelScore,
      progress: cottage.warmthScore / nextLevelScore,
    });
  } catch (error) {
    console.error('获取温暖度失败:', error);
    res.status(500).json({
      error: '获取温暖度失败',
    });
  }
});

/**
 * GET /api/cottages/decorations - 获取装饰列表
 */
router.get('/decorations', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    try {
      const decorations = await prisma.decoration.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json({
        decorations: decorations.map(dec => ({
          id: dec.id,
          name: dec.name,
          description: dec.description,
          price: dec.price,
          warmthBonus: dec.warmthBonus,
          image: dec.image,
          type: dec.type,
          owned: dec.owned,
          placed: dec.placed,
          position: dec.position ? JSON.parse(dec.position) : null,
          rotation: dec.rotation,
          scale: dec.scale,
          createdAt: dec.createdAt,
        })),
      });
    } catch (e) {
      res.status(200).json({ decorations: [] });
    }
  } catch (error) {
    console.error('获取装饰列表失败:', error);
    res.status(500).json({
      error: '获取装饰列表失败',
    });
  }
});

/**
 * POST /api/cottages/decorations - 购买装饰
 */
router.post('/decorations', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { name, description, price, warmthBonus, image, type } = req.body;

    if (!name || name.trim().length === 0) {
      res.status(400).json({ error: '装饰名称不能为空' });
      return;
    }

    if (price < 0) {
      res.status(400).json({ error: '价格不能为负数' });
      return;
    }

    const tasks = await prisma.task.findMany({
      where: { userId, status: 'APPROVED' },
      select: { rewardPoints: true },
    });

    const totalEarned = tasks.reduce((sum, task) => sum + task.rewardPoints, 0);

    const redemptions = await prisma.rewardRedemption.findMany({
      where: { userId, status: 'COMPLETED' },
      include: { item: true },
    });

    const totalSpent = redemptions.reduce((sum, r) => sum + r.item.price * r.quantity, 0);
    const balance = totalEarned - totalSpent;

    if (balance < price) {
      res.status(400).json({ error: '积分不足' });
      return;
    }

    const decoration = await prisma.decoration.create({
      data: {
        userId,
        name,
        description: description || '',
        price,
        warmthBonus: warmthBonus || 0,
        image: image || '',
        type: type || 'FURNITURE',
        owned: true,
      },
    });

    res.status(201).json({
      decoration: {
        id: decoration.id,
        name: decoration.name,
        description: decoration.description,
        price: decoration.price,
        warmthBonus: decoration.warmthBonus,
        image: decoration.image,
        type: decoration.type,
        owned: decoration.owned,
        createdAt: decoration.createdAt,
      },
    });
  } catch (error) {
    console.error('购买装饰失败:', error);
    res.status(500).json({
      error: '购买装饰失败',
    });
  }
});

/**
 * POST /api/cottages/decorations/:id/place - 摆放装饰
 */
router.post('/decorations/:id/place', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const { position, rotation = 0, scale = 1 } = req.body;

    const decoration = await prisma.decoration.findUnique({ where: { id } });

    if (!decoration) {
      res.status(404).json({ error: '装饰不存在' });
      return;
    }

    if (decoration.userId !== userId) {
      res.status(403).json({ error: '无权操作此装饰' });
      return;
    }

    await prisma.decoration.update({
      where: { id },
      data: { placed: true, position: JSON.stringify(position), rotation, scale },
    });

    const cottage = await prisma.cottage.findUnique({ where: { userId } });
    if (cottage) {
      await prisma.cottage.update({
        where: { userId },
        data: { warmthScore: cottage.warmthScore + decoration.warmthBonus },
      });
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('摆放装饰失败:', error);
    res.status(500).json({ error: '摆放装饰失败' });
  }
});

/**
 * POST /api/cottages/decorations/:id/remove - 移除装饰
 */
router.post('/decorations/:id/remove', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const decoration = await prisma.decoration.findUnique({ where: { id } });

    if (!decoration) {
      res.status(404).json({ error: '装饰不存在' });
      return;
    }

    if (decoration.userId !== userId) {
      res.status(403).json({ error: '无权操作此装饰' });
      return;
    }

    await prisma.decoration.update({
      where: { id },
      data: { placed: false, position: null, rotation: 0, scale: 1 },
    });

    const cottage = await prisma.cottage.findUnique({ where: { userId } });
    if (cottage) {
      await prisma.cottage.update({
        where: { userId },
        data: { warmthScore: Math.max(0, cottage.warmthScore - decoration.warmthBonus) },
      });
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('移除装饰失败:', error);
    res.status(500).json({ error: '移除装饰失败' });
  }
});

/**
 * PUT /api/cottages/layout - 更新小屋布局
 */
router.put('/layout', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { decorations, background } = req.body;

    let cottage = await prisma.cottage.findUnique({ where: { userId } });

    if (!cottage) {
      cottage = await prisma.cottage.create({
        data: { userId, warmthScore: 0, level: 1 },
      });
    }

    const updatedCottage = await prisma.cottage.update({
      where: { userId },
      data: {
        decorations: JSON.stringify(decorations || []),
        layout: JSON.stringify({ decorations: decorations || [], background: background || '' }),
      },
    });

    res.status(200).json({
      cottage: {
        id: updatedCottage.id,
        warmthScore: updatedCottage.warmthScore,
        level: updatedCottage.level,
        layout: updatedCottage.layout ? JSON.parse(updatedCottage.layout) : null,
      },
    });
  } catch (error) {
    console.error('更新布局失败:', error);
    res.status(500).json({ error: '更新布局失败' });
  }
});

/**
 * GET /api/cottages/:userId - 获取他人小屋
 */
router.get('/:userId', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const targetUserId = req.params.userId;

    const relationship = await prisma.relationship.findFirst({
      where: {
        OR: [
          { user1Id: userId, user2Id: targetUserId },
          { user1Id: targetUserId, user2Id: userId },
        ],
        status: 'ACCEPTED',
      },
    });

    if (!relationship) {
      res.status(403).json({ error: '无权访问此小屋' });
      return;
    }

    const cottage = await prisma.cottage.findUnique({
      where: { userId: targetUserId },
    });

    if (!cottage) {
      res.status(404).json({ error: '小屋不存在' });
      return;
    }

    res.status(200).json({
      cottage: {
        id: cottage.id,
        userId: cottage.userId,
        warmthScore: cottage.warmthScore,
        level: cottage.level,
        decorations: cottage.decorations ? JSON.parse(cottage.decorations) : [],
        layout: cottage.layout ? JSON.parse(cottage.layout) : null,
      },
    });
  } catch (error) {
    console.error('获取他人小屋失败:', error);
    res.status(500).json({ error: '获取他人小屋失败' });
  }
});

export default router;
