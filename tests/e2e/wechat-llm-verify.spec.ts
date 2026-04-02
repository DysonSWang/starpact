/**
 * 微信聊天布局 LLM 视觉验证 - 铁律
 */

import { test, expect } from '@playwright/test';
import { verifyWithLLM } from '../utils/llm-verify';

test.describe('🔥 微信聊天布局 - LLM 视觉验证铁律', () => {
  test('SS-CHAT-001: 微信左右布局验证', async ({ page }) => {
    // 直接截图当前聊天页面
    await page.goto('/chat');
    await page.waitForTimeout(5000);
    
    const screenshotPath = 'test-results/screenshots/wechat-layout-verify.png';
    await page.screenshot({ path: screenshotPath, fullPage: true });
    
    // LLM 验证
    const result = await verifyWithLLM(screenshotPath, [
      '聊天界面',
      '左右布局',
      '消息气泡',
      '头像'
    ]);
    
    console.log('✅ SS-CHAT-001 LLM 验证结果:', JSON.stringify(result, null, 2));
    expect(result.passed).toBeTruthy();
    expect(result.confidence).toBeGreaterThanOrEqual(80);
  });
});
