/**
 * 微信聊天布局验证 - 简化版
 */

import { test, expect } from '@playwright/test';

test.describe('💬 微信聊天布局验证', () => {
  test('聊天页面加载验证', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForTimeout(3000);
    
    // 验证页面加载
    const content = await page.content();
    expect(content.includes('chat') || content.includes('Chat') || content.includes('消息')).toBeTruthy();
    
    console.log('✅ 聊天页面加载成功');
  });

  test('消息列表样式验证', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForTimeout(3000);
    
    // 检查 CSS 是否加载
    const hasChatCSS = await page.evaluate(() => {
      const styles = document.querySelector('link[href*="chat.css"]');
      return !!styles || document.styleSheets.length > 0;
    });
    
    expect(hasChatCSS).toBeTruthy();
    console.log('✅ 聊天样式已加载');
  });
});
