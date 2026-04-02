# 🎨 Starpact 前端设计整合

## 设计理念

**整合 D-S 和萨摩耶项目的优秀设计，打造移动端优先的现代化界面**

---

## 设计系统

### 色彩方案

```css
主色调：星空紫渐变 (#667eea → #764ba2)
辅助色：
  - 粉色 (#ec4899)
  - 蓝色 (#3b82f6)
  - 紫色 (#8b5cf6)
  - 橙色 - 温暖度 (#f97316)
```

### 暗色主题

```css
背景：#0f0f23 (深空黑)
卡片：rgba(26, 26, 46, 0.8) (半透明)
毛玻璃：rgba(255, 255, 255, 0.05)
```

### 设计元素

- ✅ **毛玻璃效果** (Glassmorphism)
- ✅ **渐变色彩** (Gradient)
- ✅ **圆角设计** (Radius: 12-24px)
- ✅ **流畅动画** (0.15s - 0.5s)
- ✅ **微交互** (Hover/Active 状态)
- ✅ **阴影光晕** (Glow Effect)

---

## 页面组件

### 1. 登录/注册页面

**整合 D-S 设计**:
- Logo 动画 (浮动 + 发光)
- 特性展示卡片 (3 列布局)
- 渐变标题
- 表单验证

**移动端优化**:
- 最大宽度 480px
- 触摸友好按钮
- 安全区域适配

### 2. 聊天页面

**核心功能**:
- 顶部导航栏 (伴侣信息)
- 消息列表 (气泡样式)
- 消息输入 (毛玻璃)
- 底部导航

**设计亮点**:
- 消息气泡渐变
- 已读状态显示
- 时间格式化

### 3. 任务页面

**整合 D-S 设计**:
- 筛选器 Chips
- 任务卡片
- 状态标签
- 奖励显示

**功能**:
- 任务类型图标
- 状态徽章
- 完成按钮
- 积分显示

### 4. 小屋页面 ⭐

**整合 D-S CottageView**:
- 温暖度展示 (火焰动画)
- 经验条 (闪烁效果)
- 三标签切换 (查看/装扮/商店)
- 装饰物摆放
- 信息卡片统计

**设计亮点**:
- 3D 场景效果
- 装饰物悬停动画
- 商店购买界面
- 空状态提示

---

## 基础组件

### BottomNav (底部导航)

```tsx
- 固定底部
- 毛玻璃背景
- 4 个导航项
- 激活状态高亮
- 安全区域适配
```

### MessageList (消息列表)

```tsx
- 自动滚动到底部
- 消息气泡样式
- 头像显示
- 时间格式化
- 已读状态
```

### MessageInput (消息输入)

```tsx
- 毛玻璃容器
- 附件按钮
- 发送按钮 (渐变)
- 自动高度
- 回车发送
```

---

## 动画效果

### 1. 浮动动画 (Float)
```css
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
```

### 2. 闪烁动画 (Shimmer)
```css
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
```

### 3. 火焰动画 (Flame)
```css
@keyframes flame-flicker {
  0%, 100% { transform: scale(1) rotate(-3deg); }
  50% { transform: scale(1.1) rotate(3deg); }
}
```

### 4. 发光动画 (Pulse Glow)
```css
@keyframes pulse-glow {
  0%, 100% { filter: drop-shadow(0 0 30px rgba(102, 126, 234, 0.6)); }
  50% { filter: drop-shadow(0 0 50px rgba(102, 126, 234, 0.8)); }
}
```

---

## 响应式设计

### 移动端优先

```css
/* 基础样式针对移动端 */
@media (min-width: 768px) {
  /* 平板优化 */
}

@media (min-width: 1024px) {
  /* 桌面优化 */
}
```

### 安全区域

```css
padding-bottom: env(safe-area-inset-bottom);
padding-left: max(0px, env(safe-area-inset-left));
```

---

## PWA 支持

### manifest.json

```json
{
  "name": "Starpact - 星契",
  "short_name": "Starpact",
  "display": "standalone",
  "theme_color": "#0f0f23",
  "icons": ["192x192", "512x512"]
}
```

### 特性

- ✅ 可安装到桌面
- ✅ 离线缓存
- ✅ 全屏显示
- ✅ 主题颜色
- ✅ 启动画面

---

## 代码复用

### 从 D-S 项目整合

1. **LoginPage** - 登录表单设计
2. **CottageView** - 小屋展示逻辑
3. **特性卡片** - 三列布局
4. **状态标签** - 任务状态显示

### 从萨摩耶项目整合

1. **ChatPage** - 聊天界面布局
2. **MessageList** - 消息渲染
3. **BottomNav** - 底部导航
4. **WebSocket** - 实时通信

---

## 文件结构

```
client/src/
├── styles/
│   ├── global.css          # 全局设计系统 (6KB)
│   ├── pages.css           # 页面组件样式 (11KB)
│   └── auth-cottage.css    # 认证/小屋样式 (10KB)
├── pages/
│   ├── LoginPage.tsx       # 登录页 (整合 D-S)
│   ├── RegisterPage.tsx    # 注册页
│   ├── ChatPage.tsx        # 聊天页 (整合萨摩耶)
│   ├── TasksPage.tsx       # 任务页
│   └── CottagePage.tsx     # 小屋页 (整合 D-S)
├── components/
│   ├── BottomNav.tsx       # 底部导航
│   ├── MessageList.tsx     # 消息列表
│   └── MessageInput.tsx    # 消息输入
└── App.tsx                 # 主应用
```

---

## 性能优化

### 代码分割

```tsx
// 懒加载页面
const CottagePage = lazy(() => import('./pages/CottagePage'));
```

### 图片优化

- WebP 格式
- 懒加载
- 占位图
- CDN 分发

### 动画优化

- 使用 transform 代替 top/left
- will-change 提示
- 减少重绘重排

---

## 浏览器支持

- ✅ Chrome 90+
- ✅ Safari 14+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ iOS Safari 14+
- ✅ Android Chrome 90+

---

## 下一步

1. **WebSocket 集成** - 实时消息
2. **状态管理** - Zustand stores
3. **API 服务层** - Axios 封装
4. **E2E 测试** - Playwright
5. **性能优化** - Lighthouse 90+

---

**最后更新**: 2026-03-24 01:00  
**设计版本**: v2.0 (整合 D-S + 萨摩耶)
