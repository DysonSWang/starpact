# 🧪 Starpact TDD 开发指南

## 测试驱动开发流程

本项目采用 **TDD (Test-Driven Development)** 模式，遵循 **Red-Green-Refactor** 循环：

```
┌─────────────┐
│   写测试    │ ← 失败 (Red)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  写最少代码  │ ← 通过 (Green)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   重构优化  │ ← 保持测试通过 (Refactor)
└──────┬──────┘
       │
       ▼
    重复循环
```

---

## 测试层级

### 1. 单元测试 (Unit Tests)

**目的**: 测试单个函数/组件的行为

**工具**: 
- 后端：Vitest
- 前端：Vitest + React Testing Library

**示例 (后端)**:
```typescript
// tests/auth.test.ts
import { describe, it, expect } from 'vitest';
import { generateToken } from '../src/utils/auth';

describe('generateToken', () => {
  it('应该生成有效的 JWT token', () => {
    const token = generateToken({ userId: '123' });
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);
  });
});
```

**示例 (前端)**:
```typescript
// tests/Button.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Button from '../src/components/ui/Button';

describe('Button', () => {
  it('应该渲染按钮文本', () => {
    render(<Button>点击我</Button>);
    expect(screen.getByText('点击我')).toBeInTheDocument();
  });

  it('应该处理点击事件', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>点击</Button>);
    screen.getByText('点击').click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

---

### 2. 集成测试 (Integration Tests)

**目的**: 测试多个模块的协作

**工具**: Supertest + Vitest

**示例**:
```typescript
// tests/auth.integration.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/index';

describe('Auth API', () => {
  it('POST /api/auth/register 应该注册新用户', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'Password123!',
      nickname: '测试用户',
    };

    const response = await request(app)
      .post('/api/auth/register')
      .send(userData)
      .expect(201);

    expect(response.body).toHaveProperty('user');
    expect(response.body.user.email).toBe(userData.email);
    expect(response.body).toHaveProperty('token');
  });

  it('POST /api/auth/login 应该登录成功', async () => {
    const credentials = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    const response = await request(app)
      .post('/api/auth/login')
      .send(credentials)
      .expect(200);

    expect(response.body).toHaveProperty('token');
    expect(response.body.user.email).toBe(credentials.email);
  });
});
```

---

### 3. E2E 测试 (End-to-End Tests)

**目的**: 测试完整的用户流程

**工具**: Playwright

**示例**:
```typescript
// tests/e2e/login.spec.ts
import { test, expect } from '@playwright/test';

test.describe('登录流程', () => {
  test('应该成功登录', async ({ page }) => {
    // 访问登录页
    await page.goto('http://localhost:5173/login');
    
    // 填写表单
    await page.fill('[data-testid="email"]', 'test@example.com');
    await page.fill('[data-testid="password"]', 'Password123!');
    
    // 提交表单
    await page.click('[data-testid="submit"]');
    
    // 验证跳转
    await expect(page).toHaveURL('http://localhost:5173/chat');
    
    // 验证用户信息
    const userAvatar = page.locator('[data-testid="user-avatar"]');
    await expect(userAvatar).toBeVisible();
  });

  test('应该显示错误信息 (无效凭证)', async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    
    await page.fill('[data-testid="email"]', 'wrong@example.com');
    await page.fill('[data-testid="password"]', 'WrongPassword');
    await page.click('[data-testid="submit"]');
    
    const errorMessage = page.locator('[data-testid="error-message"]');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('登录失败');
  });
});
```

---

## 开发工作流

### 步骤 1: 理解需求

在写代码之前，先明确：
- 功能需求是什么？
- 输入/输出是什么？
- 边界条件是什么？
- 错误场景有哪些？

### 步骤 2: 写失败的测试

```typescript
// 先写测试，预期会失败
describe('calculateWarmthScore', () => {
  it('应该根据装饰物计算温暖度', () => {
    const decorations = [
      { type: 'sofa', warmth: 10 },
      { type: 'lamp', warmth: 5 },
    ];
    
    const score = calculateWarmthScore(decorations);
    expect(score).toBe(15);
  });
});
```

### 步骤 3: 运行测试 (Red)

```bash
npm test

# 输出：
# ❌ calculateWarmthScore
#   × 应该根据装饰物计算温暖度
#     → calculateWarmthScore is not defined
```

### 步骤 4: 写最少的代码让测试通过

```typescript
// src/utils/cottage.ts
export function calculateWarmthScore(decorations: Array<{ warmth: number }>): number {
  return decorations.reduce((sum, item) => sum + item.warmth, 0);
}
```

### 步骤 5: 运行测试 (Green)

```bash
npm test

