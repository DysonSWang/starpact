/**
 * Cottage and Rewards UI Smoke Tests
 */

import { test, expect } from '@playwright/test';

test.describe('🏠 小屋系统 UI 测试', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('input[name="username"]', 'user1');
    await page.fill('input[name="password"]', '123456');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
  });

  test('小屋页面能正常访问', async ({ page }) => {
    await page.goto('/cottage');
    await page.waitForTimeout(2000);

    // Check bottom nav is visible
    expect(page.locator('.bottom-nav')).toBeVisible();
  });

  test('小屋页面显示温暖度和等级', async ({ page }) => {
    await page.goto('/cottage');
    await page.waitForTimeout(2000);

    // Check warmth score is displayed
    const warmthScore = page.locator('.warmth-score-large');
    await expect(warmthScore).toBeVisible();
  });

  test('小屋页面有三个标签页', async ({ page }) => {
    await page.goto('/cottage');
    await page.waitForTimeout(2000);

    // Check three tabs: 查看, 装扮, 商店
    const tabs = page.locator('.tab-btn-modern');
    await expect(tabs).toHaveCount(3);
  });

  test('商店标签页显示装饰商品', async ({ page }) => {
    await page.goto('/cottage');
    await page.waitForTimeout(2000);

    // Click shop tab
    await page.click('text=商店');
    await page.waitForTimeout(1000);

    // Check shop items are displayed
    const shopItems = page.locator('.shop-item-card');
    await expect(shopItems.first()).toBeVisible();
  });

  test('装扮标签页显示装饰列表', async ({ page }) => {
    await page.goto('/cottage');
    await page.waitForTimeout(2000);

    // Click decorate tab
    await page.click('text=装扮');
    await page.waitForTimeout(1000);

    // Check either empty state or decorations
    const emptyOrDecorations = page.locator('.empty-state-modern, .decorations-grid-modern');
    await expect(emptyOrDecorations.first()).toBeVisible();
  });
});

test.describe('💎 积分奖励系统 UI 测试', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('input[name="username"]', 'user1');
    await page.fill('input[name="password"]', '123456');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
  });

  test('积分页面能正常访问', async ({ page }) => {
    await page.goto('/rewards');
    await page.waitForTimeout(2000);

    // Check balance card is visible
    expect(page.locator('.balance-card')).toBeVisible();
  });

  test('积分余额正确显示', async ({ page }) => {
    await page.goto('/rewards');
    await page.waitForTimeout(2000);

    // Check balance number is displayed
    const balanceNumber = page.locator('.balance-number');
    await expect(balanceNumber).toBeVisible();
  });

  test('有两个选项卡', async ({ page }) => {
    await page.goto('/rewards');
    await page.waitForTimeout(2000);

    // Check two tabs: 兑换商城, 兑换记录
    const tabs = page.locator('.tab-btn');
    await expect(tabs).toHaveCount(2);
  });

  test('兑换商城显示商品列表', async ({ page }) => {
    await page.goto('/rewards');
    await page.waitForTimeout(2000);

    // Check reward cards are displayed
    const rewardCards = page.locator('.reward-card');
    await expect(rewardCards.first()).toBeVisible();
  });
});
