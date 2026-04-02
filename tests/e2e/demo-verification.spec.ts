/**
 * 演示数据验证 - 展示关系绑定、聊天内容、用户信息
 */

import { test, expect } from '@playwright/test';

// 演示账号
const DEMO_USER1 = {
  email: 'demo1@test.com',
  password: 'Test123456',
  nickname: '小明'
};

const DEMO_USER2 = {
  email: 'demo2@test.com',
  password: 'Test123456',
  nickname: '小红'
};

test.describe('💕 Starpact 演示数据验证', () => {
  
  test('用户 1 登录 - 查看关系和聊天', async ({ page }) => {
    console.log('💑 用户 1 登录...');
    
    // 登录
    await page.goto('/login');
    await page.fill('input[name="email"]', DEMO_USER1.email);
    await page.fill('input[type="password"]', DEMO_USER1.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // 验证在聊天页面
    expect(page.url().includes('/chat')).toBeTruthy();
    
    // 截图 - 聊天页面（应该有消息）
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'test-results/screenshots/demo-chat-user1.png', fullPage: true });
    
    console.log('✅ 用户 1 聊天页面截图完成');
  });

  test('用户 1 查看个人中心 - 显示关系状态', async ({ page }) => {
    console.log('👤 用户 1 查看个人中心...');
    
    // 登录
    await page.goto('/login');
    await page.fill('input[name="email"]', DEMO_USER1.email);
    await page.fill('input[type="password"]', DEMO_USER1.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // 导航到个人中心
    await page.goto('/profile');
    await page.waitForTimeout(2000);
    
    // 截图 - 个人中心（应该显示用户信息）
    await page.screenshot({ path: 'test-results/screenshots/demo-profile-user1.png', fullPage: true });
    
    console.log('✅ 用户 1 个人中心截图完成');
  });

  test('用户 2 登录 - 查看关系和聊天', async ({ page }) => {
    console.log('💑 用户 2 登录...');
    
    // 登录
    await page.goto('/login');
    await page.fill('input[name="email"]', DEMO_USER2.email);
    await page.fill('input[type="password"]', DEMO_USER2.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // 验证在聊天页面
    expect(page.url().includes('/chat')).toBeTruthy();
    
    // 截图 - 聊天页面
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'test-results/screenshots/demo-chat-user2.png', fullPage: true });
    
    console.log('✅ 用户 2 聊天页面截图完成');
  });

  test('用户 2 查看小屋', async ({ page }) => {
    console.log('🏠 用户 2 查看小屋...');
    
    // 登录
    await page.goto('/login');
    await page.fill('input[name="email"]', DEMO_USER2.email);
    await page.fill('input[type="password"]', DEMO_USER2.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // 导航到小屋
    await page.goto('/cottage');
    await page.waitForTimeout(2000);
    
    // 截图 - 小屋页面
    await page.screenshot({ path: 'test-results/screenshots/demo-cottage-user2.png', fullPage: true });
    
    console.log('✅ 用户 2 小屋页面截图完成');
  });
});
