# 🎭 Playwright E2E 测试指南

**版本**: v1.0  
**最后更新**: 2026-03-24

---

## 📋 测试文件结构

```
tests/e2e/
├── 01-register.spec.ts      # SC-001: 用户注册
├── 02-login.spec.ts         # SC-002: 用户登录
├── 03-relationship.spec.ts  # SC-003/004: 关系绑定
├── 04-chat.spec.ts          # SC-005: 聊天功能
├── 05-tasks.spec.ts         # SC-006/007/008: 任务系统
├── 06-cottage.spec.ts       # SC-009/010/011: 小屋装扮
└── 07-rewards.spec.ts       # SC-012: 奖励兑换
```

---

## 🚀 快速开始

### 1. 安装依赖

```bash
cd /home/admin/projects/starpact/client
npm install --save-dev @playwright/test
npx playwright install
```

### 2. 启动服务

```bash
# 终端 1: 启动后端
cd server
npm run dev

# 终端 2: 启动前端
cd client
npm run dev
```

### 3. 运行测试

```bash
# 运行所有测试
npx playwright test

# 运行特定测试
npx playwright test 01-register.spec.ts

# 运行带标签的测试
npx playwright test --grep "@smoke"

# 有头模式（查看浏览器）
npx playwright test --headed

# 指定浏览器
npx playwright test --project=chromium
```

---

## 📊 测试覆盖

| 测试文件 | 场景 | 测试用例 | 截图点 |
|---------|------|---------|--------|
| 01-register.spec.ts | SC-001 | 3 | 4 |
| 02-login.spec.ts | SC-002 | 3 | 3 |
| 03-relationship.spec.ts | SC-003/004 | 2 | 6 |
| 04-chat.spec.ts | SC-005 | 2 | 4 |
| 05-tasks.spec.ts | SC-006/007/008 | 3 | 8 |
| 06-cottage.spec.ts | SC-009/010/011 | 3 | 8 |
| 07-rewards.spec.ts | SC-012 | 2 | 4 |
| **总计** | **12** | **18** | **37** |

---

## 📸 截图清单

### 注册流程 (4 张)
1. `001-login-page.png` - 登录页面
2. `002-register-page.png` - 注册页面
3. `003-register-form-filled.png` - 填写完成的表单
4. `004-chat-page.png` - 注册成功跳转

### 登录流程 (3 张)
5. `005-login-page.png` - 登录页面
6. `006-login-form-filled.png` - 填写完成的登录表单
7. `007-login-success.png` - 登录成功

### 关系绑定 (6 张)
8. `008-chat-no-partner.png` - 聊天页面（无伴侣）
9. `009-relationship-settings.png` - 关系设置页面
10. `010-invite-code.png` - 邀请码生成
11. `011-accept-invite-page.png` - 接受邀请页面
12. `012-invite-code-filled.png` - 填写邀请码
13. `013-accept-success.png` - 接受成功

### 聊天功能 (4 张)
14. `014-chat-empty.png` - 聊天页面（空）
15. `015-typing-message.png` - 输入消息
16. `016-message-sent.png` - 发送成功
17. `017-message-received.png` - 接收消息

### 任务系统 (8 张)
18. `018-tasks-empty.png` - 任务空状态
19. `019-create-task-form.png` - 创建任务表单
20. `020-task-created.png` - 创建成功
21. `021-task-pending.png` - 待完成任务
22. `022-task-completed.png` - 完成成功
23. `023-task-pending-review.png` - 待审核任务
24. `024-review-task-page.png` - 审核页面
25. `025-review-success.png` - 审核成功

### 小屋系统 (8 张)
26. `026-cottage-empty.png` - 小屋页面（空）
27. `027-cottage-shop.png` - 商店页面
28. `028-decoration-purchased.png` - 购买成功
29. `029-cottage-decorate.png` - 装扮页面
30. `030-decoration-placing.png` - 摆放过程
31. `031-decoration-placed.png` - 摆放成功
32. `032-warmth-display.png` - 温暖度显示
33. `033-level-up.png` - 升级动画

### 奖励系统 (4 张)
34. `034-profile-page.png` - 个人中心
35. `035-points-shop.png` - 积分商城
36. `036-redeem-success.png` - 兑换成功
37. `037-redemption-history.png` - 兑换历史

**总截图数**: 37 张

---

## ✅ 验收标准

### 视觉验收
每个截图点验证：
- [ ] 页面布局正确
- [ ] 元素位置正确
- [ ] 颜色符合设计（渐变紫色 #667eea → #764ba2）
- [ ] 毛玻璃效果正常
- [ ] 圆角设计一致
- [ ] 动画流畅（60fps）

