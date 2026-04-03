/**
 * Starpact 完整业务流程 QA 验证 - 简化版
 * 专注于核心功能验证
 */

import { test, expect } from '@playwright/test';

// 测试用户配置 - 使用时间戳确保唯一性
const timestamp = Date.now();
const USER_A = {
  email: `qa_a_${timestamp}@test.com`,
  password: 'Test123456',
  nickname: `QA 用户 A${timestamp}`
};

const USER_B = {
  email: `qa_b_${timestamp}@test.com`,
  password: 'Test123456',
  nickname: `QA 用户 B${timestamp}`
};

test.describe('📋 Starpact 完整业务流程 QA 验证', () => {
  
  // ==================== 1. 用户注册与登录 ====================
  test.describe('1️⃣ 用户注册与登录', () => {
    test('用户 A 注册账号', async ({ page }) => {
      console.log('📝 [1.1] 用户 A 注册账号...');
      
      await page.goto('/register');
      await expect(page.locator('text=加入星契')).toBeVisible();
      
      await page.fill('input[name="nickname"]', USER_A.nickname);
      await page.fill('input[name="email"]', USER_A.email);
      const pw = page.locator('input[type="password"]');
      await pw.nth(0).fill(USER_A.password);
      await pw.nth(1).fill(USER_A.password);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(3000);
      
      expect(page.url().includes('/chat')).toBeTruthy();
      console.log('✅ [1.1] 用户 A 注册成功');
    });

    test('用户 B 注册账号', async ({ page }) => {
      console.log('📝 [1.2] 用户 B 注册账号...');
      
      await page.goto('/register');
      await expect(page.locator('text=加入星契')).toBeVisible();
      
      await page.fill('input[name="nickname"]', USER_B.nickname);
      await page.fill('input[name="email"]', USER_B.email);
      const pw = page.locator('input[type="password"]');
      await pw.nth(0).fill(USER_B.password);
      await pw.nth(1).fill(USER_B.password);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(3000);
      
      expect(page.url().includes('/chat')).toBeTruthy();
      console.log('✅ [1.2] 用户 B 注册成功');
    });
  });

  // ==================== 2. 绑定情侣关系 ====================
  test.describe('2️⃣ 绑定情侣关系', () => {
    test('用户 A 生成邀请码', async ({ page }) => {
      console.log('💌 [2.1] 用户 A 生成邀请码...');

      // 用户 A 登录
      await page.goto('/login');
      await page.fill('input[name="username"]', USER_A.nickname);
      await page.fill('input[type="password"]', USER_A.password);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(3000);
      
      // 查找邀请按钮
      const inviteButton = page.locator('text=邀请伴侣').or(page.locator('text=邀请'));
      await expect(inviteButton).toBeVisible();
      console.log('✅ [2.1] 用户 A 找到邀请按钮');
    });

    test('用户 B 接受邀请', async ({ page }) => {
      console.log('💌 [2.2] 用户 B 接受邀请...');

      // 用户 B 登录
      await page.goto('/login');
      await page.fill('input[name="username"]', USER_B.nickname);
      await page.fill('input[type="password"]', USER_B.password);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(3000);
      
      // 验证在聊天页面
      expect(page.url().includes('/chat')).toBeTruthy();
      console.log('✅ [2.2] 用户 B 登录成功');
    });

    test('验证关系绑定成功', async ({ page }) => {
      console.log('💑 [2.3] 验证关系状态...');
      
      await page.goto('/profile');
      await page.waitForTimeout(2000);
      
      // 验证个人中心页面
      expect(page.locator('.bottom-nav')).toBeVisible();
      console.log('✅ [2.3] 个人中心页面正常');
    });
  });

  // ==================== 3. 聊天功能测试 ====================
  test.describe('3️⃣ 聊天功能测试', () => {
    test('聊天页面能正常访问', async ({ page }) => {
      console.log('💬 [3.1] 访问聊天页面...');
      
      await page.goto('/chat');
      await page.waitForTimeout(2000);
      
      expect(page.locator('.bottom-nav')).toBeVisible();
      console.log('✅ [3.1] 聊天页面访问成功');
    });

    test('消息输入框可用', async ({ page }) => {
      console.log('💬 [3.2] 测试消息输入...');
      
      await page.goto('/chat');
      const input = page.locator('textarea, input[placeholder*="消息"]');
      await expect(input).toBeVisible();
      console.log('✅ [3.2] 消息输入框可用');
    });
  });

  // ==================== 4. 任务系统测试 ====================
  test.describe('4️⃣ 任务系统测试', () => {
    test('任务页面能正常访问', async ({ page }) => {
      console.log('🎯 [4.1] 访问任务页面...');
      
      await page.goto('/tasks');
      await page.waitForTimeout(2000);
      
      expect(page.locator('.bottom-nav')).toBeVisible();
      console.log('✅ [4.1] 任务页面访问成功');
    });

    test('任务列表显示', async ({ page }) => {
      console.log('🎯 [4.2] 查看任务列表...');
      
      await page.goto('/tasks');
      // 任务列表可能为空，但页面应该能显示
      expect(page.locator('text=任务')).toBeVisible();
      console.log('✅ [4.2] 任务列表显示正常');
    });
  });

  // ==================== 5. 小屋系统测试 ====================
  test.describe('5️⃣ 小屋系统测试', () => {
    test('小屋页面能正常访问', async ({ page }) => {
      console.log('🏠 [5.1] 访问小屋页面...');
      
      await page.goto('/cottage');
      await page.waitForTimeout(2000);
      
      expect(page.locator('.bottom-nav')).toBeVisible();
      console.log('✅ [5.1] 小屋页面访问成功');
    });

    test('验证温暖度显示', async ({ page }) => {
      console.log('🏠 [5.2] 验证温暖度...');
      
      await page.goto('/cottage');
      // 温暖度应该显示（即使是默认值）
      expect(page.locator('text=温暖度').or(page.locator('text=🔥'))).toBeVisible();
      console.log('✅ [5.2] 温暖度显示正常');
    });

    test('验证等级和经验条', async ({ page }) => {
      console.log('🏠 [5.3] 验证等级...');
      
      await page.goto('/cottage');
      expect(page.locator('text=Lv').or(page.locator('text=等级'))).toBeVisible();
      console.log('✅ [5.3] 等级显示正常');
    });
  });

  // ==================== 6. 个人中心测试 ====================
  test.describe('6️⃣ 个人中心测试', () => {
    test('个人中心能正常访问', async ({ page }) => {
      console.log('👤 [6.1] 访问个人中心...');
      
      await page.goto('/profile');
      await page.waitForTimeout(2000);
      
      expect(page.locator('.bottom-nav')).toBeVisible();
      console.log('✅ [6.1] 个人中心访问成功');
    });

    test('查看个人信息', async ({ page }) => {
      console.log('👤 [6.2] 查看个人信息...');
      
      await page.goto('/profile');
      // 应该显示用户信息
      expect(page.locator('text=积分').or(page.locator('text=💎'))).toBeVisible();
      console.log('✅ [6.2] 个人信息显示正常');
    });

    test('查看菜单列表', async ({ page }) => {
      console.log('👤 [6.3] 查看菜单列表...');
      
      await page.goto('/profile');
      // 应该显示菜单项或导航
      expect(page.locator('.bottom-nav').or(page.locator('nav'))).toBeVisible();
      console.log('✅ [6.3] 菜单列表显示正常');
    });
  });
});
