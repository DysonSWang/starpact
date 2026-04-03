/**
 * E2E 测试 - 用户登录流程
 */

import { test, expect } from '@playwright/test';

test.describe('SC-002: 用户登录流程', () => {
  test('登录页面能加载', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('text=Starpact')).toBeVisible();
    await expect(page.locator('input[name="username"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
  });

  test('应该验证必填字段', async ({ page }) => {
    await page.goto('/login');
    await page.click('button[type="submit"]');
    await expect(page.locator('input[name="username"]')).toBeFocused();
  });
});
