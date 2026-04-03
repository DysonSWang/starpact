/**
 * 定时重置重复任务
 * - DAILY 任务在每天凌晨自动重置为 PENDING
 * - WEEKLY 任务在每周一凌晨自动重置为 PENDING
 */

import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * 重置每日任务
 * 找到昨天的 DAILY COMPLETED 任务，重置为 PENDING
 */
async function resetDailyTasks() {
  const now = new Date();
  const startOfYesterday = new Date(now);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  startOfYesterday.setHours(0, 0, 0, 0);

  const endOfYesterday = new Date(now);
  endOfYesterday.setDate(endOfYesterday.getDate() - 1);
  endOfYesterday.setHours(23, 59, 59, 999);

  try {
    const result = await prisma.task.updateMany({
      where: {
        type: 'DAILY',
        status: 'COMPLETED',
        isShared: false,  // 只重置个人任务，共同任务需要单独处理
        completedAt: {
          gte: startOfYesterday,
          lte: endOfYesterday,
        },
      },
      data: {
        status: 'PENDING',
        completedAt: null,
      },
    });

    console.log(`[Cron] 重置了 ${result.count} 个每日任务`);
  } catch (error) {
    console.error('[Cron] 重置每日任务失败:', error);
  }
}

/**
 * 重置每周任务
 * 找到上周的 WEEKLY COMPLETED 任务，重置为 PENDING
 */
async function resetWeeklyTasks() {
  const now = new Date();
  const startOfLastWeek = new Date(now);
  startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
  startOfLastWeek.setHours(0, 0, 0, 0);

  const endOfLastWeek = new Date(now);
  endOfLastWeek.setDate(endOfLastWeek.getDate() - 1);
  endOfLastWeek.setHours(23, 59, 59, 999);

  try {
    const result = await prisma.task.updateMany({
      where: {
        type: 'WEEKLY',
        status: 'COMPLETED',
        isShared: false,
        completedAt: {
          gte: startOfLastWeek,
          lte: endOfLastWeek,
        },
      },
      data: {
        status: 'PENDING',
        completedAt: null,
      },
    });

    console.log(`[Cron] 重置了 ${result.count} 个每周任务`);
  } catch (error) {
    console.error('[Cron] 重置每周任务失败:', error);
  }
}

/**
 * 重置共同任务（需要双方都完成）
 */
async function resetSharedTasks() {
  const now = new Date();

  try {
    // 查找所有 isShared=true 的任务，其中 COMPLETED 状态超过 24 小时
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    // 找到所有 COMPLETED 的共享任务
    const sharedTasks = await prisma.task.findMany({
      where: {
        isShared: true,
        status: 'COMPLETED',
        completedAt: {
          lte: yesterday,
        },
      },
      include: {
        completions: true,
        user: true,  // 任务创建者
      },
    });

    // 查找关系，获取用户对
    for (const task of sharedTasks) {
      if (!task.relationshipId) continue;

      const relationship = await prisma.relationship.findUnique({
        where: { id: task.relationshipId },
      });

      if (!relationship) continue;

      const partnerId = relationship.user1Id === task.userId
        ? relationship.user2Id
        : relationship.user1Id;

      // 检查另一方是否也完成了
      const partnerCompletion = task.completions.find(c => c.userId === partnerId);

      if (partnerCompletion) {
        // 双方都完成了，重置任务
        await prisma.task.update({
          where: { id: task.id },
          data: {
            status: 'PENDING',
            completedAt: null,
          },
        });

        // 删除完成记录
        await prisma.taskCompletion.deleteMany({
          where: { taskId: task.id },
        });

        console.log(`[Cron] 重置了共同任务: ${task.title}`);
      }
    }
  } catch (error) {
    console.error('[Cron] 重置共同任务失败:', error);
  }
}

/**
 * 启动定时任务
 */
export function startRecurringTaskScheduler() {
  console.log('[Cron] 启动重复任务调度器');

  // 每天凌晨 00:01 执行
  cron.schedule('1 0 * * *', async () => {
    console.log('[Cron] 开始执行每日任务重置...');
    await resetDailyTasks();
  });

  // 每周一凌晨 00:02 执行
  cron.schedule('2 0 * * 1', async () => {
    console.log('[Cron] 开始执行每周任务重置...');
    await resetWeeklyTasks();
  });

  // 每小时执行一次共同任务重置检查
  cron.schedule('0 * * * *', async () => {
    console.log('[Cron] 检查共同任务...');
    await resetSharedTasks();
  });

  console.log('[Cron] 定时任务已注册');
}
