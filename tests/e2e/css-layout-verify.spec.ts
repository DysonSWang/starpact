/**
 * 微信聊天布局 CSS 验证
 */

import { test, expect } from '@playwright/test';

test.describe('💬 微信聊天布局 CSS 验证', () => {
  test('验证微信布局 CSS 规则', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForTimeout(3000);
    
    // 检查关键 CSS 规则是否存在
    const hasFlexLayout = await page.evaluate(() => {
      const styleSheets = Array.from(document.styleSheets);
      for (const sheet of styleSheets) {
        try {
          const rules = Array.from(sheet.cssRules || []);
          for (const rule of rules) {
            if (rule.cssText && rule.cssText.includes('message-item') && rule.cssText.includes('flex')) {
              return true;
            }
          }
        } catch (e) {}
      }
      return false;
    });
    
    expect(hasFlexLayout).toBeTruthy();
    console.log('✅ 微信布局 CSS 规则已加载 (flex layout)');
  });

  test('验证左右布局样式', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForTimeout(3000);
    
    // 检查 row-reverse 规则（我的消息右对齐）
    const hasRowReverse = await page.evaluate(() => {
      const styleSheets = Array.from(document.styleSheets);
      for (const sheet of styleSheets) {
        try {
          const rules = Array.from(sheet.cssRules || []);
          for (const rule of rules) {
            if (rule.cssText && rule.cssText.includes('row-reverse')) {
              return true;
            }
          }
        } catch (e) {}
      }
      return false;
    });
    
    expect(hasRowReverse).toBeTruthy();
    console.log('✅ 左右布局样式已加载 (row-reverse)');
  });
});
