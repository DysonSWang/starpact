/**
 * 创建测试账号脚本
 * 运行：node scripts/create-test-users.js
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// 测试账号列表（简单密码 123456）
const testUsers = [
  { nickname: 'admin', password: '123456', email: 'admin@starpact.test' },
  { nickname: 'user1', password: '123456', email: 'user1@starpact.test' },
  { nickname: 'user2', password: '123456', email: 'user2@starpact.test' },
  { nickname: 'test', password: '123456', email: 'test@starpact.test' },
  { nickname: '关系 A', password: '123456', email: 'relation_a@starpact.test' },
  { nickname: '关系 B', password: '123456', email: 'relation_b@starpact.test' },
];

async function main() {
  console.log(' 开始创建测试账号...\n');

  for (const user of testUsers) {
    try {
      // 检查是否已存在
      const existing = await prisma.user.findUnique({
        where: { email: user.email },
      });

      if (existing) {
        console.log(`⏭️  跳过：${user.nickname} (${user.email}) 已存在`);
        continue;
      }

      // 加密密码
      const hashedPassword = await bcrypt.hash(user.password, 10);

      // 创建用户
      await prisma.user.create({
        data: {
          email: user.email,
          nickname: user.nickname,
          password: hashedPassword,
        },
      });

      console.log(`✅ 创建成功：${user.nickname} - 密码：${user.password}`);
    } catch (error) {
      console.error(`❌ 创建失败：${user.nickname} - ${error.message}`);
    }
  }

  console.log('\n✅ 测试账号创建完成！\n');
  console.log('📋 登录信息:');
  console.log('   账号名：admin / user1 / user2 / test / 关系 A / 关系 B');
  console.log('   密码：123456');
  console.log('\n💡 提示：使用账号名登录，不需要邮箱格式！\n');

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