# 输出：
# ✅ calculateWarmthScore
#   ✓ 应该根据装饰物计算温暖度
```

### 步骤 6: 重构优化

- 添加更多测试用例
- 优化代码结构
- 添加类型定义
- 添加文档注释

```typescript
/**
 * 计算小屋温暖度
 * @param decorations 装饰物数组
 * @returns 总温暖度分数
 */
export function calculateWarmthScore(
  decorations: Array<{ type: string; warmth: number }>
): number {
  if (!Array.isArray(decorations)) {
    throw new TypeError('decorations 必须是数组');
  }
  
  return decorations.reduce((sum, item) => {
    if (typeof item.warmth !== 'number' || item.warmth < 0) {
      throw new Error('每个装饰物的 warmth 必须是非负数');
    }
    return sum + item.warmth;
  }, 0);
}
```

### 步骤 7: 添加更多测试

```typescript
describe('calculateWarmthScore', () => {
  it('应该根据装饰物计算温暖度', () => {
    const decorations = [
      { type: 'sofa', warmth: 10 },
      { type: 'lamp', warmth: 5 },
    ];
    expect(calculateWarmthScore(decorations)).toBe(15);
  });

  it('空数组应该返回 0', () => {
    expect(calculateWarmthScore([])).toBe(0);
  });

  it('应该抛出错误 (无效输入)', () => {
    expect(() => calculateWarmthScore(null as any)).toThrow(TypeError);
    expect(() => calculateWarmthScore([{ warmth: -5 }])).toThrow(Error);
  });
});
```

---

## 测试覆盖率目标

| 模块 | 覆盖率目标 | 优先级 |
|------|-----------|--------|
| **核心业务逻辑** | 95%+ | P0 |
| **API 路由** | 90%+ | P0 |
| **工具函数** | 100% | P0 |
| **React 组件** | 80%+ | P1 |
| **UI 组件** | 70%+ | P2 |

---

## 运行测试

### 后端测试

```bash
cd server

# 运行所有测试
npm test

# 监听模式
npm run test:watch

# 覆盖率报告
npm run test:coverage

# 运行单个测试文件
npm test -- health.test.ts
```

### 前端测试

```bash
cd client

# 运行所有测试
npm test

# 监听模式
npm run test:watch

# 覆盖率报告
npm run test:coverage
```

### E2E 测试

```bash
# 安装 Playwright 浏览器
npx playwright install

# 运行所有 E2E 测试
npm run test:e2e

# 有头模式 (显示浏览器)
npm run test:e2e -- --headed

# 运行单个测试文件
npm run test:e2e -- login.spec.ts
```

---

## 测试最佳实践

### ✅ 推荐

```typescript
// 1. 测试应该有清晰的命名
it('应该拒绝无效的邮箱地址', () => {});

// 2. 每个测试只验证一个行为
it('应该计算正确的温暖度', () => {});
it('应该处理空数组', () => {});

// 3. 使用 AAA 模式 (Arrange-Act-Assert)
it('应该添加新消息', () => {
  // Arrange
  const chat = new Chat();
  
  // Act
  chat.addMessage('Hello');
  
  // Assert
  expect(chat.messages).toHaveLength(1);
});

// 4. 测试应该是独立的
// 每个测试都应该能独立运行

// 5. 使用测试数据工厂
function createTestUser(overrides = {}) {
  return {
    id: 'test-id',
    email: 'test@example.com',
    password: 'Password123!',
    ...overrides,
  };
}
```

### ❌ 避免

```typescript
// 1. 测试名称不清晰
it('测试功能 1', () => {});

// 2. 一个测试验证太多内容
it('应该处理所有情况', () => {
  // 100 行测试代码...
});

// 3. 测试之间有依赖
it('测试 1', () => {
  // 修改了全局状态
});
it('测试 2', () => {
  // 依赖测试 1 的状态
});

// 4. 使用随机数据
it('应该工作', () => {
  const randomValue = Math.random(); // ❌
});
```

---

## 调试测试

### Vitest 调试

```bash
# 运行单个测试
npm test -- -t "测试名称"

# 调试模式
npm run test:watch -- --inspect-brk

# 只显示失败的测试
npm test -- --reporter=verbose
```

### Playwright 调试

```bash
# 有头模式
npm run test:e2e -- --headed

# 调试模式
npm run test:e2e -- --debug

# 生成测试报告
npm run test:e2e -- --reporter=html
npx playwright show-report
```

---

## CI/CD 集成

### GitHub Actions 示例

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run backend tests
        run: npm test
        working-directory: ./server
      
      - name: Run frontend tests
        run: npm test
        working-directory: ./client
      
      - name: Run E2E tests
        run: npm run test:e2e
```

---

## 参考资源

- [Vitest 文档](https://vitest.dev/)
- [Playwright 文档](https://playwright.dev/)
- [React Testing Library](https://testing-library.com/react)
- [TDD 最佳实践](https://martinfowler.com/bliki/TestDrivenDevelopment.html)

---

**Happy Testing!** 🧪✅
