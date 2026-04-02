import { test, expect } from '@playwright/test';

test.describe('📸 登录页面截图', () => {
  test('登录页面截图', async ({ page }) => {
    await page.goto('/login', { timeout: 90000, waitUntil: 'networkidle' });
    await page.waitForTimeout(10000);
    await page.screenshot({ path: 'test-results/screenshots/login-page.png', fullPage: true });
    console.log('✅ 登录页面截图完成');
  });
});
