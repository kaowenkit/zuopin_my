// routes/adminMindiao.js
// admin ( mindiao)

const fs = require('fs');
const pathLib = require('path');
const {
	My_mindiao,
	My_user	
}= require('../../db/');
const {
    formatDateTime,
    generateTimestamp,
    getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數
const {
    renderPage,
    renderError
} = require("../../middleware/renderHelper"); // 導入渲染頁面工具函數

// 修改 showMindiao 函數
exports.showMindiao = async function (req, res) {
  try {
    // 從資料庫獲取圖表數據
    const chartData = await My_mindiao.findAll({
      order: [['id', 'ASC']]
    });
    
    renderPage(req, res, 'mindiao', {
      page: 'about',
      chartData: chartData
    });
  } catch (error) {
    console.error('獲取圖表數據失敗:', error);
    renderError(res, '獲取圖表數據失敗', '/mindiao');
  }
};

// 新增：獲取圖表數據的 API
exports.getChartData = async function (req, res) {
  try {
    const chartData = await My_mindiao.findAll({
      order: [['id', 'ASC']]
    });
    
    res.json({
      success: true,
      data: chartData
    });
  } catch (error) {
    console.error('獲取圖表數據失敗:', error);
    res.json({
      success: false,
      message: '獲取圖表數據失敗'
    });
  }
};