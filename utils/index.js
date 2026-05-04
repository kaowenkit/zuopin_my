// utils/index.js
const { syncDatabase, checkDatabaseConnection, getTableInfo } = require('./databaseHelper');
const { renderPage, renderAdminPage, renderError, renderAdminError, toDo, handleFileUpload, handleAdminFileUpload, validateRequiredFields, safeDatabaseOperation } = require('./renderHelper');

module.exports = {
  syncDatabase,
  checkDatabaseConnection,
  getTableInfo,
  renderPage,
  renderAdminPage,
  renderError,
  renderAdminError,
  toDo,
  handleFileUpload,
  handleAdminFileUpload,
  validateRequiredFields,
  safeDatabaseOperation
};