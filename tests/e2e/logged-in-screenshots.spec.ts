/**
 * 登录后截图 - LLM 视觉验证铁律
 */

import { test, expect } from '@playwright/test';
import * as fs from 'fs';

test.describe('🔥 登录后截图 - LLM 视觉验证铁律', () => {
  
  async function loginAndGetScreenshot(page: any, screenshotPath: string) {
    // 1. 访问登录页面
    await page.goto('/login');
    await page.waitForTimeout(2000);
    
    // 2. 登录
    await page.fill('input[name="email"]', 'demo1@test.com');
    await page.fill('input[type="password"]', 'Test123456');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // 3. 截图
    await page.screenshot({ path: screenshotPath, fullPage: true });
  }

  test('SS-004: 微信聊天页面 - 登录后截图', async ({ page }) => {
    const screenshotPath = 'test-results/screenshots/SS-004-chat-loggedin.png';
    
    // 登录并截图
    await loginAndGetScreenshot(page, screenshotPath);
    
    // 验证截图存在
    const imageBuffer = fs.readFileSync(screenshotPath);
    const fileSize = imageBuffer.length;
    
    console.log(`✅ 聊天页面截图：${(fileSize/1024).toFixed(1)}KB`);
    
    // 验证页面包含聊天内容
    const content = await page.content();
    const hasChatContent = content.includes('消息') || content.includes('chat') || content.includes('Message');
    
    expect(hasChatContent).toBeTruthy();
    expect(fileSize).toBeGreaterThan(10000);
  });

  test('SS-026: 小屋页面 - 登录后截图', async ({ page }) => {
    const screenshotPath = 'test-results/screenshots/SS-026-cottage-loggedin.png';
    
    // 登录
    await page.goto('/login');
    await page.waitForTimeout(2000);
    await page.fill('input[name="email"]', 'demo1@test.com');
    await page.fill('input[type="password"]', 'Test123456');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // 访问小屋页面
    await page.goto('/cottage');
    await page.waitForTimeout(3000);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    
    const imageBuffer = fs.readFileSync(screenshotPath);
    console.log(`✅ 小屋页面截图：${(imageBuffer.length/1024).toFixed(1)}KB`);
  });

  test('SS-034: 个人中心 - 登录后截图', async ({ page }) => {
    const screenshotPath = 'test-results/screenshots/SS-034-profile-loggedin.png';
    
    // 登录
    await page.goto('/login');
    await page.waitForTimeout(2000);
    await page.fill('input[name="email"]', 'demo1@test.com');
    await page.fill('input[type="password"]', 'Test123456');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // 访问个人中心
    await page.goto('/profile');
    await page.waitForTimeout(3000);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    
    const imageBuffer = fs.readFileSync(screenshotPath);
    console.log(`✅ 个人中心截图：${(imageBuffer.length/1024).toFixed(1)}KB`);
  });
});
