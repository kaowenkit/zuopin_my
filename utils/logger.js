// utils/logger.js
const fs = require('fs').promises;
const path = require('path');

// 確保日誌目錄存在
const ensureLogDir = async () => {
  const logDir = path.join(__dirname, '../logs');
  try {
    await fs.access(logDir);
  } catch (error) {
    await fs.mkdir(logDir, { recursive: true });
  }
  return logDir;
};

// 寫入上傳日誌
exports.logUpload = async (status, message, filename, username = 'unknown') => {
  try {
    const logDir = await ensureLogDir();
    const localDate = new Date();
    const tzOffset = localDate.getTimezoneOffset() * 60000; // 時區偏移量（毫秒）
    const timestamp = new Date(Date.now() - tzOffset).toISOString().slice(0, -1);
    const logMessage = `[${timestamp}] [${status}] [用戶: ${username}] [文件: ${filename}] ${message}\n`;
    const logFile = path.join(logDir, `upload_import.txt`);
    
    await fs.appendFile(logFile, logMessage);
    // console.log(`日誌記錄: ${logMessage.trim()}`);
  } catch (error) {
    console.error('寫入日誌失敗:', error);
  }
};