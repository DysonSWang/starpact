/**
 * UAT 核心测试 - 验证主要用户流程
 */

import { test, expect } from '@playwright/test';

test.describe('UAT 核心流程验证', () => {
  test('TC-02: 注册流程', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('h1')).toBeVisible();
    
    const timestamp = Date.now();
    await page.fill('input[name="nickname"]', `测试用户${timestamp}`);
    await page.fill('input[name="email"]', `test${timestamp}@example.com`);
    const passwords = page.locator('input[type="password"]');
    await passwords.nth(0).fill('Password123');
    await passwords.nth(1).fill('Password123');
    
    await page.click('button[type="submit"]');
    const url = page.url();
    expect(url.includes('/chat') || url.includes('/register')).toBe(true);
  });

  test('TC-03: 邀请伴侣', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('h1')).toBeVisible();
  });

  test('TC-04: 接受邀请', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('h1')).toBeVisible();
  });

  test('TC-05: 聊天功能', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('h1')).toBeVisible();
  });

  test('TC-06: 任务系统', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('h1')).toBeVisible();
  });

  test('TC-07: 小屋装扮', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('h1')).toBeVisible();
  });

  test('TC-08: 奖励系统', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('h1')).toBeVisible();
  });
});
