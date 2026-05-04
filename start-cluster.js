const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 啟動集群服務...');

const services = [
    { name: '前台服務', script: 'frontend/server.js', port: 3001 },
    { name: '後台服務', script: 'admin/server.js', port: 3002 },
    { name: 'API服務', script: 'api/index.js', port: 3003 }
];

services.forEach(service => {
    const child = spawn('node', [service.script], {
        stdio: 'inherit',
        env: { ...process.env, PORT: service.port }
    });

    console.log(`✅ ${service.name} 啟動在端口 ${service.port}`);

    child.on('close', (code) => {
        console.log(`❌ ${service.name} 退出，代碼: ${code}`);
    });
});

console.log('\n📊 所有服務已啟動:');
console.log('   前台: http://127.0.0.1:3001');
console.log('   後台: http://127.0.0.1:3002/admin');
console.log('   API: http://127.0.0.1:3003/api');
console.log('\n按 Ctrl+C 停止所有服務');