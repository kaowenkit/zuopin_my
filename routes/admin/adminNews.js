// routes/adminNews.js
// admin (news)

const multer = require('multer');
const fs = require('fs');
const pathLib = require('path');
const My_news = require('../../db/my_news');
const {
    formatDateTime,
    generateTimestamp,
    getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數
const {
    renderAdminPage,
    renderError
} = require("../../middleware/renderHelper");
const { logUpload } = require("../../utils/logger");

// 刪除這行：const oDate = new getTaipeiTime();
const ITEMS_PER_PAGE = 5; // 每頁顯示的用戶數量

const uploadq = multer({ dest: pathLib.join(__dirname, '../../public/uploads') });

// 改进的handleFileUpload函数
async function handleFileUpload(req, res, callback) {
    if (!req.files[0]) {
        // 不再直接返回错误，让调用方决定是否必须上传文件
        return callback(null);
    }

    const oDate = getTaipeiTime();
    const updatedAt = generateTimestamp(oDate);
    const originalName = req.files[0].originalname;
    const fileExtension = pathLib.extname(originalName);
    const fileNameWithoutExt = pathLib.basename(originalName, fileExtension);
    const newFileName = `news_${updatedAt}_${fileNameWithoutExt}${fileExtension}`;
    const oldpath = req.files[0].path;
    const newpath = './public/uploads/' + newFileName;
    const src = newFileName;

    return new Promise((resolve, reject) => {
        fs.rename(oldpath, newpath, async (err) => {
            if (err) {
                renderError(res, "檔案上傳失敗 !", "/upload/");
                reject(err);
                return;
            }
            await callback(src);
            resolve(src);
        });
    });
}
// 添加输入验证函数
function validateNewsInput(title, editor, story) {
    const errors = [];

    if (!title || title.trim().length === 0) {
        errors.push("標題不能為空");
    }

    if (!editor || editor.trim().length === 0) {
        errors.push("編輯者不能為空");
    }

    if (!story || story.trim().length === 0) {
        errors.push("內容不能為空");
    }

    if (title && title.length > 100) {
        errors.push("標題長度不能超過100個字符");
    }

    return errors;
}



//----------------------- News Management
exports.adminAllNews = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';

        switch (req.query.act) {
            // 改进的adminAllNews删除逻辑
            case 'del':
                const no = req.query.no;
                try {
                    const news_a = await My_news.findAll({ where: { no: no } });
                    if (news_a.length === 1) {
                        await My_news.destroy({ where: { no: no } });
                        const fenge = '='.repeat(56);
                        await logUpload('success', `\n刪除NEWS:${news_a[0].title}成功!\n${fenge}`,
                            `adminNews.js->adminAllNews`, username);
                        res.redirect('/admin/allnews/');
                    } else {
                        renderError(res, "找不到要刪除的新聞!", "/admin/allnews/");
                    }
                } catch (err) {
                    console.error('刪除新聞錯誤:', err);
                    renderError(res, "刪除新聞時發生錯誤!", "javascript:history.back()");
                }
                break;
            default:
                const news = await My_news.findAll({ order: [['createdAt', 'DESC']] });
                renderAdminPage(req, res, `allnews`, {
                    news: news,
                    username: username,
                    length: news.length,
                    srcHead: srcHead
                });
                break;
        }
    } catch (error) {
        console.error(error);
        res.redirect('/admin/error/');
    }
};

exports.adminUpdNews = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const no = req.params.no;
        const news = await My_news.findAll({ where: { no: no } });

        if (news.length) {
            renderAdminPage(req, res, `updnews`, {
                news: news[0],
                username: username,
                length: '',
                srcHead: srcHead
            });
        } else {
            res.redirect('/admin/error/');
        }
    } catch (error) {
        console.error(error);
        res.redirect('/admin/error/');
    }
};

exports.doadminUpdNews = async function (req, res) {
    try {
        const no = req.params.no;
        const { sid, title, editor, story } = req.body;
        const username = req.session.username;
        const oDate = getTaipeiTime();
        const updatedAt = formatDateTime(oDate);

        // 检查必填字段
        if (!editor || !title || !story) {
            renderError(res, "有空值 !", "javascript:history.back()");
            return;
        }
        // 在doadminUpdNews中使用
        const validationErrors = validateNewsInput(title, editor, story);
        if (validationErrors.length > 0) {
            renderError(res, validationErrors.join(", "), "javascript:history.back()");
            return;
        }

        const easy = story.length >= 38 ? story.substr(0, 38) + '.....' : story;

        // 如果有上传文件，处理文件上传
        if (req.files && req.files[0]) {
            await handleFileUpload(req, res, async (src) => {
                await updateNews(no, { src, editor, title, updatedAt, story, easy }, username);
                res.redirect('/admin/allnews/');
            });
        } else {
            // 没有上传文件，只更新其他字段
            await updateNews(no, { editor, title, updatedAt, story, easy }, username);
            res.redirect('/admin/allnews/');
        }
    } catch (error) {
        console.error(error);
        res.redirect('/admin/error/');
    }
};

// 提取更新新闻的公共逻辑
async function updateNews(no, updateData, username) {
    const news = await My_news.findOne({ where: { no: no } });
    if (news) {
        await news.update(updateData);
        const fenge = '='.repeat(56);
        await logUpload('success', `\n更新NEWS:${news.title}成功!\n${fenge}`,
            `adminNews.js->doadminUpdNews`, username);
    }
}