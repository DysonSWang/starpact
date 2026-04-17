/**
 * 任务系统路由 - 任务管理
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// 所有任务路由都需要认证
router.use(authMiddleware);

/**
 * POST /api/tasks - 创建任务
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { title, description, type = 'DAILY', rewardPoints = 0, dueDate, repeatType, repeatConfig, relationshipId, isShared = false, useOwnPoints = false, assigneeType = 'SELF' } = req.body;

    // 验证必填字段
    if (!title || title.trim().length === 0) {
      res.status(400).json({ error: '任务标题不能为空' });
      return;
    }

    // 如果是共同任务，验证关系是否存在
    if (isShared && relationshipId) {
      const relationship = await prisma.relationship.findFirst({
        where: {
          id: relationshipId,
          status: 'ACCEPTED',
          OR: [{ user1Id: userId }, { user2Id: userId }],
        },
      });

      if (!relationship) {
        res.status(400).json({ error: '无效的关系或尚未绑定' });
        return;
      }
    }

    // 如果 useOwnPoints=true，payerId 就是创建者自己
    const payerId = useOwnPoints ? userId : null;

    // 创建任务
    const task = await prisma.task.create({
      data: {
        userId,
        title,
        description: description || '',
        type,
        rewardPoints,
        dueDate: dueDate ? new Date(dueDate) : null,
        repeatType,
        repeatConfig,
        relationshipId: (isShared || assigneeType === 'PARTNER' || assigneeType === 'BOTH') ? relationshipId : null,
        isShared,
        useOwnPoints,
        rewardPayerId: payerId,
        assigneeType,
      },
    });

    res.status(201).json({
      task: {
        id: task.id,
        title: task.title,
        description: task.description,
        type: task.type,
        status: task.status,
        rewardPoints: task.rewardPoints,
        dueDate: task.dueDate,
        repeatType: task.repeatType,
        isShared: task.isShared,
        assigneeType: task.assigneeType,
        relationshipId: task.relationshipId,
        useOwnPoints: task.useOwnPoints,
        rewardPayerId: task.rewardPayerId,
        createdAt: task.createdAt,
      },
    });
  } catch (error) {
    console.error('创建任务失败:', error);
    res.status(500).json({
      error: '创建任务失败',
    });
  }
});

/**
 * GET /api/tasks - 获取任务列表
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { status, type, limit = 50 } = req.query;

    // 查找用户的关系
    const relationship = await prisma.relationship.findFirst({
      where: {
        status: 'ACCEPTED',
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
    });

    // 获取关系中另一方的用户ID
    const partnerId = relationship
      ? (relationship.user1Id === userId ? relationship.user2Id : relationship.user1Id)
      : null;

    // 构建查询条件：根据执行模式过滤
    // SELF: 只有创建者能看到（创建者本人）
    // PARTNER: 只有对方能看到（关系中的另一方）
    // BOTH: 双方都能看到（isShared + 在关系中）
    const conditions: any[] = [];

    // 自己的任务
    if (relationship) {
      // 有关系时，根据 assigneeType 决定
      conditions.push(
        // 自己创建的 SELF 任务
        { userId, assigneeType: 'SELF' },
        // 自己创建的 BOTH 任务（双方任务）
        { userId, assigneeType: 'BOTH', isShared: true, relationshipId: relationship.id },
        // 对方创建的任务中，自己是执行方的 PARTNER 任务
        { userId: partnerId, assigneeType: 'PARTNER', relationshipId: relationship.id }
      );
    } else {
      // 没有关系时，只能看到自己创建的任务
      conditions.push({ userId });
    }

    const where: any = {
      OR: conditions,
    };

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    // 查询任务
    const tasks = await prisma.task.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Number(limit),
      include: {
        completions: true,
      },
    });

    res.status(200).json({
      tasks: tasks.map(task => ({
        id: task.id,
        title: task.title,
        description: task.description,
        type: task.type,
        status: task.status,
        rewardPoints: task.rewardPoints,
        dueDate: task.dueDate,
        repeatType: task.repeatType,
        isShared: task.isShared,
        assigneeType: task.assigneeType,
        relationshipId: task.relationshipId,
        completedAt: task.completedAt,
        createdAt: task.createdAt,
        completions: task.completions.map(c => ({ userId: c.userId, completedAt: c.completedAt })),
      })),
    });
  } catch (error) {
    console.error('获取任务列表失败:', error);
    res.status(500).json({
      error: '获取任务列表失败',
    });
  }
});

/**
 * GET /api/tasks/:id - 获取任务详情
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      res.status(404).json({ error: '任务不存在' });
      return;
    }

    // 检查权限
    if (task.userId !== userId) {
      res.status(403).json({ error: '无权访问此任务' });
      return;
    }

    res.status(200).json({
      task: {
        id: task.id,
        title: task.title,
        description: task.description,
        type: task.type,
        status: task.status,
        rewardPoints: task.rewardPoints,
        dueDate: task.dueDate,
        repeatType: task.repeatType,
        repeatConfig: task.repeatConfig,
        completedAt: task.completedAt,
        reviewedAt: task.reviewedAt,
        reviewStatus: task.reviewStatus,
        reviewComment: task.reviewComment,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
      },
    });
  } catch (error) {
    console.error('获取任务详情失败:', error);
    res.status(500).json({
      error: '获取任务详情失败',
    });
  }
});

/**
 * PUT /api/tasks/:id - 更新任务
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const { title, description, rewardPoints, dueDate } = req.body;

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      res.status(404).json({ error: '任务不存在' });
      return;
    }

    // 检查权限
    if (task.userId !== userId) {
      res.status(403).json({ error: '无权修改此任务' });
      return;
    }

    // 更新任务
    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        title: title || task.title,
        description: description !== undefined ? description : task.description,
        rewardPoints: rewardPoints !== undefined ? rewardPoints : task.rewardPoints,
        dueDate: dueDate ? new Date(dueDate) : task.dueDate,
      },
    });

    res.status(200).json({
      task: {
        id: updatedTask.id,
        title: updatedTask.title,
        description: updatedTask.description,
        rewardPoints: updatedTask.rewardPoints,
        dueDate: updatedTask.dueDate,
        updatedAt: updatedTask.updatedAt,
      },
    });
  } catch (error) {
    console.error('更新任务失败:', error);
    res.status(500).json({
      error: '更新任务失败',
    });
  }
});

/**
 * POST /api/tasks/:id/complete - 完成任务
 */
