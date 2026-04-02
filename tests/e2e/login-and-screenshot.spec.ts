import { test, expect } from '@playwright/test';

test.describe('📸 登录后截图 - 简化版', () => {
  test.setTimeout(300000); // 5 分钟超时
  
  test('登录并截图', async ({ page }) => {
    console.log('📝 步骤 1: 访问登录页面');
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(20000); // 等待 React 渲染
    console.log('✅ 登录页面已加载');
    
    console.log('📝 步骤 2: 填写登录表单');
    const emailInput = page.locator('input[name="email"]');
    await emailInput.waitFor({ state: 'visible', timeout: 30000 });
    await emailInput.fill('demo1@test.com');
    
    const passwordInput = page.locator('input[name="password"]');
    await passwordInput.fill('Test123456');
    console.log('✅ 表单已填写');
    
    console.log('📝 步骤 3: 提交登录');
    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();
    
    // 等待登录完成并跳转
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(10000);
    console.log('✅ 登录完成');
    
    console.log('📸 步骤 4: 截取聊天页面');
    await page.goto('/chat');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(10000);
    await page.screenshot({ path: 'test-results/screenshots/chat-logged-in-final.png', fullPage: true });
    console.log('✅ 聊天页面截图完成');
    
    console.log('📸 步骤 5: 截取小屋页面');
    await page.goto('/cottage');
    await page.waitForTimeout(5000);
    await page.screenshot({ path: 'test-results/screenshots/cottage-logged-in-final.png', fullPage: true });
    console.log('✅ 小屋页面截图完成');
  });
});
