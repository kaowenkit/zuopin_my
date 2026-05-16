// routes/adminUser.js
// admin ( index, user)

const fs = require('fs');
const pathLib = require('path');
const My_user = require('../../db/my_users');
const {
    formatDateTime,
    generateTimestamp,
    getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數
const {
    renderAdminPage,
    renderError
} = require("../../middleware/renderHelper"); // 導入渲染頁面工具函數
const { logUpload } = require("../../utils/logger");

// 刪除這行：const oDate = new getTaipeiTime();
const ITEMS_PER_PAGE = 5; // 每頁顯示的用戶數量

// Helper function to handle file upload
// 改進版 - 支持可選文件上傳的 handleFileUpload
async function handleOptionalFileUpload(req, res, callback) {
    let src = null;

    // 如果有上傳文件，處理文件上傳
    if (req.files && req.files[0]) {
        const oDate = getTaipeiTime();
        const updatedAt = generateTimestamp(oDate);
        const originalName = req.files[0].originalname;      // 取得上傳檔案的原始名稱
        const fileExtension = pathLib.extname(originalName); // 取得上傳檔案的副檔名
        const fileNameWithoutExt = pathLib.basename(originalName, fileExtension);// 取得不帶副檔名的檔名
        const newFileName = `users_${updatedAt}_${fileNameWithoutExt}${fileExtension}`;// 生成新的檔名
        const oldpath = req.files[0].path;// 臨時文件路徑
        const newpath = './public/uploads/' + newFileName;// 新文件路徑

        try {
            // 使用 Promise 方式處理文件重命名
            await new Promise((resolve, reject) => {
                fs.rename(oldpath, newpath, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
            src = newFileName;
        } catch (err) {
            // 文件上傳失敗，但仍然繼續執行更新（只是不更新頭像）
            console.error('文件上傳失敗:', err);
            // 可以選擇是否要通知用戶文件上傳失敗
        }
    }

    // 無論有沒有文件，都執行回調函數
    await callback(src);
}

// Admin Index
exports.adminIndex = function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        renderAdminPage(req, res, 'index', {
            username: username,
            length: '',
            srcHead: srcHead
        });
    } catch (err) {
        console.error('adminIndex Error:', err);
        res.redirect('/admin/error/');
    }
};

//----------------------- User Management
exports.adminAllUser = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const page = parseInt(req.query.page) || 1; // 獲取當前頁碼，默認為第一頁
        const offset = (page - 1) * ITEMS_PER_PAGE;

        switch (req.query.act) {
            case 'del':
                const users = await My_user.findAll({ where: { sid: req.query.sid } });
                if (users.length === 1) {
                    // 直接刪除資料庫記錄，不刪除文件
                    await My_user.destroy({ where: { sid: req.query.sid } });
                    res.redirect('/admin/alluser/');

                    const fenge = '='.repeat(56);
                    // 記錄刪除日誌
                    await logUpload('success', `\n刪除USER SID:${req.query.sid}成功!\n${fenge}`,
                        `adminUser.js->adminAllUser`, username);
                } else {
                    res.redirect('/admin/error/');
                }
                break;
            default:
                const { count, rows } = await My_user.findAndCountAll({
                    order: ['sid'],
                    limit: ITEMS_PER_PAGE,
                    offset: offset
                });
                const totalPages = Math.ceil(count / ITEMS_PER_PAGE); // 計算總頁數
                renderAdminPage(req, res, `alluser`, {
                    users: rows,
                    username: username,
                    length: rows.length,
                    currentPage: page,
                    srcHead: srcHead,
                    totalPages: totalPages
                });
                break;
        }
    } catch (error) {
        console.error('adminAllUser Error:', error);
        res.redirect('/admin/error/');
    }
};

exports.adminUpdUser = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const sid = req.params.sid;
        const users = await My_user.findAll({ where: { sid: sid } });

        if (users.length) {
            renderAdminPage(req, res, `upduser`, {
                users: users[0],
                username: username,
                length: '',
                srcHead: srcHead
            });
        } else {
            res.redirect('/admin/error/');
        }
    } catch (error) {
        console.error('adminUpdUser Error:', error);
        res.redirect('/admin/error/');
    }
};