router.post('/:id/complete', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const task = await prisma.task.findUnique({
      where: { id },
      include: { completions: true },
    });

    if (!task) {
      res.status(404).json({ error: '任务不存在' });
      return;
    }

    // 检查权限：如果是共同任务，关系中的任何人都可以完成
    if (task.isShared && task.relationshipId) {
      const relationship = await prisma.relationship.findFirst({
        where: {
          id: task.relationshipId,
          status: 'ACCEPTED',
          OR: [{ user1Id: userId }, { user2Id: userId }],
        },
      });

      if (!relationship) {
        res.status(403).json({ error: '只有关系中的成员才能完成此任务' });
        return;
      }
    } else if (task.userId !== userId) {
      res.status(403).json({ error: '无权完成此任务' });
      return;
    }

    // 检查任务状态
    if (task.status === 'COMPLETED' || task.status === 'APPROVED' || task.status === 'REJECTED') {
      res.status(400).json({ error: '任务已完成或已审核' });
      return;
    }

    // 检查是否已经完成过（对于共同任务）
    const existingCompletion = task.completions.find(c => c.userId === userId);
    if (existingCompletion) {
      res.status(400).json({ error: '你已经完成过此任务' });
      return;
    }

    // 如果是共同任务，记录完成
    if (task.isShared) {
      await prisma.taskCompletion.create({
        data: {
          taskId: id,
          userId,
        },
      });

      // 重新查询检查是否双方都完成了
      const updatedTask = await prisma.task.findUnique({
        where: { id },
        include: { completions: true },
      });

      // 查找关系中的另一方
      const relationship = task.relationshipId
        ? await prisma.relationship.findFirst({
            where: {
              id: task.relationshipId,
              status: 'ACCEPTED',
            },
          })
        : null;

      const partnerId = relationship?.user1Id === userId ? relationship?.user2Id : relationship?.user1Id;
      const partnerCompleted = updatedTask?.completions.some(c => c.userId === partnerId);

      // 只有双方都完成了，状态才变为 COMPLETED
      if (partnerCompleted) {
        await prisma.task.update({
          where: { id },
          data: {
            status: 'COMPLETED',
            completedAt: new Date(),
          },
        });
      }

      const finalTask = await prisma.task.findUnique({
        where: { id },
        include: { completions: true },
      });

      res.status(200).json({
        task: {
          id: finalTask!.id,
          status: finalTask!.status,
          completedAt: finalTask!.completedAt,
          completions: finalTask!.completions.map(c => ({ userId: c.userId, completedAt: c.completedAt })),
        },
      });
    } else {
      // 非共同任务，直接完成
      const updatedTask = await prisma.task.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });

      res.status(200).json({
        task: {
          id: updatedTask.id,
          status: updatedTask.status,
          completedAt: updatedTask.completedAt,
        },
      });
    }
  } catch (error) {
    console.error('完成任务失败:', error);
    res.status(500).json({
      error: '完成任务失败',
    });
  }
});

