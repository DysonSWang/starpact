# 🤖 LLM 图像识别验证指南

**版本**: v1.0  
**最后更新**: 2026-03-24

---

## 📋 概述

使用视觉 LLM（如 GPT-4V）自动验证 Playwright E2E 测试截图，确保 UI 元素正确显示。

### 优势

| 传统截图对比 | LLM 图像识别 |
|------------|------------|
| 像素级对比，易受微小变化影响 | 语义级理解，更鲁棒 |
| 只能判断是否相同 | 能理解内容和含义 |
| 无法判断元素含义 | 能识别文字、颜色、布局 |
| 需要基准截图 | 可动态生成检查清单 |

---

## 🔧 配置

### 1. 环境变量

创建 `.env` 文件：
```bash
# OpenAI API Key
OPENAI_API_KEY=sk-your-api-key-here

# 或使用其他视觉 LLM
LLM_PROVIDER=openai  # 或 anthropic, google, qwen
```

### 2. 安装依赖

```bash
npm install openai
```

### 3. 支持的 LLM 提供商

| 提供商 | 模型 | API |
|-------|------|-----|
| OpenAI | GPT-4V | https://api.openai.com |
| Anthropic | Claude 3 | https://api.anthropic.com |
| Google | Gemini Pro Vision | https://api.google.com |
| 智谱 AI | GLM-4V | https://open.bigmodel.cn |
| 通义千问 | Qwen-VL | https://dashscope.aliyuncs.com |

---

## 📸 验证流程

### 步骤 1: 运行 Playwright 测试生成截图

```bash
npx playwright test --project=chromium
```

### 步骤 2: LLM 分析截图

```typescript
const result = await verifyImageWithLLM(
  'test-results/001-login-page.png',
  'Starpact 登录页面',
  [
    'Logo 显示⭐图标',
    '标题显示"Starpact"',
    '有 3 个特性卡片',
  ]
);
```

### 步骤 3: 验证结果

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

## ✅ 37 个截图点 LLM 验证清单

### 注册流程 (4 个)

#### 001-login-page.png
```yaml
页面：登录页面
检查清单:
  - Logo 显示⭐图标 (带浮动动画)
  - 标题"Starpact"显示渐变紫色
  - 副标题"星契 · 亲密关系成长平台"
  - 标语"专为情侣设计的专属空间"
  - 邮箱输入框可见
  - 密码输入框可见
  - "开启星契之旅"按钮 (渐变紫色)
  - "立即注册"链接可见
  - 3 个特性卡片排列
```

#### 002-register-page.png
```yaml
页面：注册页面
检查清单:
  - 标题"加入星契"
  - 副标题"开启你们的专属空间"
  - 昵称输入框
  - 邮箱输入框
  - 密码输入框
  - 确认密码输入框
  - "创建专属空间"按钮
```

### 聊天功能 (4 个)

#### 016-message-sent.png
```yaml
页面：发送消息
检查清单:
  - 消息气泡在右侧
  - 气泡背景为渐变紫色
  - 消息内容可见
  - 时间戳显示
  - 已读状态✓显示
  - 输入框在底部
```

### 小屋系统 (8 个)

#### 027-cottage-shop.png
```yaml
页面：小屋商店
检查清单:
  - 标题"装饰商店"
  - 商品网格 2 列布局
  - 商品图标可见 (💡🌿等)
  - 商品名称显示
  - 价格显示💎
  - 温暖度显示🔥
  - "购买"按钮
```

#### 032-warmth-display.png
```yaml
页面：温暖度显示
检查清单:
  - 温暖度图标🔥 (橙色)
  - 温暖度数值显示
  - 等级徽章 Lv.X
  - 经验条 (橙色渐变)
  - 经验条闪烁动画
  - 信息卡片 2 个
```

---

## 🎯 验证示例

### 示例 1: 登录页面验证

```typescript
test('登录页面 LLM 验证', async ({ page }) => {
  await page.goto('/login');
  await page.screenshot({ path: 'login.png', fullPage: true });
  
  const result = await verifyImageWithLLM(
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
  
  const result = await verifyImageWithLLM(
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

运行测试后生成：
```bash
npx playwright show-report
```

报告包含：
- ✅ 截图预览
- ✅ LLM 验证结果
- ✅ 检查清单完成度
- ✅ 置信度分数
- ✅ 缺失元素列表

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

## 🔧 自定义 LLM 提供商

### 使用智谱 AI GLM-4V

```typescript
async function verifyWithGLM4V(imagePath: string, checklist: string[]) {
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

### 使用通义千问 Qwen-VL

```typescript
async function verifyWithQwenVL(imagePath: string, checklist: string[]) {
  const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DASHSCOPE_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'qwen-vl-max',
      input: {
        messages: [
          {
            role: 'user',
            content: [
              { text: '请验证以下元素：' + checklist.join(', ') },
              { image: `file://${imagePath}` },
            ],
          },
        ],
      },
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

### 问题 1: API 调用失败
```bash
# 检查 API Key
echo $OPENAI_API_KEY

# 检查网络连接
curl https://api.openai.com/v1/models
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

### 问题 3: 响应速度慢
```typescript
// 使用更小的图片
await page.screenshot({ 
  path: 'test.png',
  clip: { x: 0, y: 0, width: 1280, height: 720 },
});

// 或使用本地模型
// Ollama + LLaVA
```

---

## 📚 参考资源

- [OpenAI Vision API](https://platform.openai.com/docs/guides/vision)
- [Anthropic Claude 3](https://docs.anthropic.com/claude/docs/vision)
- [智谱 AI GLM-4V](https://open.bigmodel.cn/dev/api#glm-4v)
- [Playwright Screenshots](https://playwright.dev/docs/test-snapshots)

---

**最后更新**: 2026-03-24  
**维护人员**: Starpact Team