### 功能验收
每个测试用例验证：
- [ ] 操作步骤正确执行
- [ ] 预期结果符合
- [ ] 数据持久化正确
- [ ] 错误处理正常
- [ ] 边界条件覆盖

### 性能验收
- [ ] 页面加载 < 2 秒
- [ ] 操作响应 < 500ms
- [ ] 无内存泄漏
- [ ] 无控制台错误

---

## 🎯 测试示例

### 示例 1: 基本测试
```typescript
import { test, expect } from '@playwright/test';

test('应该成功登录', async ({ page }) => {
  await page.goto('/login');
  
  // 填写表单
  await page.fill('input[type="email"]', 'test@example.com');
  await page.fill('input[type="password"]', 'Password123');
  
  // 提交
  await page.click('button:has-text("开启星契之旅")');
  
  // 验证跳转
  await expect(page).toHaveURL('**/chat');
  
  // 截图
  await expect(page).toHaveScreenshot('login-success.png');
});
```

### 示例 2: 视觉回归测试
```typescript
test('登录页面视觉回归', async ({ page }) => {
  await page.goto('/login');
  
  // 验证 Logo
  await expect(page.locator('.auth-logo-icon')).toContainText('⭐');
  
  // 验证标题
  await expect(page.locator('.auth-title')).toContainText('Starpact');
  
  // 验证特性卡片
  await expect(page.locator('.feature-card')).toHaveCount(3);
  
  // 截图对比
  await expect(page).toHaveScreenshot('login-page.png');
});
```

### 示例 3: API 拦截测试
```typescript
test('应该处理 API 错误', async ({ page }) => {
  // 拦截失败的登录请求
  await page.route('**/api/auth/login', route => {
    route.fulfill({
      status: 401,
      body: JSON.stringify({ error: '密码错误' })
    });
  });
  
  await page.goto('/login');
  await page.fill('input[type="email"]', 'test@example.com');
  await page.fill('input[type="password"]', 'WrongPassword');
  await page.click('button:has-text("开启星契之旅")');
  
  // 验证错误提示
  await expect(page.locator('.error-message')).toBeVisible();
  await expect(page.locator('.error-message')).toContainText('密码错误');
});
```

---

## 📈 测试报告

### HTML 报告
```bash
# 生成 HTML 报告
npx playwright show-report

# 查看报告文件
open playwright-report/index.html
```

### CI/CD 集成
```yaml
# GitHub Actions 示例
name: E2E Tests
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## 🔧 调试技巧

### 1. 有头模式
```bash
npx playwright test --headed
```

### 2. 调试模式
```bash
npx playwright test --debug
```

### 3. 单步执行
```typescript
test('调试测试', async ({ page }) => {
  await page.goto('/login');
  await page.pause(); // 暂停，打开 DevTools
  await page.fill('input[type="email"]', 'test@example.com');
});
```

### 4. 追踪查看
```bash
# 启用追踪
npx playwright test --trace on

# 查看追踪
npx playwright show-trace trace.zip
```

---

## 🎭 配置选项

### playwright.config.ts
```typescript
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,      // 并行执行
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['list'],
    ['junit', { outputFile: 'results.xml' }]
  ],
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    screenshot: 'on',       // 始终截图
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // ... 其他浏览器
  ],
});
```

---

## 📊 测试统计

运行测试后生成统计：
```bash
npx playwright test --reporter=json --output=results.json
```

统计内容包括：
- 总测试数
- 通过数
- 失败数
- 跳过数
- 执行时间
- 截图数量
- 视频数量

---

## 🚨 常见问题

### 问题 1: 测试超时
```typescript
// 增加超时时间
test.setTimeout(60000);

// 或全局配置
export default defineConfig({
  timeout: 60000,
});
```

### 问题 2: 元素未找到
```typescript
// 等待元素出现
await page.waitForSelector('.element', { timeout: 5000 });

// 或等待特定状态
await page.waitForLoadState('networkidle');
```

### 问题 3: 截图不一致
```bash
# 更新基准截图
npx playwright test --update-snapshots
```

---

## 📚 参考资源

- [Playwright 官方文档](https://playwright.dev)
- [Playwright Test](https://playwright.dev/docs/test-intro)
- [视觉回归测试](https://playwright.dev/docs/test-snapshots)
- [API 测试](https://playwright.dev/docs/test-api-testing)

---

**最后更新**: 2026-03-24  
**维护人员**: Starpact Team
