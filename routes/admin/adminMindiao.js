// routes/adminMindiao.js
// admin ( mindiao )

const fs = require('fs');
const pathLib = require('path');
const My_mindiao = require('../../db/my_mindiao'); // 修正導入方式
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

exports.showMindiao = async (req, res) => {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const mindiaos = await My_mindiao.findAll({ order: [['id', 'DESC']] }); // 取得所有民調資料

        renderAdminPage(req, res, `allmindiao`, {
            data: mindiaos,
            username: username,
            length: mindiaos.length, // 修正：傳入實際長度
            srcHead: srcHead
        });
    } catch (error) {
        console.error('獲取民調數據失敗:', error);
        renderError(res, '獲取民調數據失敗', '/admin/mindiao');
    }
};

exports.showUpdMindiao = async (req, res) => {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const id = req.params.id;

        // 修正查詢語法
        const mindiao = await My_mindiao.findOne({ where: { id: id } });

        if (!mindiao) {
            return renderError(res, '找不到該民調數據', '/admin/allmindiao/');
        }

        renderAdminPage(req, res, `updmindiao`, {
            mindiao: mindiao, // 改為單數，因為是單筆資料
            username: username,
            srcHead: srcHead
        });
    } catch (error) {
        console.error('獲取民調數據失敗:', error);
        renderError(res, '獲取民調數據失敗', '/admin/allmindiao/');
    }
};

exports.doUpdMindiao = async (req, res) => {
    try {
        const id = req.params.id; // 從 URL 參數獲取 id
        const username = req.session.username;

        // 先檢查資料是否存在
        const existingMindiao = await My_mindiao.findOne({ where: { id: id } });
        if (!existingMindiao) {
            return renderError(res, '找不到要修改的民調數據', '/admin/allmindiao/');
        }

        const {
            chart_name,
            jan_value,
            feb_value,
            mar_value,
            apr_value,
            may_value,
            jun_value,
            jul_value,
            aug_value,
            sep_value,
            oct_value,
            nov_value,
            dec_value
        } = req.body;

        // 使用 Sequelize 的 update 方法
        await My_mindiao.update({
            chart_name,
            jan_value: parseInt(jan_value) || 0,
            feb_value: parseInt(feb_value) || 0,
            mar_value: parseInt(mar_value) || 0,
            apr_value: parseInt(apr_value) || 0,
            may_value: parseInt(may_value) || 0,
            jun_value: parseInt(jun_value) || 0,
            jul_value: parseInt(jul_value) || 0,
            aug_value: parseInt(aug_value) || 0,
            sep_value: parseInt(sep_value) || 0,
            oct_value: parseInt(oct_value) || 0,
            nov_value: parseInt(nov_value) || 0,
            dec_value: parseInt(dec_value) || 0,
            updated_at: new Date()
        }, {
            where: { id: id }
        });

        const fenge = '='.repeat(56);
        // 記錄更新日誌
        await logUpload('success', `\n更新民調 ID:${id} 名稱:${chart_name} 成功!\n${fenge}`,
            `adminMindiao.js->doUpdMindiao`, username);

        renderError(res, '更新成功!', '/admin/allmindiao/');
    } catch (error) {
        console.error('修改民調失敗:', error);
        renderError(res, '修改民調失敗', '/admin/allmindiao/');
    }
};
exports.showAddMindiao = async (req, res) => {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';

        renderAdminPage(req, res, `addmindiao`, {
            username: username,
            srcHead: srcHead
        });
    } catch (error) {
        console.error('顯示新增民調頁面失敗:', error);
        renderError(res, '顯示新增民調頁面失敗', '/admin/allmindiao/');
    }
};

exports.doAddMindiao = async (req, res) => {
    try {
        const username = req.session.username;

        const {
            chart_name,
            jan_value,
            feb_value,
            mar_value,
            apr_value,
            may_value,
            jun_value,
            jul_value,
            aug_value,
            sep_value,
            oct_value,
            nov_value,
            dec_value
        } = req.body;

        // 驗證必填字段
        if (!chart_name) {
            renderError(res, '圖表名稱不能為空!', 'javascript:history.back()');
            return;
        }

        // 使用 Sequelize 的 create 方法新增數據
        await My_mindiao.create({
            chart_name,
            jan_value: parseInt(jan_value) || 0,
            feb_value: parseInt(feb_value) || 0,
            mar_value: parseInt(mar_value) || 0,
            apr_value: parseInt(apr_value) || 0,
            may_value: parseInt(may_value) || 0,
            jun_value: parseInt(jun_value) || 0,
            jul_value: parseInt(jul_value) || 0,
            aug_value: parseInt(aug_value) || 0,
            sep_value: parseInt(sep_value) || 0,
            oct_value: parseInt(oct_value) || 0,
            nov_value: parseInt(nov_value) || 0,
            dec_value: parseInt(dec_value) || 0,
            created_at: new Date(),
            updated_at: new Date()
        });

        // 記錄成功日誌
        const fenge = '='.repeat(56);
        await logUpload('success', `\n新增民調 名稱:${chart_name} 成功!\n${fenge}`,
            `adminMindiao.js->doAddMindiao`, username);

        // 重定向到民調列表頁面
        res.redirect('/admin/allmindiao/');

    } catch (error) {
        console.error('新增民調失敗:', error);

        // 記錄錯誤日誌
        const fenge = '='.repeat(56);
        await logUpload('error', `\n新增民調失敗: ${error.message}\n${fenge}`,
            `adminMindiao.js->doAddMindiao`, req.session.username || 'unknown');

        renderError(res, '新增民調失敗', '/admin/allmindiao/');
    }
};

exports.doDelMindiao = async (req, res) => {
    try {
        const id = req.params.id;
        const username = req.session.username; // 記錄操作者名稱

        // 使用 Sequelize 的 destroy 方法刪除數據
        const { chart_name } = await My_mindiao.findOne({ where: { id: id } });
        await My_mindiao.destroy({
            where: { id: id }
        });

        // 記錄成功日誌
        const fenge = '='.repeat(56);
        await logUpload('success', `\n刪除民調 名稱:${chart_name} 成功!\n${fenge}`,
            `adminMindiao.js->doDelMindiao`, req.session.username || 'unknown');

        // 重定向到民調列表頁面
        renderError(res, '刪除成功!', '/admin/allmindiao/');
    } catch (error) {
        console.error('刪除民調失敗:', error);

        // 記錄錯誤日誌
        const fenge = '='.repeat(56);
        await logUpload('error', `\n刪除民調失敗: ${error.message}\n${fenge}`,
            `adminMindiao.js->doDelMindiao`, req.session.username || 'unknown');
        renderError(res, '刪除民調失敗', '/admin/allmindiao/');
    }
}