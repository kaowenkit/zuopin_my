// /api/api.js

/**
 * 🎯 API 服務入口文件
 * 端口: 3003
 * 功能: 純 RESTful API 接口服務
 */

require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const morgan = require('morgan');
const path = require('path');
const config = require('../config');

const app = express();
const PORT = process.env.API_PORT || 3003;

// 中間件配置
app.use(morgan('combined'));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(session(config.session));

// CORS 配置
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || 'http://localhost:3001');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    next();
});

// 安全中間件
app.use(require('../middleware/security'));

// API 路由前綴
app.use('/api/'         , require('../routes/api/auth'));
app.use('/api/users/'   , require('../routes/api/users'));
app.use('/api/news/'    , require('../routes/api/news'));
app.use('/api/discuss/' , require('../routes/api/discuss'));
app.use('/api/upload/'  , require('../routes/api/upload'));

// 健康檢查端點
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'zuopin-api',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
    });
});

// API 文檔端點
app.get('/api/docs', (req, res) => {
    res.json({
        name: 'Zuopin My API',
        version: '1.0.0',
        endpoints: {
            auth: {
                login: 'POST /api/auth/login',
                logout: 'POST /api/auth/logout',
                check: 'GET /api/auth/check'
            },
            users: {
                list: 'GET /api/users',
                create: 'POST /api/users',
                detail: 'GET /api/users/:id',
                update: 'PUT /api/users/:id',
                delete: 'DELETE /api/users/:id'
            },
            news: {
                list: 'GET /api/news',
                create: 'POST /api/news',
                detail: 'GET /api/news/:id',
                update: 'PUT /api/news/:id',
                delete: 'DELETE /api/news/:id'
            }
        }
    });
});

// 統一響應格式中間件
app.use((req, res, next) => {
    const originalSend = res.send;
    res.send = function (data) {
        if (typeof data === 'object') {
            return originalSend.call(this, data);
        }

        // 如果是字符串，包装成標準格式
        if (typeof data === 'string') {
            return originalSend.call(this, {
                success: true,
                message: data,
                timestamp: new Date().toISOString()
            });
        }

        return originalSend.call(this, data);
    };
    next();
});

// 404 處理
app.use('/api/*', (req, res) => {
    res.status(404).json({
        success: false,
        message: `API endpoint ${req.originalUrl} not found`,
        errorCode: 'ENDPOINT_NOT_FOUND',
        timestamp: new Date().toISOString()
    });
});

// 全局錯誤處理
app.use(require('../middleware/errorHandler'));

// 啟動服務
app.listen(PORT, () => {
    console.log(`🚀 API Server is running on port ${PORT}`);
    console.log(`🌐 Health check: http://localhost:${PORT}/health/`);
    console.log(`📚 API Docs: http://localhost:${PORT}/api/docs/`);
    console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;