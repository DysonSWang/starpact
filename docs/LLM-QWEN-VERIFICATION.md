# 🤖 OpenClaw + Qwen3.5 图像识别验证指南

**版本**: v1.0  
**最后更新**: 2026-03-24

---

## 📋 概述

使用 OpenClaw 内置的 **Qwen3.5 视觉模型** 自动验证 Playwright E2E 测试截图。

### 核心能力

| 能力 | 说明 | 状态 |
|------|------|------|
| 图像识别 | Qwen3.5 VL 视觉理解 | ✅ |
| 文字识别 | OCR 提取页面文字 | ✅ |
| 元素定位 | 识别 UI 元素位置 | ✅ |
| 颜色分析 | 识别颜色和样式 | ✅ |
| 布局理解 | 理解页面结构 | ✅ |

---

## 🔧 配置步骤

### 1. 确认 Qwen3.5 配置

OpenClaw 已配置 Qwen3.5 模型：
```bash
# 查看当前模型
openclaw status

# 应该显示
model=bailian/qwen3.5-plus
```

### 2. 环境变量

创建 `.env` 文件：
```bash
# OpenClaw 配置
LLM_PROVIDER=qwen3.5
OPENCLAW_MODEL=bailian/qwen3.5-plus

# 智谱 AI API (可选，用于 Qwen-VL)
ZHIPU_API_KEY=your-key-here
```

### 3. 安装依赖

```bash
cd /home/admin/projects/starpact
npm install --save-dev @playwright/test
```

---

## 📸 验证流程

### 步骤 1: Playwright 生成截图

```bash
npx playwright test --project=chromium
```

### 步骤 2: 使用 Qwen3.5 分析截图

```typescript
const result = await verifyImageWithQwen(
  'test-results/001-login-page.png',
  'Starpact 登录页面',
  [
    'Logo 显示⭐图标',
    '标题显示"Starpact"',
    '有 3 个特性卡片',
  ]
);
```

### 步骤 3: 获取验证结果

```json
{
  "passed": true,
  "confidence": 95,
  "details": "页面布局正确，所有元素都可见",
  "missingElements": [],
  "foundElements": ["Logo", "标题", "特性卡片 1", "特性卡片 2", "特性卡片 3"]
}
```

---

## ✅ 37 个截图点验证清单

### 注册流程 (4 个)

#### 001-login-page.png
```yaml
页面：登录页面
检查清单:
  - Logo⭐图标在顶部中央
  - 标题"Starpact"使用渐变紫色 (#667eea → #764ba2)
  - 副标题"星契 · 亲密关系成长平台"
  - 标语"专为情侣设计的专属空间"
  - 邮箱输入框带📧图标
  - 密码输入框带🔒图标
  - "开启星契之旅"按钮为渐变紫色
  - 底部有 3 个特性卡片
  - 特性卡片 1 显示"私密聊天"💬
  - 特性卡片 2 显示"情侣任务"🎯
  - 特性卡片 3 显示"温馨小屋"🏠
```

#### 002-register-page.png
```yaml
页面：注册页面
检查清单:
  - 标题"加入星契"
  - 副标题"开启你们的专属空间"
  - 昵称输入框 (placeholder 包含"昵称")
  - 邮箱输入框 (placeholder 包含"邮箱")
  - 密码输入框 (type="password")
  - 确认密码输入框 (type="password")
  - "创建专属空间"按钮
  - 按钮背景为渐变紫色
```

### 登录流程 (3 个)

#### 005-login-page.png
```yaml
页面：登录页面
检查清单:
  - 页面标题"欢迎回来"
  - 邮箱输入框可见
  - 密码输入框可见
  - "开启星契之旅"按钮
  - 按钮颜色渐变紫色
  - "立即注册"链接
```

### 聊天功能 (4 个)

#### 016-message-sent.png
```yaml
页面：发送消息
检查清单:
  - 消息气泡在右侧 (发送方)
  - 气泡背景为渐变紫色
  - 消息内容可见
  - 时间戳显示在气泡下方
  - 已读状态✓显示
  - 输入框在底部
  - 发送按钮🚀在右侧
```

### 任务系统 (8 个)

#### 020-task-created.png
```yaml
页面：任务创建成功
检查清单:
  - 任务卡片可见
  - 任务标题"每日早安"
  - 任务类型标签"📅 每日"
  - 任务状态"⏳ 进行中"
  - 积分奖励"💎 10"
  - 卡片背景为白色
  - 圆角设计
```

### 小屋系统 (8 个)

#### 027-cottage-shop.png
```yaml
页面：小屋商店
检查清单:
  - 标题"装饰商店"
  - 商品网格 2 列布局
  - 商品图标可见 (💡🌿等 emoji)
  - 商品名称显示
  - 价格显示💎
  - 温暖度显示🔥
  - "购买"按钮
  - 按钮颜色渐变紫色
```

#### 032-warmth-display.png
```yaml
页面：温暖度显示
检查清单:
  - 温暖度图标🔥 (橙色/红色)
  - 温暖度数值显示
  - 等级徽章显示"Lv.1"
  - 经验条可见 (橙色渐变)
  - 经验条有闪烁动画
  - 信息卡片 2 个
  - "装饰总数"标签
  - "总温暖度"标签
```

### 奖励系统 (4 个)

#### 036-redeem-success.png
```yaml
页面：兑换成功
检查清单:
  - 成功提示"兑换成功"
  - 积分减少显示"-50"
  - 兑换码可见
  - 二维码可见
  - 使用期限显示
  - 成功图标✓
```

