// routes/adminNews.js
// admin (practices, menu)

const multer = require('multer');
const fs = require('fs');
const pathLib = require('path');
const My_menu = require('../../db/my_menu');
const My_practices = require('../../db/my_practices');
const {
    formatDateTime,
    generateTimestamp,
    getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數
const {
    renderAdminPage,
    renderError
} = require("../../middleware/renderHelper"); // 導入渲染工具函數
const { logUpload } = require("../../utils/logger");

// 刪除這行：const oDate = new getTaipeiTime();
const ITEMS_PER_PAGE = 5; // 每頁顯示的用戶數量

const uploadq = multer({ dest: pathLib.join(__dirname, '../../public/uploads') });

// Helper function to handle file upload - 改進版
async function handleFileUpload(req, res, callback) {
    if (!req.files[0]) {
        renderError(res, "無檔案 , 即將回到修改頁面 !", "javascript:history.back()");
        return;
    }

    const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
    const updatedAt = generateTimestamp(oDate); // 格式化時間

    // 改進的文件命名方式：practices_時間戳_原始文件名.擴展名
    const originalName = req.files[0].originalname;
    const fileExtension = pathLib.extname(originalName); // 獲取文件擴展名
    const fileNameWithoutExt = pathLib.basename(originalName, fileExtension); // 獲取不含擴展名的文件名

    // 創建新的文件名：practices_時間戳_原始文件名.擴展名
    const newFileName = `practices_${updatedAt}_${fileNameWithoutExt}${fileExtension}`;
    const oldpath = req.files[0].path;
    const newpath = './public/uploads/' + newFileName;
    const src = newFileName;

    // 使用 fs.rename() 方法進行文件重命名
    fs.rename(oldpath, newpath, async (err) => {
        if (err) {
            console.error('❌ 文件重命名失敗:', err);
            renderError(res, "傳送失敗 !", "/upload/");
            return;
        }
        await callback(src);
    });
}
//----------------------- Menu Management
exports.adminAllMenu = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const page = parseInt(req.query.page) || 1; // 獲取當前頁碼，默認為第一頁
        const limit = 10; // 每頁顯示的項目數
        const offset = (page - 1) * limit; // 計算偏移量

        switch (req.query.act) {
            case 'del':
                const no = req.query.no;
                const menus = await My_menu.findAll({ where: { no: no } });
                if (menus.length === 1) {
                    await My_menu.destroy({ where: { no: no } })
                        .catch(err => console.log(err))
                        .finally(() => res.redirect('/admin/allmenu/'));
                } else {
                    res.redirect('/admin/error/');
                }
                const fenge = '='.repeat(56);
                // 更新成功後再記錄日誌
                await logUpload('success', `\n刪除MENU:${menus[0].menuName}成功!\n${fenge}`,
                    `adminPractices.js->adminAllMenu`, username);
                break;
            default:
                const { count, rows } = await My_menu.findAndCountAll({
                    order: ['createdAt'],
                    limit: limit,
                    offset: offset
                });
                const totalPages = Math.ceil(count / limit); // 計算總頁數
                renderAdminPage(req, res, `allmenu`, {
                    menus: rows,
                    username: username,
                    length: rows.length,
                    currentPage: page,
                    totalPages: totalPages,
                    srcHead: srcHead
                });
                break;
        }
    } catch (error) {
        console.error('Error:', error);
        res.redirect('/admin/error/');
    }
};

exports.adminUpdMenu = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const no = req.params.no;
        const menus = await My_menu.findAll({ where: { no: no } });

        if (menus.length) {
            renderAdminPage(req, res, `updmenu`, {
                menus: menus[0],
                username: username,
                length: '',
                srcHead: srcHead
            });
        } else {
            res.redirect('/admin/error/');
        }
    } catch (error) {
        console.error('Error:', error);
        res.redirect('/admin/error/');
    }
};

exports.doadminUpdMenu = async function (req, res) {
    try {
        const no = req.params.no;
        const { menuName, hrefName } = req.body;
        const username = req.session.username; // 添加這行
        const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
        const updatedAt = formatDateTime(oDate);

        if (!menuName || !hrefName) {
            renderError(res, "有空值 !", "javascript:history.back()");
            return;
        }

        await My_menu.findOne({ where: { no: no } }).then(async(menu) => {
            await menu.update({ menuName, hrefName, updatedAt });
            const fenge = '='.repeat(56);
            // 添加更新日誌記錄
            await logUpload('success', `\n更新MENU:${menu.menuName}成功!\n${fenge}`,
                `adminPractices.js->doadminUpdMenu`, username);
        });        

        res.redirect('/admin/allmenu/');
    } catch (error) {
        console.error('Error:', error);
        res.redirect('/admin/error/');
    }
};

//----------------------- Practices Management
exports.adminAllPractices = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        switch (req.query.act) {
            case 'del':
                const no = req.query.no;
                const practices_a = await My_practices.findAll({ where: { no: no } });
                if (practices_a.length === 1) {
                    await My_practices.destroy({ where: { no: no } })
                        .catch(err => console.log(err))
                        .finally(() => res.redirect('/admin/allpractices/'));
                } else {
                    res.redirect('/admin/error/');
                }
                const fenge = '='.repeat(56);
                // 更新成功後再記錄日誌
                await logUpload('success', `\n刪除PRACTICE:${practices_a[0].jub}成功!\n${fenge}`,
                    `adminPractices.js->adminAllPractices`, username);
                break;
            default:
                const practices = await My_practices.findAll({ order: ['createdAt'] });
                renderAdminPage(req, res, `allpractices`, {
                    practices: practices,
                    username: username,
                    length: practices.length,
                    srcHead: srcHead
                });
                break;
        }
    } catch (error) {
        console.error('Error:', error);
        res.redirect('/admin/error/');
    }
};

exports.adminUpdPractices = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const no = req.params.no;
        const practices = await My_practices.findAll({ where: { no: no } });

        if (practices.length) {
            renderAdminPage(req, res, `updpractices`, {
                practices: practices[0],
                username: username,
                length: '',
                srcHead: srcHead
            });
        } else {
            res.redirect('/admin/error/');
        }
    } catch (error) {
        console.error('Error:', error);
        res.redirect('/admin/error/');
    }
};

exports.doadminUpdPractices = async function (req, res) {
    try {
        const no = req.params.no;
        const { jub } = req.body;
        const username = req.session.username; // 添加這行
        const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
        const updatedAt = formatDateTime(oDate);

        await handleFileUpload(req, res, async (src) => {
            if (!src || !jub) {
                renderError(res, "有空值 !", "javascript:history.back()");
                return;
            }
            await My_practices.findOne({ where: { no: no } }).then(async(practice) => {
                await practice.update({ src, jub, updatedAt });
                const fenge = '='.repeat(56);
                // 添加更新日誌記錄
                await logUpload('success', `\n更新PRACTICE:${practice.jub}成功!\n${fenge}`,
                    `adminPractices.js->doadminUpdPractices`, username);
            });            

            res.redirect('/admin/allpractices/');
        });
    } catch (error) {
        console.error('Error:', error);
        res.redirect('/admin/error/');
    }
};