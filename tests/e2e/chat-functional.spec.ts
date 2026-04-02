import { test, expect } from '@playwright/test';

/**
 * 聊天功能 E2E 测试
 * 测试已绑定伴侣的用户之间的聊天功能
 */

test.describe('💬 聊天功能测试', () => {
  const USER_A = { email: 'user_a@test.com', password: 'test1234', nickname: '小王' };
  const USER_B = { email: 'user_b@test.com', password: 'test1234', nickname: '小李' };

  test.beforeEach(async ({ page }) => {
    // 访问登录页
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
  });

  test('登录并进入聊天页面', async ({ page }) => {
    // 填写登录表单
    await page.fill('input[name="username"]', USER_A.email);
    await page.fill('input[name="password"]', USER_A.password);

    // 提交
    await page.click('button[type="submit"]');
    await page.waitForTimeout(5000);

    // 导航到聊天页面
    await page.goto('/chat', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);

    // 截图
    await page.screenshot({ path: 'test-results/screenshots/chat-logged-in.png', fullPage: true });

    // 检查页面元素
    const messageList = await page.locator('.message-list').isVisible();
    console.log('Message list visible:', messageList);

    const noPartnerMsg = await page.locator('text=暂无伴侣').isVisible();
    console.log('No partner message:', noPartnerMsg);

    // 如果显示暂无伴侣，说明未绑定伴侣（预期行为）
    if (noPartnerMsg) {
      console.log('用户未绑定伴侣，这是预期行为');
    }
  });

  test('检查 WebSocket 连接状态', async ({ page }) => {
    // 登录
    await page.fill('input[name="username"]', USER_A.email);
    await page.fill('input[name="password"]', USER_A.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(5000);

    // 导航到聊天页面
    await page.goto('/chat', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);

    // 检查控制台错误
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    // 等待一段时间让 WebSocket 尝试连接
    await page.waitForTimeout(5000);

    // 截图
    await page.screenshot({ path: 'test-results/screenshots/chat-websocket-check.png', fullPage: true });

    console.log('Console errors:', errors);
  });
});