---

## 🎯 验证示例代码

### 示例 1: 登录页面验证

```typescript
import { test, expect } from '@playwright/test';
import { verifyImageWithQwen } from './utils/llm-verification';

test('登录页面 LLM 验证', async ({ page }) => {
  await page.goto('/login');
  await page.screenshot({ path: 'login.png', fullPage: true });
  
  const result = await verifyImageWithQwen(
    'login.png',
    'Starpact 登录页面',
    [
      'Logo⭐图标在顶部中央',
      '标题"Starpact"使用渐变紫色',
      '副标题"星契 · 亲密关系成长平台"',
      '标语"专为情侣设计的专属空间"',
      '邮箱输入框带📧图标',
      '密码输入框带🔒图标',
      '"开启星契之旅"按钮为渐变紫色',
      '底部有 3 个特性卡片',
      '特性卡片 1 显示"私密聊天"💬',
      '特性卡片 2 显示"情侣任务"🎯',
      '特性卡片 3 显示"温馨小屋"🏠',
    ]
  );
  
  console.log(`验证通过：${result.passed}`);
  console.log(`置信度：${result.confidence}%`);
  console.log(`缺失元素：${result.missingElements.join(', ')}`);
  
  expect(result.passed).toBe(true);
  expect(result.confidence).toBeGreaterThan(80);
});
```

### 示例 2: 聊天页面验证

```typescript
test('聊天页面 LLM 验证', async ({ page }) => {
  await page.goto('/chat');
  await page.screenshot({ path: 'chat.png', fullPage: true });
  
  const result = await verifyImageWithQwen(
    'chat.png',
    'Starpact 聊天页面',
    [
      '顶部导航栏显示伴侣信息',
      '伴侣头像为圆形',
      '消息输入框在底部',
      '发送按钮🚀在右侧',
      '底部导航栏有 4 个标签',
      '"聊天"标签高亮 (紫色)',
      '"任务"标签显示🎯',
      '"小屋"标签显示🏠',
      '"我的"标签显示👤',
    ]
  );
  
  expect(result.passed).toBe(true);
});
```

---

## 📊 验证报告

### HTML 报告

```bash
npx playwright show-report
```

报告包含：
- ✅ 截图预览
- ✅ Qwen3.5 验证结果
- ✅ 检查清单完成度
- ✅ 置信度分数
- ✅ 缺失元素列表
- ✅ Found 元素列表

### JSON 报告

```json
{
  "testFile": "08-llm-verification.spec.ts",
  "timestamp": "2026-03-24T01:30:00Z",
  "totalTests": 37,
  "passed": 35,
  "failed": 2,
  "averageConfidence": 92.5,
  "results": [
    {
      "screenshot": "001-login-page.png",
      "passed": true,
      "confidence": 95,
      "missingElements": [],
      "details": "所有元素正确显示"
    },
    {
      "screenshot": "027-cottage-shop.png",
      "passed": false,
      "confidence": 65,
      "missingElements": ["购买按钮"],
      "details": "购买按钮未渲染"
    }
  ]
}
```

---

## 🔧 Qwen3.5 调用方式

### 方式 1: OpenClaw 内置调用

```typescript
// 使用 OpenClaw 的 canvas 工具
import { canvas } from 'openclaw';

async function analyzeWithQwen(imagePath: string) {
  // 通过 OpenClaw 调用 Qwen3.5
  const result = await canvas({
    action: 'snapshot',
    url: `file://${imagePath}`,
  });
  
  return result;
}
```

### 方式 2: 智谱 AI API

```typescript
async function verifyWithQwenVL(imagePath: string, checklist: string[]) {
  const imageBuffer = readFileSync(imagePath);
  const base64Image = imageBuffer.toString('base64');
  
  const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.ZHIPU_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'glm-4v',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: '请验证以下元素是否存在：' + checklist.join(', ') },
            {
              type: 'image_url',
              image_url: { url: `data:image/png;base64,${base64Image}` },
            },
          ],
        },
      ],
    }),
  });
  
  return response.json();
}
```

---

## 📈 置信度阈值

| 置信度 | 等级 | 操作 |
|-------|------|------|
| 90-100% | ✅ 优秀 | 直接通过 |
| 80-89% | ✅ 良好 | 通过，记录 |
| 70-79% | ⚠️ 一般 | 人工复核 |
| <70% | ❌ 差 | 失败，检查 |

---

## 🚨 常见问题

### 问题 1: Qwen3.5 调用失败
```bash
# 检查 OpenClaw 状态
openclaw status

# 检查模型配置
openclaw config show
```

### 问题 2: 验证结果不准确
```typescript
// 增加检查清单细节
const checklist = [
  // ❌ 太模糊
  '有按钮',
  
  // ✅ 更具体
  '"开启星契之旅"按钮，渐变紫色，圆角，位于表单底部',
];
```

### 问题 3: 截图不清晰
```typescript
// 使用高质量截图
await page.screenshot({ 
  path: 'test.png',
  fullPage: true,
  type: 'png',
  quality: 100,
});
```

---

## 📚 参考资源

- [Qwen3.5 文档](https://help.aliyun.com/zh/dashscope/)
- [Playwright Screenshots](https://playwright.dev/docs/test-snapshots)
- [OpenClaw 文档](https://docs.openclaw.ai)

---

**最后更新**: 2026-03-24  
**维护人员**: Starpact Team  
**模型**: bailian/qwen3.5-plus
