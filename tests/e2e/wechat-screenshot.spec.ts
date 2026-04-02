/**
 * 微信聊天布局截图 - 发送图片验证
 */

import { test, expect } from '@playwright/test';

test.describe('📸 微信聊天布局截图', () => {
  test('聊天页面截图', async ({ page }) => {
    // 访问聊天页面
    await page.goto('/chat');
    await page.waitForTimeout(5000);
    
    // 截图
    await page.screenshot({ 
      path: 'test-results/screenshots/wechat-chat-layout.png',
      fullPage: true 
    });
    
    console.log('✅ 聊天页面截图完成');
  });
});
