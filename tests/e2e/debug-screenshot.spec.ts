import { test, expect } from '@playwright/test';

test.describe('📸 调试截图', () => {
  test('检查页面加载', async ({ page }) => {
    // 开启控制台日志
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
    
    console.log('📝 访问 /login');
    await page.goto('/login', { timeout: 120000, waitUntil: 'networkidle' });
    
    console.log('⏳ 等待 30 秒让 React 渲染...');
    for (let i = 0; i < 30; i++) {
      await page.waitForTimeout(1000);
      const html = await page.content();
      if (html.includes('email')) {
        console.log('✅ 第', i+1, '秒检测到输入框');
        break;
      }
      console.log('⏱️ 第', i+1, '秒，还未渲染...');
    }
    
    // 截图
    await page.screenshot({ path: 'test-results/screenshots/debug-login.png', fullPage: true });
    console.log('✅ 截图完成');
    
    // 打印页面 HTML
    const html = await page.content();
    console.log('📄 页面 HTML 长度:', html.length);
    console.log('📄 包含 email?', html.includes('email'));
    console.log('📄 包含 input?', html.includes('input'));
  });
});
