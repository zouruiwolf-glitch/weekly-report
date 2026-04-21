/// <reference types="node" />
import { execSync } from 'child_process';

// 运行 TypeScript 检查
try {
  console.log('🔍 运行 TypeScript 类型检查...');
  execSync('npx tsc --noEmit', { stdio: 'inherit', cwd: process.cwd() });
  console.log('✅ 类型检查通过！');
} catch (error) {
  console.error('❌ 类型检查失败');
  process.exit(1);
}