/**
 * POST /api/tasks/:id/review - 审核任务
 */
router.post('/:id/review', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const { approved, comment } = req.body;

    const task = await prisma.task.findUnique({
      where: { id },
      include: { completions: true },
    });

    if (!task) {
      res.status(404).json({ error: '任务不存在' });
      return;
    }

    // 检查任务是否已完成待审核
    if (task.status !== 'COMPLETED') {
      res.status(400).json({ error: '任务未完成，无法审核' });
      return;
    }

    // 确定完成者：共同任务下是最后完成的人，非共同任务就是创建者
    let completerId = task.userId;
    if (task.isShared && task.completions.length > 0) {
      // 共同任务：completerId 是完成记录中的用户
      completerId = task.completions[task.completions.length - 1].userId;
    }

    // 审核通过：处理积分变动
    let actualRewardPoints = task.rewardPoints;
    if (approved) {
      // 随机奖励1-100%
      const randomMultiplier = Math.random(); // 0.0 ~ 1.0
      actualRewardPoints = Math.floor(task.rewardPoints * randomMultiplier);

      if (task.useOwnPoints && task.rewardPayerId) {
        // ===== 用自己的积分奖励对方 =====
        // 从付款方扣积分（TRANSFER_OUT）
        await prisma.pointLedger.create({
          data: {
            userId: task.rewardPayerId,
            amount: -actualRewardPoints,
            type: 'TRANSFER_OUT',
            taskId: task.id,
            fromUserId: task.rewardPayerId,
            toUserId: completerId,
            description: `任务奖励转出：${task.title}`,
          },
        });

        // 给完成者加积分（TRANSFER_IN）
        await prisma.pointLedger.create({
          data: {
            userId: completerId,
            amount: actualRewardPoints,
            type: 'TRANSFER_IN',
            taskId: task.id,
            fromUserId: task.rewardPayerId,
            toUserId: completerId,
            description: `完成任务获得奖励：${task.title}`,
          },
        });
      } else {
        // ===== 系统奖励：任务创建者获得积分 =====
        await prisma.pointLedger.create({
          data: {
            userId: task.userId,
            amount: actualRewardPoints,
            type: 'EARN',
            taskId: task.id,
            description: `完成任务获得奖励：${task.title}`,
          },
        });
      }
    }

    // 更新任务状态
    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        status: approved ? 'APPROVED' : 'REJECTED',
        reviewedBy: userId,
        reviewedAt: new Date(),
        reviewStatus: approved ? 'APPROVED' : 'REJECTED',
        reviewComment: comment || '',
      },
    });

    res.status(200).json({
      task: {
        id: updatedTask.id,
        status: updatedTask.status,
        reviewStatus: updatedTask.reviewStatus,
        reviewComment: updatedTask.reviewComment,
        reviewedAt: updatedTask.reviewedAt,
      },
      actualRewardPoints,  // 实际发放的积分（随机1-100%）
      originalRewardPoints: task.rewardPoints,  // 原始任务积分
    });
  } catch (error) {
    console.error('审核任务失败:', error);
    res.status(500).json({
      error: '审核任务失败',
    });
  }
});

/**
 * DELETE /api/tasks/:id - 删除任务
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      res.status(404).json({ error: '任务不存在' });
      return;
    }

    // 检查权限
    if (task.userId !== userId) {
      res.status(403).json({ error: '无权删除此任务' });
      return;
    }

    // 删除任务
    await prisma.task.delete({
      where: { id },
    });

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('删除任务失败:', error);
    res.status(500).json({
      error: '删除任务失败',
    });
  }
});

export default router;
