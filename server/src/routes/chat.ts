/**
 * 聊天系统路由 - 消息管理
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';
import { io } from '../index';

const router = Router();
const prisma = new PrismaClient();

// 所有聊天路由都需要认证
router.use(authMiddleware);

/**
 * POST /api/chat/messages - 发送消息
 */
router.post('/messages', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { relationshipId, content, type = 'TEXT', mediaUrl, duration } = req.body;

    // 验证必填字段
    if (!relationshipId) {
      res.status(400).json({ error: '关系 ID 不能为空' });
      return;
    }

    // 文本消息需要内容，图片/视频消息可以没有内容
    const isMediaMessage = type && ['IMAGE', 'VIDEO', 'VOICE'].includes(type.toUpperCase());
    if (!isMediaMessage && (!content || content.trim().length === 0)) {
      res.status(400).json({ error: '消息内容不能为空' });
      return;
    }

    // 如果是纯媒体消息（没有内容只有 mediaUrl），确保 mediaUrl 存在
    if (isMediaMessage && !mediaUrl) {
      res.status(400).json({ error: '媒体消息需要提供 mediaUrl' });
      return;
    }

    // 检查关系是否存在且用户是成员
    const relationship = await prisma.relationship.findFirst({
      where: {
        id: relationshipId,
        OR: [
          { user1Id: userId },
          { user2Id: userId },
        ],
      },
    });

    if (!relationship) {
      res.status(403).json({ error: '无权访问此关系' });
      return;
    }

    // 创建消息
    const message: any = await prisma.message.create({
      data: {
        relationshipId,
        senderId: userId,
        receiverId: relationship.user1Id === userId ? relationship.user2Id : relationship.user1Id,
        content: content || undefined,
        type,
        mediaUrl: mediaUrl || undefined,
        duration: duration ? parseInt(duration) : undefined,
      } as any,
      include: {
        sender: {
          select: {
            id: true,
            nickname: true,
            avatar: true,
          },
        },
      },
    });

    // 通过 Socket.io 广播给聊天室的所有人
    const roomName = `relationship_${relationshipId}`;
    io.to(roomName).emit('new_message', {
      id: message.id,
      content: message.content,
      type: message.type.toLowerCase(),
      mediaUrl: message.mediaUrl,
      duration: message.duration?.toString() || undefined,
      isRead: message.isRead,
      createdAt: message.createdAt,
      sender: message.sender,
      senderId: message.senderId,
    });

    res.status(201).json({
      message: {
        id: message.id,
        content: message.content,
        type: message.type.toLowerCase(),
        mediaUrl: message.mediaUrl,
        duration: message.duration?.toString() || undefined,
        isRead: message.isRead,
        createdAt: message.createdAt,
        sender: message.sender,
      },
    });
  } catch (error) {
    console.error('发送消息失败:', error);
    res.status(500).json({
      error: '发送消息失败',
    });
  }
});

/**
 * GET /api/chat/messages - 获取消息历史
 */
router.get('/messages', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { relationshipId, limit = 20, cursor = 0 } = req.query;

    if (!relationshipId) {
      res.status(400).json({ error: '关系 ID 不能为空' });
      return;
    }

    // 检查关系是否存在且用户是成员
    const relationship = await prisma.relationship.findFirst({
      where: {
        id: relationshipId as string,
        OR: [
          { user1Id: userId },
          { user2Id: userId },
        ],
      },
    });

    if (!relationship) {
      res.status(403).json({ error: '无权访问此关系' });
      return;
    }

    // 查询消息
    const messages = await prisma.message.findMany({
      where: {
        relationshipId: relationshipId as string,
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip: Number(cursor),
      take: Number(limit),
      include: {
        sender: {
          select: {
            id: true,
            nickname: true,
            avatar: true,
          },
        },
      },
    });

    // 计算下一个游标
    const nextCursor = messages.length >= Number(limit) 
      ? Number(cursor) + messages.length 
      : null;

    res.status(200).json({
      messages: messages.map(msg => ({
        id: msg.id,
        content: msg.content,
        type: msg.type.toLowerCase(),
        mediaUrl: msg.mediaUrl,
        duration: msg.duration,
        isRead: msg.isRead,
        createdAt: msg.createdAt,
        sender: msg.sender,
      })),
      nextCursor,
    });
  } catch (error) {
    console.error('获取消息历史失败:', error);
    res.status(500).json({
      error: '获取消息历史失败',
    });
  }
});

/**
 * PUT /api/chat/messages/:id/read - 标记消息为已读
 */
router.put('/messages/:id/read', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    // 查找消息
    const message = await prisma.message.findUnique({
      where: { id },
      include: {
        relationship: true,
      },
    });

    if (!message) {
      res.status(404).json({ error: '消息不存在' });
      return;
    }

    // 检查用户是否是接收者
    if (message.receiverId !== userId) {
      res.status(403).json({ error: '无权标记此消息' });
      return;
    }

    // 更新已读状态
    await prisma.message.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('标记已读失败:', error);
    res.status(500).json({
      error: '标记已读失败',
    });
  }
});

/**
 * DELETE /api/chat/messages/:id - 删除消息
 */
router.delete('/messages/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    // 查找消息
    const message = await prisma.message.findUnique({
      where: { id },
    });

    if (!message) {
      res.status(404).json({ error: '消息不存在' });
      return;
    }

    // 检查用户是否是发送者
    if (message.senderId !== userId) {
      res.status(403).json({ error: '无权删除此消息' });
      return;
    }

    // 删除消息
    await prisma.message.delete({
      where: { id },
    });

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('删除消息失败:', error);
    res.status(500).json({
      error: '删除消息失败',
    });
  }
});

export default router;
