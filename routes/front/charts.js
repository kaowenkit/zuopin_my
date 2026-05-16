const express = require('express');
const router = express.Router();
const ChartHelper = require('../utils/chartHelper');

// 圖表展示頁面
router.get('/', async (req, res) => {
    try {
        const statistics = await ChartHelper.getStatistics();

        // 使用現有的頁面渲染方式
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';

        res.render('admin/chart', {
            username: username,
            length: '',
            srcHead: srcHead,
            statistics: statistics,
            page: 'chart'
        });
    } catch (error) {
        console.error('圖表頁面錯誤:', error);
        res.status(500).send('圖表頁面加載失敗');
    }
});

// 折線圖路由
router.get('/line-chart', async (req, res) => {
    try {
        const image = await ChartHelper.generateLineChart();
        res.set('Content-Type', 'image/png');
        res.send(image);
    } catch (error) {
        console.error('折線圖生成失敗:', error);
        res.status(500).send('圖表生成失敗');
    }
});

// 圓餅圖路由
router.get('/pie-chart', async (req, res) => {
    try {
        const image = await ChartHelper.generatePieChart();
        res.set('Content-Type', 'image/png');
        res.send(image);
    } catch (error) {
        console.error('圓餅圖生成失敗:', error);
        res.status(500).send('圖表生成失敗');
    }
});

// 長條圖路由
router.get('/bar-chart', async (req, res) => {
    try {
        const image = await ChartHelper.generateBarChart();
        res.set('Content-Type', 'image/png');
        res.send(image);
    } catch (error) {
        console.error('長條圖生成失敗:', error);
        res.status(500).send('圖表生成失敗');
    }
});

// 獲取統計數據 API
router.get('/statistics', async (req, res) => {
    try {
        const statistics = await ChartHelper.getStatistics();
        res.json(statistics);
    } catch (error) {
        console.error('獲取統計數據失敗:', error);
        res.status(500).json({ error: '獲取統計數據失敗' });
    }
});

module.exports = router;