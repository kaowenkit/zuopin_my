// routes/front/frontOffice.js
// front (office, family)

const {
    formatDateTime,
    generateTimestamp,
    getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數

// 使用统一的工具函數
const {
    renderPage,
    renderError
} = require('../../middleware/renderHelper');
const { validateUpload } = require('../../middleware/security');
const {
    My_office,
    My_home
} = require('../../db');
const { logUpload } = require("../../utils/logger");

// Add Office Page
exports.addOffice = async function (req, res) {
    try {
        const offices = await My_office.findAll({ order: ['sid'] });
        renderPage(req, res, 'addoffice', {
            offices,
            page: 'index'
        });
    } catch (error) {
        console.error('Add office page error:', error);
        renderError(res, '獲取辦公室資料失敗', '/addoffice/');
    }
};

// Add Office Action
exports.doaddOffice = async function (req, res) {
    try {
        const { sid, username, usernamel, password, age, sex } = req.body;
        const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
        const id = generateTimestamp(oDate);
        const updatedAt = formatDateTime(oDate);
        const createdAt = updatedAt;
        const jub = 'D';
        const src = '891.jpg';

        const Offices = await My_office.findAll({ where: { sid } });
        if (!sid || sid >= 1000000 || sid <= 99999 || !username || !usernamel || !password || !age || !sex || Offices.length === 1) {
            return renderError(res, '無法新增，請檢查輸入資料', '/addoffice/');
        }

        const json = { id, sid, username, usernamel, password, age, sex, jub, src, createdAt, updatedAt };
        await My_office.create(json, { logging: false });

        const fenge = '='.repeat(56);
        // 增加成功後再記錄日誌
        await logUpload('success', `\n增加辦公室成員:${sid},${username}成功!\n${fenge}`,
            `frontOffice.js->doaddOffice`, req.session.username);
        

        res.redirect("/lawyers/");
    } catch (error) {
        console.error('Add office action error:', error);
        renderError(res, '新增辦公室成員失敗', '/addoffice/');
    }
};

// Check Office SID
exports.checkaddofficesid = async function (req, res) {
    try {
        const sid = req.params.sid;
        const My_offices = await My_office.findAll({ where: { sid } });
        res.send({ result: My_offices.length }).end();
    } catch (error) {
        console.error('Check office SID error:', error);
        res.status(500).send("Internal Server Error");
    }
};

// Add Family Page
exports.addFamily = async function (req, res) {
    try {
        const homes = await My_home.findAll({ order: ['sid'] });
        renderPage(req, res, 'addmyfamily', {
            homes,
            page: 'index'
        });
    } catch (error) {
        console.error('Add family page error:', error);
        renderError(res, '獲取家庭資料失敗', '/addfamily/');
    }
};

// Add Family Action
exports.doaddFamily = async function (req, res) {
    try {
        const { sid, name, age, sex } = req.body;
        const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
        const id = generateTimestamp(oDate);
        const updatedAt = formatDateTime(oDate);
        const createdAt = updatedAt;

        const Families = await My_home.findAll({ where: { sid } });
        if (!sid || sid >= 1000000 || sid <= 99999 || !name || !age || !sex || Families.length === 1) {
            return renderError(res, '無法新增，請檢查輸入資料', '/addfamily/');
        }

        const json = { id, sid, name, age, sex, createdAt, updatedAt };
        await My_home.create(json, { logging: false });

        const fenge = '='.repeat(56);
        // 增加成功後再記錄日誌
        await logUpload('success', `\n增加家庭成員:${sid},${name}成功!\n${fenge}`,
            `frontOffice.js->doaddFamily`, req.session.username);

        res.redirect("/addfamily/");
    } catch (error) {
        console.error('Add family action error:', error);
        renderError(res, '新增家庭成員失敗', '/addfamily/');
    }
};

// Check Family SID
exports.checkaddfamilysid = async function (req, res) {
    try {
        const sid = req.params.sid;
        const My_homes = await My_home.findAll({ where: { sid } });
        res.send({ result: My_homes.length }).end();
    } catch (error) {
        console.error('Check family SID error:', error);
        res.status(500).send("Internal Server Error");
    }
};
