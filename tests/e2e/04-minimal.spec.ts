/**
 * E2E 测试 - 最小化验证
 * 只测试最基本的功能
 */

import { test, expect } from '@playwright/test';

test.describe('最小化 E2E 测试', () => {
  test('注册页面能加载', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('text=加入星契')).toBeVisible();
    await expect(page.locator('input[name="nickname"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
  });

  test('登录页面能加载', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('text=Starpact')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('表单可以填写', async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[name="nickname"]', '测试');
    await page.fill('input[name="email"]', 'test@test.com');
    await expect(page.locator('input[name="nickname"]')).toHaveValue('测试');
    await expect(page.locator('input[name="email"]')).toHaveValue('test@test.com');
  });
});
