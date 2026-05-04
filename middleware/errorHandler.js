// middleware/errorHandler.js
// 添加數據庫錯誤處理

exports.databaseErrorHandler = (error, req, res, next) => {
    if (error.name === 'SequelizeConnectionError') {
        console.error('❌ 數據庫連接錯誤:', error.message);
        return res.status(503).render('error', {
            error: '數據庫連接失敗，請稍後再試',
            message: '系統暫時無法訪問數據庫'
        });
    }

    if (error.name === 'SequelizeDatabaseError') {
        console.error('❌ 數據庫操作錯誤:', error.message);
        return res.status(500).render('error', {
            error: '數據庫操作失敗',
            message: '請聯繫系統管理員'
        });
    }

    next(error);
};

// 原有的錯誤處理函數保持不變
exports.errorHandler = function (err, req, res, next) {
    console.error(err.stack);

    const username = req.session.username;
    res.status(500).render("error", {
        hrefa: username ? "/data/" : "/login/",
        username: username || "成為會員",
        usernamea: username || "登入",
        hrefb: username ? "/logout/" : "/register/",
        usernameb: username ? "登出" : "註冊",
        srcHead: username ? req.session.srcHead : 'logo.png',
        admin: '',
        block: 'none',
        page: '',
        error: process.env.NODE_ENV === 'development' ? err.message : '內部伺服器錯誤'
    });
};

exports.notFoundHandler = function (req, res) {
    const username = req.session.username;
    res.status(404).render("error", {
        hrefa: username ? "/data/" : "/login/",
        username: username || "成為會員",
        usernamea: username || "登入",
        hrefb: username ? "/logout/" : "/register/",
        usernameb: username ? "登出" : "註冊",
        srcHead: username ? req.session.srcHead : 'logo.png',
        admin: '',
        block: 'none',
        page: '',
        error: '頁面未找到'
    });
};