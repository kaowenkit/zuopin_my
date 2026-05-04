// routes/adminOffice.js
// admin (office, myfamily)

const multer = require('multer');
const fs = require('fs');
const pathLib = require('path');
const D_question = require('../../db/d_question');
const D_answer = require('../../db/d_answer');
const My_office = require('../../db/my_office');
const My_home = require('../../db/my_homes');
const {
    formatDateTime,
    generateTimestamp,
    getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數
const { renderAdminPage,
    renderError,
} = require("../../middleware/renderHelper"); // 導入渲染頁面工具函數
const { logUpload } = require("../../utils/logger");

// 刪除這行：const oDate = new getTaipeiTime();
const ITEMS_PER_PAGE = 5; // 每頁顯示的用戶數量

const uploadq = multer({ dest: pathLib.join(__dirname, '../../public/uploads/') });

// Helper function to handle file upload
async function handleFileUpload(req, res, callback) {
    try {
        if (!req.files[0]) {
            renderError(res, "無檔案 , 即將回到修改頁面 !", "javascript:history.back()");
            return;
        }
        const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
        const updatedAt = generateTimestamp(oDate); // 格式化時間
        // 改進的文件命名方式：時間戳_原始文件名
        const originalName = req.files[0].originalname;
        const fileExtension = pathLib.extname(originalName); // 獲取文件擴展名
        const fileNameWithoutExt = pathLib.basename(originalName, fileExtension); // 獲取不含擴展名的文件名
        // 創建新的文件名：時間戳_原始文件名.擴展名
        const newFileName = `offices_${updatedAt}_${fileNameWithoutExt}${fileExtension}`;
        const oldpath = req.files[0].path;
        const newpath = './public/uploads/' + newFileName;
        const src = newFileName;

        fs.rename(oldpath, newpath, async (err) => {
            if (err) {
                res.renderError(res, "傳送失敗 !", "/upload/");
                return;
            }
            await callback(src);
        });
    } catch (err) {
        console.error('handleFileUpload Error:', err);
        renderError(res, "文件上傳處理失敗 !", "javascript:history.back()");
    }
}

// Admin Index
exports.adminIndex = function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        renderAdminPage(req, res, `admin/index`, {
            username: username,
            length: '',
            srcHead: srcHead
        });
    } catch (err) {
        console.error('adminIndex Error:', err);
        res.redirect('/admin/error/');
    }
};

exports.adminAllOffice = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const page = parseInt(req.query.page) || 1;
        const currentUserSid = req.session.sid;
        const FENGE_LINE = '='.repeat(56); // 提取為常量

        switch (req.query.act) {
            case 'del':
                const sid = req.query.sid;

                // 驗證 sid 參數
                if (!sid || isNaN(parseInt(sid))) {
                    await logUpload('warning', `無效的SID參數: ${sid}`,
                        `adminOffice.js->adminAllOffice`, username);
                    return renderError(res, "無效的參數!", "/admin/alloffice/");
                }

                // 第一重保護：防止自己刪除自己
                if (parseInt(sid) === parseInt(currentUserSid)) {
                    await logUpload('warning', `\n嘗試刪除自己 SID:${sid} 被阻止!\n${FENGE_LINE}`,
                        `adminOffice.js->adminAllOffice`, username);
                    return renderError(res, "自己無法刪除自己 !", "/admin/alloffice/");
                }

                // 查找要刪除的用戶
                const targetUser = await My_office.findOne({ where: { sid: sid } });
                if (!targetUser) {
                    await logUpload('warning', `嘗試刪除不存在的用戶 SID:${sid}`,
                        `adminOffice.js->adminAllOffice`, username);
                    return renderError(res, "找不到要刪除的用戶!", "/admin/alloffice/");
                }

                try {
                    // 更新相關的問題和回答
                    await D_question.update({
                        question: '本帳號已刪除 , 此發言無效 !',
                        easy: '本帳號已刪除 , 此發言無效 !'
                    }, { where: { sid: sid } });

                    await D_answer.update(
                        { answer: '本帳號已刪除 , 此發言無效 !', easy: '' },
                        { where: { sid: sid } }
                    );

                    // 刪除辦公室成員
                    await My_office.destroy({ where: { sid: sid } });

                    // 記錄成功日誌
                    await logUpload('success',
                        `\n刪除辦公室成員 SID:${sid} 用戶名:${targetUser.username}成功!\n${FENGE_LINE}`,
                        `adminOffice.js->adminAllOffice`, username);

                    res.redirect('/admin/alloffice/');

                } catch (deleteError) {
                    console.error('刪除操作失敗:', deleteError);
                    await logUpload('error',
                        `\n刪除辦公室成員 SID:${sid} 失敗: ${deleteError.message}\n${FENGE_LINE}`,
                        `adminOffice.js->adminAllOffice`, username);
                    renderError(res, "刪除操作失敗!", "/admin/alloffice/");
                }
                break;

            case 'dela':
                // 第二重保護：處理前端已經修改的刪除鏈接
                await logUpload('warning',
                    `\n通過前端保護阻止刪除自己 SID:${req.query.sid}\n${FENGE_LINE}`,
                    `adminOffice.js->adminAllOffice`, username);
                renderError(res, "自己無法刪除自己 !", "/admin/alloffice/");
                break;

            default:
                const offset = (page - 1) * ITEMS_PER_PAGE;
                const offices = await My_office.findAll({
                    order: ['sid'],
                    limit: ITEMS_PER_PAGE,
                    offset: offset
                });

                const totalOffices = await My_office.count();
                const totalPages = Math.ceil(totalOffices / ITEMS_PER_PAGE);

                renderAdminPage(req, res, `alloffice`, {
                    offices: offices,
                    length: offices.length,
                    currentPage: page,
                    totalPages: totalPages,
                    a: currentUserSid
                });
                break;
        }
    } catch (err) {
        console.error('adminAllOffice Error:', err);
        await logUpload('error',
            `\nadminAllOffice 全局錯誤: ${err.message}\n${'='.repeat(56)}`,
            `adminOffice.js->adminAllOffice`, req.session.username || 'unknown');
        res.redirect('/admin/error/');
    }
};

