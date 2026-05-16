// routes/front/frontPage.js
// front (備用page)

const express = require('express');
const multer = require('multer');
const fs = require('fs');
const pathLib = require('path');
const md5 = require('md5');
const xlsx = require('node-xlsx');
const {
    formatDateTime,
    formatDateForDisplay,
    formatForFilename,
    generateTimestamp,
    getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數

// 使用统一的工具函數
const { renderPage, renderError } = require('../../middleware/renderHelper');
const { validateUpload } = require('../../middleware/security');
const { My_office, My_user, My_home, My_menu, My_news, My_practices } = require('../../db');