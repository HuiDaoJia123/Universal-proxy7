// 测试模块导入
console.log('测试开始...');

try {
  // 尝试从api/index.js导入
  const { request } = require('./api/index.js');
  console.log('成功导入api/index.js:', request);
} catch (e) {
  console.error('导入api/index.js失败:', e);
}

try {
  // 尝试从utils/index.js导入
  const utils = require('./utils/index.js');
  console.log('成功导入utils/index.js:', Object.keys(utils));
} catch (e) {
  console.error('导入utils/index.js失败:', e);
}

console.log('测试结束...');