exports.adminUpdOffice = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const sid = req.params.sid;
        const offices = await My_office.findAll({ where: { sid: sid } });

        if (offices.length) {
            renderAdminPage(req, res, `updoffice`, {
                offices: offices[0],
                username: username,
                length: '',
                srcHead: srcHead
            });
        } else {
            res.redirect('/admin/error/');
        }
    } catch (err) {
        console.error('adminUpdOffice Error:', err);
        res.redirect('/admin/error/');
    }
};

exports.doadminUpdOffice = async function (req, res) {
    try {
        const sid = req.params.sid;
        const { username, usernamel, password, jub, age, sex } = req.body;
        const adminUsername = req.session.username; // 重命名避免衝突
        const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
        const updatedAt = formatDateTime(oDate);

        await handleFileUpload(req, res, async (src) => {
            if (!username || !usernamel || !age || !sex) {
                renderError(res, "有空值 !", "javascript:history.back()");
                return;
            }

            await My_office.findOne({ where: { sid: sid } }).then(async (office) => {
                await D_question.update({ src: src }, { where: { sid: sid } });
                await office.update({ username, usernamel, password, jub, age, sex, src, updatedAt });
            });

            const fenge = '='.repeat(56);
            // 添加更新日誌記錄
            await logUpload('success', `\n更新OFFICE SID:${sid}成功!\n${fenge}`, `adminOffice.js->doadminUpdOffice`, adminUsername);

            res.redirect('/admin/alloffice/');
        });
    } catch (err) {
        console.error('doadminUpdOffice Error:', err);
        res.redirect('/admin/error/');
    }
};

//----------------------- Family Management
exports.adminMyFamily = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        switch (req.query.act) {
            case 'del':
                const sid = req.query.sid;
                if ((await My_home.findAll({ where: { sid: sid } })).length === 1) {
                    await My_home.destroy({ where: { sid: sid } })
                        .catch(err => console.log(err))
                        .finally(() => res.redirect('/admin/myfamily/'));
                } else {
                    res.redirect('/admin/error/');
                }
                const fenge = '='.repeat(56);
                // 更新成功後再記錄日誌
                await logUpload('success', `\n刪除SID:${sid}成功!\n${fenge}`, `adminOffice.js->adminMyFamily`, username);
                break;
            default:
                const homes = await My_home.findAll({ order: ['sid'] });
                renderAdminPage(req, res, `allfamily`, {
                    homes: homes,
                    username: username,
                    length: homes.length,
                    srcHead: srcHead
                });
                break;
        }
    } catch (err) {
        console.error('adminMyFamily Error:', err);
        res.redirect('/admin/error/');
    }
};

exports.adminUpdMyFamily = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const sid = req.params.sid;
        const homes = await My_home.findAll({ where: { sid: sid } });

        if (homes.length) {
            renderAdminPage(req, res, `updmyfamily`, {
                homes: homes[0],
                username: username,
                length: '',
                srcHead: srcHead
            });
        } else {
            res.redirect('/admin/error/');
        }
    } catch (err) {
        console.error('adminUpdMyFamily Error:', err);
        res.redirect('/admin/error/');
    }
};

exports.doadminUpdMyFamily = async function (req, res) {
    try {
        const sid = req.params.sid;
        const { name, age, sex } = req.body;
        const username = req.session.username;
        const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
        const updatedAt = formatDateTime(oDate);

        if (!sid || !name || !age || !sex) {
            renderError(res, "有空值 !", "javascript:history.back()");
            return;
        }

        await My_home.findOne({ where: { sid: sid } }).then(async(home) => {
            await home.update({ name, age, sex, updatedAt });
            const fenge = '='.repeat(56);
            // 添加更新日誌記錄
            await logUpload('success', `\n更新FAMILY SID:${home.sid}成功!\n${fenge}`,
                `adminOffice.js->doadminUpdMyFamily`, username);
        });
        
        res.redirect('/admin/myfamily/');
    } catch (err) {
        console.error('doadminUpdMyFamily Error:', err);
        res.redirect('/admin/error/');
    }
};