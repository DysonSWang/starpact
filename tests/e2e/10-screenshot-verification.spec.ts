/**
 * 截图验证测试 - 核心页面 (带登录)
 * 简化版：注册后直接访问各页面路由
 */

import { test, expect } from '@playwright/test';

test.describe('截图验证 - 核心页面 (带登录)', () => {
  test('SS-001: 登录页面截图', async ({ page }) => {
    await page.goto('/login');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'test-results/screenshots/SS-001-login.png', fullPage: true });
    await expect(page.locator('text=Starpact')).toBeVisible();
  });

  test('SS-002: 注册页面截图', async ({ page }) => {
    await page.goto('/register');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'test-results/screenshots/SS-002-register.png', fullPage: true });
    await expect(page.locator('text=加入星契')).toBeVisible();
  });

  test('SS-004: 聊天页面截图 (登录后)', async ({ page }) => {
    const timestamp = Date.now() + Math.floor(Math.random() * 10000);
    const email = `testuser${timestamp}@test.com`;
    const password = 'Test123456';
    const nickname = `测试${timestamp}`;
    
    // 注册
    await page.goto('/register');
    await page.waitForTimeout(500);
    
    // 填写表单 - 使用更可靠的方法
    await page.click('input[name="nickname"]');
    await page.fill('input[name="nickname"]', nickname);
    await page.waitForTimeout(300);
    
    await page.click('input[name="email"]');
    await page.fill('input[name="email"]', email);
    await page.waitForTimeout(300);
    
    const pwInputs = page.locator('input[type="password"]');
    await pwInputs.nth(0).click();
    await pwInputs.nth(0).fill(password);
    await page.waitForTimeout(300);
    
    await pwInputs.nth(1).click();
    await pwInputs.nth(1).fill(password);
    await page.waitForTimeout(500);
    
    // 点击提交
    await page.click('button[type="submit"]');
    
    // 等待注册完成并跳转到聊天页
    await page.waitForURL('**/chat', { timeout: 15000 });
    
    // 等待聊天页面关键元素加载
    await page.waitForSelector('.chat-page', { timeout: 10000 });
    await page.waitForTimeout(3000);
    
    // 截图
    await page.screenshot({ path: 'test-results/screenshots/SS-004-chat.png', fullPage: true });
    
    // 验证截图确实是聊天页面
    const chatPageVisible = await page.isVisible('.chat-page');
    const bottomNavVisible = await page.isVisible('.bottom-nav');
    
    console.log('聊天页面验证:', {
      chatPage: chatPageVisible,
      bottomNav: bottomNavVisible,
      url: page.url()
    });
    
    expect(chatPageVisible).toBe(true);
  });

  test('SS-026: 小屋页面截图 (登录后)', async ({ page }) => {
    const timestamp = Date.now() + Math.floor(Math.random() * 10000);
    const email = `testuser${timestamp}@test.com`;
    const password = 'Test123456';
    const nickname = `测试${timestamp}`;
    
    // 注册
    await page.goto('/register');
    await page.waitForTimeout(500);
    await page.fill('input[name="nickname"]', nickname);
    await page.fill('input[name="email"]', email);
    const pw = page.locator('input[type="password"]');
    await pw.nth(0).fill(password);
    await pw.nth(1).fill(password);
    await page.click('button[type="submit"]');
    
    // 等待注册完成
    await page.waitForURL('**/chat', { timeout: 15000 });
    await page.waitForTimeout(3000);
    
    // 直接访问小屋页面
    await page.goto('/cottage');
    await page.waitForTimeout(3000);
    
    // 截图
    await page.screenshot({ path: 'test-results/screenshots/SS-026-cottage.png', fullPage: true });
  });

  test('SS-034: 个人中心截图 (登录后)', async ({ page }) => {
    const timestamp = Date.now() + Math.floor(Math.random() * 10000);
    const email = `testuser${timestamp}@test.com`;
    const password = 'Test123456';
    const nickname = `测试${timestamp}`;
    
    // 注册
    await page.goto('/register');
    await page.waitForTimeout(500);
    await page.fill('input[name="nickname"]', nickname);
    await page.fill('input[name="email"]', email);
    const pw = page.locator('input[type="password"]');
    await pw.nth(0).fill(password);
    await pw.nth(1).fill(password);
    await page.click('button[type="submit"]');
    
    // 等待注册完成
    await page.waitForURL('**/chat', { timeout: 15000 });
    await page.waitForTimeout(3000);
    
    // 直接访问个人中心页面
    await page.goto('/profile');
    await page.waitForTimeout(3000);
    
    // 截图
    await page.screenshot({ path: 'test-results/screenshots/SS-034-profile.png', fullPage: true });
  });
});
