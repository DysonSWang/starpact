/**
 * 关系系统路由 - 邀请/绑定
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// 所有关系路由都需要认证
router.use(authMiddleware);

/**
 * POST /api/relationships/invite - 生成邀请码
 */
router.post('/invite', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // 检查是否已有关系
    const existingRelationship = await prisma.relationship.findFirst({
      where: {
        OR: [
          { user1Id: userId },
          { user2Id: userId },
        ],
        status: 'ACCEPTED',
      },
    });

    console.log('用户', userId, '的关系检查:', existingRelationship ? '已有关系' : '无关系');

    if (existingRelationship) {
      res.status(400).json({
        error: '已有生效中的关系',
      });
      return;
    }

    // 生成唯一邀请码并创建关系记录
    const inviteCode = generateInviteCode();

    await prisma.relationship.create({
      data: {
        user1Id: userId,
        status: 'PENDING',
        mode: 'PARTNER',
        inviteCode,
      },
    });

    res.status(201).json({
      inviteCode,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 天有效期
    });
  } catch (error) {
    console.error('生成邀请码失败:', error);
    res.status(500).json({
      error: '生成邀请码失败',
    });
  }
});

/**
 * POST /api/relationships/accept - 接受邀请
 */
router.post('/accept', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const { inviteCode } = req.body;

    if (!inviteCode) {
      res.status(400).json({
        error: '邀请码不能为空',
      });
      return;
    }

    // 查找邀请
    const relationship = await prisma.relationship.findUnique({
      where: { inviteCode },
    });

    console.log('查找邀请码:', inviteCode, '结果:', relationship ? '找到' : '未找到');

    if (!relationship) {
      res.status(404).json({
        error: '邀请码不存在',
      });
      return;
    }

    // 检查邀请是否已使用
    if (relationship.status !== 'PENDING') {
      res.status(400).json({
        error: '邀请码已使用',
      });
      return;
    }

    // 检查是否是邀请者本人
    if (relationship.user1Id === userId) {
      res.status(400).json({
        error: '不能接受自己的邀请',
      });
      return;
    }

    // 接受邀请 - 使用 transactions 确保原子性
    const updatedRelationship = await prisma.$transaction(async (tx) => {
      // 再次检查关系状态 (防止并发)
      const freshRelationship = await tx.relationship.findUnique({
        where: { id: relationship.id },
      });

      if (!freshRelationship || freshRelationship.status !== 'PENDING') {
        throw new Error('邀请码已使用');
      }

      return tx.relationship.update({
        where: { id: relationship.id },
        data: {
          user2Id: userId,
          status: 'ACCEPTED',
          // 不清空邀请码，通过状态判断是否已使用
        },
        include: {
          user1: {
            select: {
              id: true,
              email: true,
              nickname: true,
              avatar: true,
            },
          },
          user2: {
            select: {
              id: true,
              email: true,
              nickname: true,
              avatar: true,
            },
          },
        },
      });
    });

    res.status(200).json({
      relationship: {
        id: updatedRelationship.id,
        status: updatedRelationship.status,
        mode: updatedRelationship.mode,
        user1: updatedRelationship.user1,
        user2: updatedRelationship.user2,
        createdAt: updatedRelationship.createdAt,
      },
    });
  } catch (error) {
    console.error('接受邀请失败:', error);
    res.status(500).json({
      error: '接受邀请失败',
    });
  }
});

/**
 * GET /api/relationships/status - 获取关系状态
 */
router.get('/status', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // 查找关系
    const relationship = await prisma.relationship.findFirst({
      where: {
        OR: [
          { user1Id: userId },
          { user2Id: userId },
        ],
      },
      include: {
        user1: {
          select: {
            id: true,
            email: true,
            nickname: true,
            avatar: true,
          },
        },
        user2: {
          select: {
            id: true,
            email: true,
            nickname: true,
            avatar: true,
          },
        },
      },
    });

    if (!relationship) {
      res.status(200).json({
        relationship: null,
        message: '暂无关系',
      });
      return;
    }

    // 确定伴侣信息
    const partner = relationship.user1Id === userId
      ? relationship.user2
      : relationship.user1;

    res.status(200).json({
      relationship: {
        id: relationship.id,
        status: relationship.status,
        mode: relationship.mode,
        safeWord: relationship.safeWord,
        inviteCode: relationship.inviteCode, // 返回邀请码供前端显示
        partner,
        user1: relationship.user1,
        user2: relationship.user2,
        createdAt: relationship.createdAt,
        updatedAt: relationship.updatedAt,
      },
    });
  } catch (error) {
    console.error('获取关系状态失败:', error);
    res.status(500).json({
      error: '获取关系状态失败',
    });
  }
});

/**
 * PUT /api/relationships/settings - 更新关系设置
 */
router.put('/settings', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const { safeWord, boundaries } = req.body;

    // 查找关系
    const relationship = await prisma.relationship.findFirst({
      where: {
        OR: [
          { user1Id: userId },
          { user2Id: userId },
        ],
        status: 'ACCEPTED',
      },
    });

    if (!relationship) {
      res.status(404).json({
        error: '未找到关系',
      });
      return;
    }

    // 更新设置
    const updatedRelationship = await prisma.relationship.update({
      where: { id: relationship.id },
      data: {
        safeWord: safeWord || relationship.safeWord,
        boundaries: boundaries || relationship.boundaries,
      },
    });

    res.status(200).json({
      relationship: {
        id: updatedRelationship.id,
        status: updatedRelationship.status,
        safeWord: updatedRelationship.safeWord,
        boundaries: updatedRelationship.boundaries,
      },
    });
  } catch (error) {
    console.error('更新关系设置失败:', error);
    res.status(500).json({
      error: '更新关系设置失败',
    });
  }
});

/**
 * 生成唯一邀请码 (6 位字母数字组合)
 */
function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 排除易混淆字符
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export default router;
