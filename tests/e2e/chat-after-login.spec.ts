import { test, expect } from '@playwright/test';

test.describe('📸 登录后聊天截图', () => {
  test.setTimeout(240000); // 4 分钟超时
  
  test('登录并截取聊天页面', async ({ page }) => {
    console.log('📝 正在访问登录页面...');
    await page.goto('/login', { timeout: 120000, waitUntil: 'networkidle' });
    await page.waitForTimeout(15000); // 等待 Vite 编译
    console.log('✅ 登录页面加载完成');
    
    console.log('📝 正在填写登录表单...');
    await page.fill('input[name="email"]', 'demo1@test.com');
    await page.fill('input[name="password"]', 'Test123456');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(10000);
    console.log('✅ 登录成功');
    
    console.log('📸 正在截取聊天页面...');
    await page.goto('/chat', { timeout: 120000, waitUntil: 'networkidle' });
    await page.waitForTimeout(10000);
    await page.screenshot({ path: 'test-results/screenshots/chat-after-login.png', fullPage: true });
    console.log('✅ 聊天页面截图完成');
    
    console.log('📸 正在截取小屋页面...');
    await page.goto('/cottage', { timeout: 120000, waitUntil: 'networkidle' });
    await page.waitForTimeout(5000);
    await page.screenshot({ path: 'test-results/screenshots/cottage-after-login.png', fullPage: true });
    console.log('✅ 小屋页面截图完成');
  });
});
