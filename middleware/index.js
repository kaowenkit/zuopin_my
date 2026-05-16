// middleware/index.js

const { checkLogin, checkAdmin } = require('./auth');
const { errorHandler, notFoundHandler, databaseErrorHandler } = require('./errorHandler');
const { sanitizeInput, validateUpload } = require('./security');
const { handleExcelUpload, handleImageUpload, handleMultipleUpload, processExcelFile, cleanupUploadedFile, getFileUrl, moveFileToFinalLocation } = require('./uploadHandler');
const { getTaipeiTime, formatDateTime, formatDateForDisplay, generateTimestamp, formatForFilename, utcToLocalDisplay, getRelativeTime, isToday, isYesterday, getFriendlyDate, getDaysDifference, addDays } = require('./editTime');
const { renderAdminPage, renderAdminError, toDo } = require("./renderHelper");

module.exports = {
  // 认证中间件
  checkLogin,
  checkAdmin,
  // 错误处理中间件
  errorHandler,
  notFoundHandler,
  databaseErrorHandler,
  // 安全中间件
  sanitizeInput,
  validateUpload,
  // 文件上传中间件
  handleExcelUpload,
  handleImageUpload,
  handleMultipleUpload,
  processExcelFile,
  cleanupUploadedFile,
  getFileUrl,
  moveFileToFinalLocation,
  // 时间处理函数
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
  addDays,
  //渲染頁面
  renderPage,
  renderError,
  renderAdminPage,
  toDo, 
};