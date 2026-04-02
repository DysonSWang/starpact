const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log('📝 正在登录...');
  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(5000);
  
  await page.fill('input[name="email"]', 'demo1@test.com');
  await page.fill('input[type="password"]', 'Test123456');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);
  
  console.log('✅ 登录成功');
  
  console.log('📸 正在截取聊天页面...');
  await page.goto('http://localhost:5173/chat', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'test-results/screenshots/chat-logged-in.png', fullPage: true });
  console.log('✅ 聊天页面截图完成');
  
  console.log('📸 正在截取小屋页面...');
  await page.goto('http://localhost:5173/cottage', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'test-results/screenshots/cottage-logged-in.png', fullPage: true });
  console.log('✅ 小屋页面截图完成');
  
  console.log('📸 正在截取个人中心...');
  await page.goto('http://localhost:5173/profile', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'test-results/screenshots/profile-logged-in.png', fullPage: true });
  console.log('✅ 个人中心截图完成');
  
  await browser.close();
  console.log('🎉 完成！');
})();
