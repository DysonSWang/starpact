/**
 * 奖励系统路由 - 积分/兑换/成就
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// 所有奖励路由都需要认证
router.use(authMiddleware);

/**
 * GET /api/rewards/balance - 查询积分余额
 */
router.get('/balance', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // 查询用户总积分 (任务奖励 - 兑换消费)
    const tasks = await prisma.task.findMany({
      where: {
        userId,
        status: 'APPROVED',
      },
      select: {
        rewardPoints: true,
      },
    });

    const totalEarned = tasks.reduce((sum, task) => sum + task.rewardPoints, 0);

    // 查询已消费的积分
    const redemptions = await prisma.rewardRedemption.findMany({
      where: {
        userId,
        status: 'COMPLETED',
      },
      include: {
        item: true,
      },
    });

    const totalSpent = redemptions.reduce((sum, redemption) => sum + redemption.item.price * redemption.quantity, 0);

    const balance = totalEarned - totalSpent;

    res.status(200).json({
      balance,
      totalEarned,
      totalSpent,
    });
  } catch (error) {
    console.error('查询积分余额失败:', error);
    res.status(500).json({
      error: '查询积分余额失败',
    });
  }
});

/**
 * GET /api/rewards/history - 查询积分历史
 */
router.get('/history', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { limit = 20, offset = 0 } = req.query;

    // 获取任务奖励记录
    const tasks = await prisma.task.findMany({
      where: {
        userId,
        status: 'APPROVED',
      },
      orderBy: { reviewedAt: 'desc' },
      take: Number(limit),
      skip: Number(offset),
      select: {
        id: true,
        title: true,
        rewardPoints: true,
        reviewedAt: true,
        type: true,
      },
    });

    // 获取兑换记录
    const redemptions = await prisma.rewardRedemption.findMany({
      where: {
        userId,
      },
      orderBy: { createdAt: 'desc' },
      take: Number(limit),
      skip: Number(offset),
      include: {
        item: {
          select: {
            name: true,
            price: true,
          },
        },
      },
    });

    // 合并历史记录
    const history = [
      ...tasks.map(task => ({
        id: task.id,
        type: 'EARN' as const,
        amount: task.rewardPoints,
        description: `完成任务：${task.title}`,
        createdAt: task.reviewedAt,
      })),
      ...redemptions.map(redemption => ({
        id: redemption.id,
        type: 'SPEND' as const,
        amount: -redemption.item.price * redemption.quantity,
        description: `兑换：${redemption.item.name}`,
        createdAt: redemption.createdAt,
      })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.status(200).json({
      history,
      total: history.length,
    });
  } catch (error) {
    console.error('查询积分历史失败:', error);
    res.status(500).json({
      error: '查询积分历史失败',
    });
  }
});

/**
 * POST /api/rewards/items - 创建奖励商品
 */
router.post('/items', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { name, description, price, image, stock } = req.body;

    // 验证必填字段
    if (!name || name.trim().length === 0) {
      res.status(400).json({ error: '商品名称不能为空' });
      return;
    }

    if (price < 0) {
      res.status(400).json({ error: '价格不能为负数' });
      return;
    }

    // 创建商品
    const item = await prisma.rewardItem.create({
      data: {
        name,
        description: description || '',
        price,
        image: image || '',
        stock: stock || -1, // -1 表示无限库存
        createdBy: userId,
      },
    });

    res.status(201).json({
      item: {
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        image: item.image,
        stock: item.stock,
        createdAt: item.createdAt,
      },
    });
  } catch (error) {
    console.error('创建奖励商品失败:', error);
    res.status(500).json({
      error: '创建奖励商品失败',
    });
  }
});

/**
 * GET /api/rewards/items - 获取奖励商品列表
 */
router.get('/items', async (req: Request, res: Response) => {
  try {
    const items = await prisma.rewardItem.findMany({
      where: {
        active: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      items: items.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        image: item.image,
        stock: item.stock,
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    console.error('获取奖励商品列表失败:', error);
    res.status(500).json({
      error: '获取奖励商品列表失败',
    });
  }
});

/**
 * POST /api/rewards/redeem - 兑换奖励
 */
router.post('/redeem', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { itemId, quantity = 1 } = req.body;

    // 查找商品
    const item = await prisma.rewardItem.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      res.status(404).json({ error: '商品不存在' });
      return;
    }

    // 检查库存
    if (item.stock !== -1 && item.stock < quantity) {
      res.status(400).json({ error: '库存不足' });
      return;
    }

    // 计算用户积分余额
    const tasks = await prisma.task.findMany({
      where: {
        userId,
        status: 'APPROVED',
      },
      select: {
        rewardPoints: true,
      },
    });

    const totalEarned = tasks.reduce((sum, task) => sum + task.rewardPoints, 0);

    const redemptions = await prisma.rewardRedemption.findMany({
      where: {
        userId,
        status: 'COMPLETED',
      },
      include: {
        item: true,
      },
    });

    const totalSpent = redemptions.reduce((sum, redemption) => sum + redemption.item.price * redemption.quantity, 0);
    const balance = totalEarned - totalSpent;

    // 检查积分是否足够
    const totalPrice = item.price * quantity;
    if (balance < totalPrice) {
      res.status(400).json({ error: '积分不足' });
      return;
    }

    // 创建兑换记录
    const redemption = await prisma.rewardRedemption.create({
      data: {
        userId,
        itemId,
        quantity,
        status: 'PENDING',
      },
    });

    // 更新库存
    if (item.stock !== -1) {
      await prisma.rewardItem.update({
        where: { id: itemId },
        data: {
          stock: item.stock - quantity,
        },
      });
    }

    res.status(201).json({
      redemption: {
        id: redemption.id,
        itemId: redemption.itemId,
        quantity: redemption.quantity,
        status: redemption.status,
        createdAt: redemption.createdAt,
      },
    });
  } catch (error) {
    console.error('兑换奖励失败:', error);
    res.status(500).json({
      error: '兑换奖励失败',
    });
  }
});

/**
 * GET /api/rewards/redemptions - 获取兑换历史
 */
router.get('/redemptions', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const redemptions = await prisma.rewardRedemption.findMany({
      where: {
        userId,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        item: {
          select: {
            name: true,
            price: true,
            image: true,
          },
        },
      },
    });

    res.status(200).json({
      redemptions: redemptions.map(redemption => ({
        id: redemption.id,
        item: {
          id: redemption.item.id,
          name: redemption.item.name,
          price: redemption.item.price,
          image: redemption.item.image,
        },
        quantity: redemption.quantity,
        totalPrice: redemption.item.price * redemption.quantity,
        status: redemption.status,
        createdAt: redemption.createdAt,
      })),
    });
  } catch (error) {
    console.error('获取兑换历史失败:', error);
    res.status(500).json({
      error: '获取兑换历史失败',
    });
  }
});

export default router;
