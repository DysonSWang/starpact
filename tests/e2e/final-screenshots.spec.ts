/**
 * 微信聊天布局完整截图
 */

import { test, expect } from '@playwright/test';

test.describe('📸 微信聊天完整截图', () => {
  test('聊天页面完整截图', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForTimeout(5000);
    
    await page.screenshot({ 
      path: 'test-results/screenshots/chat-wechat-style.png',
      fullPage: true 
    });
    
    console.log('✅ 聊天页面截图完成');
  });

  test('个人中心截图', async ({ page }) => {
    await page.goto('/profile');
    await page.waitForTimeout(3000);
    
    await page.screenshot({ 
      path: 'test-results/screenshots/profile-page.png',
      fullPage: true 
    });
    
    console.log('✅ 个人中心截图完成');
  });

  test('小屋页面截图', async ({ page }) => {
    await page.goto('/cottage');
    await page.waitForTimeout(3000);
    
    await page.screenshot({ 
      path: 'test-results/screenshots/cottage-page.png',
      fullPage: true 
    });
    
    console.log('✅ 小屋页面截图完成');
  });
});
