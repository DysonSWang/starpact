import { test, expect } from '@playwright/test';

test('截取实时聊天页面', async ({ page }) => {
  // 登录
  await page.goto('/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.fill('input[name="username"]', 'user_a@test.com');
  await page.fill('input[name="password"]', 'test1234');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);

  // 导航到聊天页面
  await page.goto('/chat', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  // 截图
  await page.screenshot({ path: 'test-results/screenshots/chat-realtime-final.png', fullPage: true });

  // 检查页面状态
  const url = page.url();
  console.log('Current URL:', url);

  const messageList = await page.locator('.message-list').count();
  console.log('Message list count:', messageList);

  const noPartnerText = await page.locator('text=暂无伴侣').count();
  console.log('No partner text count:', noPartnerText);
});
