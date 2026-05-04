// middleware/editTime.js
/**
 * 將數字轉為兩位數格式
 * @param {number} n - 輸入數字
 * @returns {string} 兩位數格式的字符串
 */
function toDo(n) {
    return n < 10 ? '0' + n : '' + n;
}

/**
 * 獲取台北時區的當前時間
 * @returns {Date} 台北時區的日期對象
 */
function getTaipeiTime() {
    const now = new Date();
    // 台北時區是 UTC+8
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    return new Date(utc + (3600000 * 8));
}

/**
 * 格式化日期時間為數據庫格式 (YYYY-MM-DD HH:MM:SS)
 * @param {Date} oDate - 日期對象（如果未提供則使用當前台北時間）
 * @returns {string} 格式化後的日期時間字符串
 */
function formatDateTime(oDate) {
    const date = oDate || getTaipeiTime();
    const year = date.getFullYear();
    const month = toDo(date.getMonth() + 1);
    const day = toDo(date.getDate());
    const hours = toDo(date.getHours());
    const minutes = toDo(date.getMinutes());
    const seconds = toDo(date.getSeconds());

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * 格式化日期時間為顯示格式 (YYYY/MM/DD-HH:MM:SS)
 * @param {Date} oDate - 日期對象（如果未提供則使用當前台北時間）
 * @returns {string} 格式化後的顯示字符串
 */
function formatDateForDisplay(oDate) {
    const date = oDate || getTaipeiTime();
    const year = date.getFullYear();
    const month = toDo(date.getMonth() + 1);
    const day = toDo(date.getDate());
    const hours = toDo(date.getHours());
    const minutes = toDo(date.getMinutes());
    const seconds = toDo(date.getSeconds());

    return `${year}/${month}/${day}-${hours}:${minutes}:${seconds}`;
}

/**
 * 生成文件名的時間戳格式 (YYYYMMDDHHMMSS)
 * @param {Date} oDate - 日期對象（如果未提供則使用當前台北時間）
 * @returns {string} 時間戳字符串
 */
function generateTimestamp(oDate) {
    const date = oDate || getTaipeiTime();
    const year = date.getFullYear();
    const month = toDo(date.getMonth() + 1);
    const day = toDo(date.getDate());
    const hours = toDo(date.getHours());
    const minutes = toDo(date.getMinutes());
    const seconds = toDo(date.getSeconds());

    return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

/**
 * 生成用於文件名的日期時間格式 (YYYY-MM-DD-HH-MM-SS)
 * @param {Date} oDate - 日期對象（如果未提供則使用當前台北時間）
 * @returns {string} 文件名格式的日期時間字符串
 */
function formatForFilename(oDate) {
    const date = oDate || getTaipeiTime();
    const year = date.getFullYear();
    const month = toDo(date.getMonth() + 1);
    const day = toDo(date.getDate());
    const hours = toDo(date.getHours());
    const minutes = toDo(date.getMinutes());
    const seconds = toDo(date.getSeconds());

    return `${year}-${month}-${day}-${hours}-${minutes}-${seconds}`;
}

/**
 * 將 UTC 字符串轉換為本地時間顯示格式
 * @param {string} utcString - UTC 時間字符串
 * @returns {string} 本地時間顯示字符串
 */
function utcToLocalDisplay(utcString) {
    const oDate = new Date(utcString);
    // 轉換為台北時區
    const utc = oDate.getTime() + (oDate.getTimezoneOffset() * 60000);
    const taipeiDate = new Date(utc + (3600000 * 8));
    return formatDateForDisplay(taipeiDate);
}

/**
 * 獲取相對時間描述（如：剛剛、5分鐘前等）
 * @param {Date} oDate - 日期對象
 * @returns {string} 相對時間描述
 */
function getRelativeTime(oDate) {
    const now = getTaipeiTime(); // 使用台北時區的當前時間
    const diffInSeconds = Math.floor((now - oDate) / 1000);

    if (diffInSeconds < 60) {
        return '剛剛';
    }

    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
        return `${diffInMinutes} 分鐘前`;
    }

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
        return `${diffInHours} 小時前`;
    }

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 30) {
        return `${diffInDays} 天前`;
    }

    const diffInMonths = Math.floor(diffInDays / 30);
    if (diffInMonths < 12) {
        return `${diffInMonths} 個月前`;
    }

    const diffInYears = Math.floor(diffInMonths / 12);
    return `${diffInYears} 年前`;
}

/**
 * 檢查日期是否在今天（台北時區）
 * @param {Date} oDate - 要檢查的日期
 * @returns {boolean} 是否在今天
 */
function isToday(oDate) {
    const today = getTaipeiTime();
    return oDate.getDate() === today.getDate() &&
        oDate.getMonth() === today.getMonth() &&
        oDate.getFullYear() === today.getFullYear();
}

/**
 * 檢查日期是否在昨天（台北時區）
 * @param {Date} oDate - 要檢查的日期
 * @returns {boolean} 是否在昨天
 */
function isYesterday(oDate) {
    const yesterday = getTaipeiTime();
    yesterday.setDate(yesterday.getDate() - 1);

    return oDate.getDate() === yesterday.getDate() &&
        oDate.getMonth() === yesterday.getMonth() &&
        oDate.getFullYear() === yesterday.getFullYear();
}

/**
 * 獲取友好的日期顯示
 * @param {Date} oDate - 日期對象
 * @returns {string} 友好的日期顯示
 */
function getFriendlyDate(oDate) {
    if (isToday(oDate)) {
        return '今天 ' + formatDateForDisplay(oDate).split('-')[1];
    }

    if (isYesterday(oDate)) {
        return '昨天 ' + formatDateForDisplay(oDate).split('-')[1];
    }

    return formatDateForDisplay(oDate);
}

/**
 * 計算兩個日期之間的天數差
 * @param {Date} date1 - 第一個日期
 * @param {Date} date2 - 第二個日期
 * @returns {number} 天數差
 */
function getDaysDifference(date1, date2) {
    const oneDay = 24 * 60 * 60 * 1000; // 一天的毫秒數
    const firstDate = new Date(date1);
    const secondDate = new Date(date2);

    const diffDays = Math.round(Math.abs((firstDate - secondDate) / oneDay));
    return diffDays;
}

/**
 * 添加天數到指定日期
 * @param {Date} oDate - 起始日期
 * @param {number} days - 要添加的天數
 * @returns {Date} 新的日期
 */
function addDays(oDate, days) {
    const result = new Date(oDate);
    result.setDate(result.getDate() + days);
    return result;
}

module.exports = {
    toDo,
    getTaipeiTime,
    formatDateTime,
    formatDateForDisplay,
    generateTimestamp,
    formatForFilename,
    utcToLocalDisplay,
    getRelativeTime,
    isToday,
    isYesterday,
    getFriendlyDate,
    getDaysDifference,
    addDays
};