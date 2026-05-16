// scripts/startServer.js
const { sequelize } = require('../config/database');
const { syncDatabase } = require('../utils/databaseHelper');

async function startServer(app, port, serviceName) {
    try {
        console.log(`🔌 ${serviceName} - 正在连接 MySQL 数据库...`);
        await sequelize.authenticate();
        console.log(`✅ ${serviceName} - MySQL 数据库连接成功`);
        
        console.log(`🔄 ${serviceName} - 正在同步数据库表结构...`);
        await syncDatabase();
        console.log(`✅ ${serviceName} - 数据库表结构同步完成`);
        
        app.listen(port, () => {
            console.log(`🚀 ${serviceName} 启动成功!`);
            console.log(`📍 服务地址: http://127.0.0.1:${port}`);
            console.log(`=`.repeat(50));
        });
        
    } catch (error) {
        console.error(`❌ ${serviceName} 启动失败:`, error.message);
        process.exit(1);
    }
}

module.exports = startServer;