// utils/databaseHelper.js

const { sequelize } = require('../config/database');

/**
 * 同步數據庫表結構
 */
async function syncDatabase() {
    try {
        // 可以根據需要選擇同步策略
        // { force: true } - 會刪除現有表並重新創建（慎用！）
        // { alter: true } - 會修改表結構來匹配模型（小心數據丟失）
        await sequelize.sync({ alter: false });
        return true;
    } catch (error) {
        console.error('❌ 數據庫同步失敗:', error.message);
        throw error;
    }
}

/**
 * 檢查數據庫連接狀態
 */
async function checkDatabaseConnection() {
    try {
        await sequelize.authenticate();
        const [results] = await sequelize.query('SELECT NOW() as current_time');
        return {
            status: 'connected',
            timestamp: results[0].current_time,
            database: sequelize.config.database,
            host: sequelize.config.host
        };
    } catch (error) {
        return {
            status: 'disconnected',
            error: error.message
        };
    }
}

/**
 * 獲取數據庫表信息
 */
async function getTableInfo() {
    try {
        const [tables] = await sequelize.query(`
      SELECT TABLE_NAME, TABLE_ROWS, CREATE_TIME, UPDATE_TIME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = ?
    `, {
            replacements: [sequelize.config.database]
        });

        return tables;
    } catch (error) {
        console.error('獲取表信息失敗:', error.message);
        return [];
    }
}

module.exports = {
    syncDatabase,
    checkDatabaseConnection,
    getTableInfo
};