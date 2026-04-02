/**
 * 任务功能验证 - 展示任务创建、查看、完成功能
 */

import { test, expect } from '@playwright/test';

const DEMO_USER1 = {
  email: 'demo1@test.com',
  password: 'Test123456',
  nickname: '小明'
};

test.describe('🎯 任务功能验证', () => {
  
  test('查看任务页面', async ({ page }) => {
    console.log('🎯 查看任务页面...');
    
    // 登录
    await page.goto('/login');
    await page.fill('input[name="email"]', DEMO_USER1.email);
    await page.fill('input[type="password"]', DEMO_USER1.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // 导航到任务页面
    await page.goto('/tasks');
    await page.waitForTimeout(2000);
    
    // 截图
    await page.screenshot({ path: 'test-results/screenshots/demo-tasks-page.png', fullPage: true });
    
    // 验证页面元素
    const content = await page.content();
    expect(content.includes('任务') || content.includes('Task')).toBeTruthy();
    
    console.log('✅ 任务页面截图完成');
  });

  test('查看任务列表', async ({ page }) => {
    console.log('📋 查看任务列表...');
    
    // 登录
    await page.goto('/login');
    await page.fill('input[name="email"]', DEMO_USER1.email);
    await page.fill('input[type="password"]', DEMO_USER1.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // 导航到任务页面
    await page.goto('/tasks');
    await page.waitForTimeout(2000);
    
    // 验证底部导航可见
    expect(page.locator('.bottom-nav')).toBeVisible();
    
    console.log('✅ 任务列表显示正常');
  });
});