// 完全獨立的用戶更新功能
exports.doadminUpdUser = async function (req, res) {
    try {
        const sid = req.params.sid;
        const { LastName, FirstName, age, sex } = req.body;
        const oDate = getTaipeiTime();
        const updatedAt = formatDateTime(oDate);
        const username = req.session.username;

        // 使用新的 handleOptionalFileUpload
        await handleOptionalFileUpload(req, res, async (src) => {
            if (!sid || !LastName || !FirstName || !age || !sex) {
                return renderError(res, "有空值 !", "javascript:history.back()");
            }

            const user = await My_user.findOne({ where: { sid: sid } });
            if (!user) {
                return renderError(res, "用戶不存在 !", "/admin/alluser/");
            }

            // 準備更新數據
            const updateData = {
                FirstName,
                LastName,
                age,
                sex,
                updatedAt
            };

            // 只有當有新文件時才更新 src
            if (src) {
                updateData.src = src;
            }

            await user.update(updateData);

            const fenge = '='.repeat(56);
            // 記錄更新日誌
            await logUpload('success', `\n更新USER SID:${sid}成功!\n${fenge}`,
                `adminUser.js->doadminUpdUser`, username);

            renderError(res, "更新成功 !", "/admin/alluser/");
        });
    } catch (error) {
        console.error('doadminUpdUser Error:', error);
        renderError(res, "更新失敗 !", "javascript:history.back()");
    }
};

// 新增：批量刪除功能
exports.adminBatchDelete = async function (req, res) {
    try {
        const { sids } = req.body;
        const username = req.session.username;

        if (!sids || !Array.isArray(sids) || sids.length === 0) {
            return res.json({ success: false, message: '請選擇要刪除的用戶' });
        }

        const deleteResult = await My_user.destroy({
            where: {
                sid: sids
            }
        });

        const fenge = '='.repeat(56);
        // 記錄批量刪除日誌
        await logUpload('success', `\n批量刪除USER SIDs:${sids.join(',')} 成功刪除${deleteResult}個用戶!\n${fenge}`,
            `adminUser.js->adminBatchDelete`, username);

        res.json({
            success: true,
            message: `成功刪除 ${deleteResult} 個用戶`,
            deletedCount: deleteResult
        });

    } catch (error) {
        console.error('Batch delete error:', error);
        res.json({ success: false, message: '批量刪除失敗' });
    }
};

// 新增：獨立批次處理功能
exports.adminBatchUpdateIndependent = async function (req, res) {
    try {
        const { users } = req.body;
        const username = req.session.username;

        if (!users || !Array.isArray(users)) {
            return res.json({ success: false, message: '無效的數據格式' });
        }

        const results = [];
        const updatePromises = users.map(async (userData, index) => {
            try {
                const { sid, FirstName, LastName, age, sex } = userData;

                const user = await My_user.findOne({ where: { sid } });
                if (user) {
                    // 為每個更新生成獨立時間戳
                    const oDate = getTaipeiTime();
                    const updatedAt = formatDateTime(oDate);

                    await user.update({
                        FirstName,
                        LastName,
                        age,
                        sex,
                        updatedAt // 每個更新都有獨立的時間戳
                    });

                    return { sid, status: 'success' };
                } else {
                    return { sid, status: 'error', message: '用戶不存在' };
                }
            } catch (error) {
                return { sid, status: 'error', message: error.message };
            }
        });

        // 等待所有更新完成
        const updateResults = await Promise.all(updatePromises);
        const successCount = updateResults.filter(r => r.status === 'success').length;

        const fenge = '='.repeat(56);
        // 記錄批量更新日誌
        await logUpload('success', `\n批量更新USER 成功更新${successCount}個用戶!\n${fenge}`,
            `adminUser.js->adminBatchUpdateIndependent`, username);

        res.json({
            success: true,
            message: `成功更新 ${successCount} 個用戶`,
            total: users.length,
            successCount,
            results: updateResults
        });

    } catch (error) {
        console.error('Batch update error:', error);
        res.json({ success: false, message: '批量更新失敗' });
    }
};

// 新增：批量導入狀態檢查
exports.adminBatchStatus = async function (req, res) {
    try {
        const logsDir = './public/logs/';
        if (!fs.existsSync(logsDir)) {
            return res.json({ batches: [] });
        }

        const files = fs.readdirSync(logsDir)
            .filter(file => file.startsWith('import_') && file.endsWith('.json'))
            .sort()
            .reverse()
            .slice(0, 20); // 顯示最近20個批次

        const batches = files.map(file => {
            const filePath = pathLib.join(logsDir, file);
            const data = fs.readFileSync(filePath, 'utf8');
            const logData = JSON.parse(data);

            return {
                batchId: logData.batchId,
                timestamp: logData.timestamp,
                fileName: logData.fileName,
                totalProcessed: logData.totalProcessed,
                successCount: logData.successCount,
                errorCount: logData.errorCount
            };
        });

        res.json({ batches });
    } catch (error) {
        console.error('Batch status error:', error);
        res.status(500).json({ error: '獲取批次狀態失敗' });
    }
};