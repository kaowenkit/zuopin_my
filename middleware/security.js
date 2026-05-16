// middleware/security.js
const xss = require('xss');

// XSS 防護中間件
exports.sanitizeInput = (req, res, next) => {
    if (req.body) {
        for (let key in req.body) {
            if (typeof req.body[key] === 'string') {
                req.body[key] = xss(req.body[key].trim());
            }
        }
    }

    if (req.query) {
        for (let key in req.query) {
            if (typeof req.query[key] === 'string') {
                req.query[key] = xss(req.query[key].trim());
            }
        }
    }

    if (req.params) {
        for (let key in req.params) {
            if (typeof req.params[key] === 'string') {
                req.params[key] = xss(req.params[key].trim());
            }
        }
    }

    next();
};

// 驗證檔案上傳
exports.validateUpload = (req, res, next) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: '沒有上傳檔案' });
    }

    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
    ];

    const file = req.files[0];

    if (!allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({ error: '不支援的檔案類型' });
    }

    // 檢查文件大小 (5MB限制)
    if (file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ error: '檔案大小超過限制 (5MB)' });
    }

    next();
};