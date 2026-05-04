// middleware/uploadHandler.js

const multer = require('multer');
const fs = require('fs');
const path = require('path');
const xlsx = require('node-xlsx');

// 確保目錄存在
const ensureDirectory = (dir) => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
};

// 配置 multer 用於 Excel 文件上傳
const excelStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = './public/xlsx/';
        ensureDirectory(uploadDir);
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'excel-' + uniqueSuffix + ext);
    }
});

// 配置 multer 用於圖片文件上傳
const imageStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = './public/uploads/';
        ensureDirectory(uploadDir);
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'image-' + uniqueSuffix + ext);
    }
});

// 文件過濾器
const fileFilter = (req, file, cb) => {
    const allowedExcelTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
    ];

    const allowedImageTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp'
    ];

    if (allowedExcelTypes.includes(file.mimetype) || allowedImageTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('不支援的檔案類型'), false);
    }
};

// 創建 multer 實例
const excelUpload = multer({
    storage: excelStorage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-excel'
        ];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('只支持 .xlsx 文件'), false);
        }
    }
});

const imageUpload = multer({
    storage: imageStorage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp'
        ];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('只支持圖片文件'), false);
        }
    }
});

// Excel 文件上傳處理中間件
exports.handleExcelUpload = (req, res, next) => {
    const uploadSingle = excelUpload.single('excelFile');

    uploadSingle(req, res, function (err) {
        if (err) {
            return res.status(400).json({
                error: '文件上傳失敗',
                message: err.message
            });
        }

        if (!req.file) {
            return next(); // 允許沒有文件上傳的情況
        }

        req.uploadedFile = {
            path: req.file.path,
            originalname: req.file.originalname,
            filename: req.file.filename,
            destination: req.file.destination
        };

        next();
    });
};

// 圖片文件上傳處理中間件
exports.handleImageUpload = (req, res, next) => {
    const uploadSingle = imageUpload.single('imageFile');

    uploadSingle(req, res, function (err) {
        if (err) {
            return res.status(400).json({
                error: '圖片上傳失敗',
                message: err.message
            });
        }

        if (!req.file) {
            return next(); // 允許沒有文件上傳的情況
        }

        req.uploadedImage = {
            path: req.file.path,
            originalname: req.file.originalname,
            filename: req.file.filename,
            destination: req.file.destination
        };

        next();
    });
};

// 多文件上傳處理中間件
exports.handleMultipleUpload = (req, res, next) => {
    const uploadMultiple = imageUpload.array('files', 10); // 最多10個文件

    uploadMultiple(req, res, function (err) {
        if (err) {
            return res.status(400).json({
                error: '文件上傳失敗',
                message: err.message
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                error: '沒有選擇文件'
            });
        }

        req.uploadedFiles = req.files.map(file => ({
            path: file.path,
            originalname: file.originalname,
            filename: file.filename,
            mimetype: file.mimetype,
            destination: file.destination
        }));

        next();
    });
};

// 處理 Excel 文件內容
exports.processExcelFile = (filePath) => {
    try {
        const workSheets = xlsx.parse(filePath);

        if (!workSheets || workSheets.length === 0) {
            throw new Error('Excel 文件為空或格式錯誤');
        }

        const data = workSheets[0].data;

        if (!data || data.length === 0) {
            throw new Error('Excel 文件中沒有數據');
        }

        // 驗證數據格式（每行應該有5列）
        const isValid = data.every(row => row.length === 5);
        if (!isValid) {
            throw new Error('Excel 數據格式錯誤，每行應該包含5列數據');
        }

        return data;
    } catch (error) {
        // 清理上傳的文件
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        throw new Error(`處理 Excel 文件失敗: ${error.message}`);
    }
};

// 清理臨時文件
exports.cleanupUploadedFile = (filePath) => {
    if (fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath);
        } catch (error) {
            console.error('刪除臨時文件失敗:', error.message);
        }
    }
};

// 獲取文件URL
exports.getFileUrl = (filename, fileType = 'image') => {
    const basePath = fileType === 'excel' ? '/static/xlsx/' : '/static/uploads/';
    return basePath + filename;
};

// 移動文件到最終位置
exports.moveFileToFinalLocation = (tempPath, finalFilename, fileType = 'image') => {
    return new Promise((resolve, reject) => {
        const finalDir = fileType === 'excel' ? './public/xlsx/' : './public/uploads/';
        const finalPath = path.join(finalDir, finalFilename);

        ensureDirectory(finalDir);

        fs.rename(tempPath, finalPath, (err) => {
            if (err) {
                reject(err);
            } else {
                resolve(finalFilename);
            }
        });
    });
};