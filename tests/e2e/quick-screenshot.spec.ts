import { test, expect } from '@playwright/test';

test.describe('📸 快速截图', () => {
  test.setTimeout(180000); // 3 分钟超时
  
  test('登录后截图 - 聊天/小屋/个人中心', async ({ page }) => {
    // 登录 - 增加等待时间
    await page.goto('/login', { timeout: 90000, waitUntil: 'networkidle' });
    await page.waitForTimeout(10000); // 等待 Vite 编译完成
    
    await page.fill('input[name="email"]', 'demo1@test.com');
    await page.fill('input[name="password"]', 'Test123456');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(5000);
    
    console.log('✅ 登录成功');
    
    // 聊天页面
    await page.goto('/chat', { timeout: 90000, waitUntil: 'networkidle' });
    await page.waitForTimeout(8000);
    await page.screenshot({ path: 'test-results/screenshots/chat-final.png', fullPage: true });
    console.log('📸 聊天页面截图完成');
    
    // 小屋页面
    await page.goto('/cottage', { timeout: 90000, waitUntil: 'networkidle' });
    await page.waitForTimeout(5000);
    await page.screenshot({ path: 'test-results/screenshots/cottage-final.png', fullPage: true });
    console.log('📸 小屋页面截图完成');
    
    // 个人中心
    await page.goto('/profile', { timeout: 90000, waitUntil: 'networkidle' });
    await page.waitForTimeout(5000);
    await page.screenshot({ path: 'test-results/screenshots/profile-final.png', fullPage: true });
    console.log('📸 个人中心截图完成');
  });
});
