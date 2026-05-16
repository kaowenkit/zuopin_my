// api/admin.js - 後台管理專用入口

require(`dotenv`).config();

const express = require("express");
const app = express();
const cookieParser = require(`cookie-parser`);
const session = require("express-session");
const path = require(`path`);
const multer = require(`multer`);
const bodyParser = require(`body-parser`);
const consolidate = require(`consolidate`);

// 引入數據庫配置
const { sequelize } = require(`../config/database`);
const { syncDatabase } = require(`../utils/databaseHelper`);

// 引入後台路由模塊
const allMyAdminDiscuss   = require(`../routes/admin/adminDiscuss`);
const allMyAdminMindiao   = require(`../routes/admin/adminMindiao`);
const allMyAdminNews      = require(`../routes/admin/adminNews`);
const allMyAdminOffice    = require(`../routes/admin/adminOffice`);
const allMyAdminPractices = require(`../routes/admin/adminPractices`);
const allMyAdminUser      = require(`../routes/admin/adminUser`);
const allMyAdmin          = require(`../routes/admin/adminPage`);

// 引入中間件
const { checkLogin, checkAdmin } = require(`../middleware/auth`);
const { errorHandler, notFoundHandler } = require(`../middleware/errorHandler`);

// 配置中間件
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(session({
    secret: process.env.SESSION_SECRET || `my_data`,
    cookie: { maxAge: 999999900 },
    resave: false,
    saveUninitialized: true
}));
app.use(`/static`, express.static(path.join(__dirname, `../public`)));

// 配置模板引擎
app.set("views", path.join(__dirname, "../views"));
app.set("view engine", "ejs");
app.engine("ejs", consolidate.ejs);

// 文件上傳配置
const multerObj = multer({
    dest: './public/uploads/',
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});
app.use(multerObj.any());

// 數據庫連接狀態中間件
app.use(async (req, res, next) => {
    try {
        await sequelize.authenticate();
        req.dbStatus = `connected`;
    } catch (error) {
        req.dbStatus = `disconnected`;
        console.error(`數據庫連接失敗:`, error.message);
    }
    next();
});

// 數據庫狀態檢查路由
app.get(`/db-status`, async (req, res) => {
    try {
        await sequelize.authenticate();
        const [results] = await sequelize.query(`SELECT NOW() as current_time`);
        res.json({
            status: `connected`,
            database: sequelize.config.database,
            host: sequelize.config.host,
            current_time: results[0].current_time,
            message: 'MySQL 數據庫連接成功'
        });
    } catch (error) {
        res.status(500).json({
            status: `disconnected`,
            error: error.message,
            message: 'MySQL 數據庫連接失敗'
        });
    }
});

// 管理員路由配置
const adminRouter = express.Router();

// 需要管理員權限的路由
adminRouter.use(checkLogin, checkAdmin);

adminRouter.get (`/`                    , allMyAdminUser.adminIndex);
adminRouter.get (`/index/`              , allMyAdminUser.adminIndex);
adminRouter.get (`/allmenu/`            , allMyAdminPractices.adminAllMenu);
adminRouter.get (`/updmenu/:no`         , allMyAdminPractices.adminUpdMenu);
adminRouter.post(`/updmenu/:no`         , allMyAdminPractices.doadminUpdMenu);
adminRouter.get (`/alluser/`            , allMyAdminUser.adminAllUser);
adminRouter.get (`/upduser/:sid`        , allMyAdminUser.adminUpdUser);
adminRouter.post(`/upduser/:sid`        , allMyAdminUser.doadminUpdUser);
adminRouter.get (`/myfamily/`           , allMyAdminOffice.adminMyFamily);
adminRouter.get (`/updmyfamily/:sid`    , allMyAdminOffice.adminUpdMyFamily);
adminRouter.post(`/updmyfamily/:sid`    , allMyAdminOffice.doadminUpdMyFamily);
adminRouter.get (`/question/`           , allMyAdminDiscuss.adminQuestion);
adminRouter.get (`/updquestion/:no_q`   , allMyAdminDiscuss.adminUpdQuestion);
adminRouter.post(`/updquestion/:no_q`   , allMyAdminDiscuss.doadminUpdQuestion);
adminRouter.get (`/answer/`             , allMyAdminDiscuss.adminAnswer);
adminRouter.get (`/updanswer/:no_a`     , allMyAdminDiscuss.adminUpdAnswer);
adminRouter.post(`/updanswer/:no_a`     , allMyAdminDiscuss.doadminUpdAnswer);
adminRouter.get (`/alloffice/`          , allMyAdminOffice.adminAllOffice);
adminRouter.get (`/updoffice/:sid`      , allMyAdminOffice.adminUpdOffice);
adminRouter.post(`/updoffice/:sid`      , allMyAdminOffice.doadminUpdOffice);
adminRouter.get (`/allnews/`            , allMyAdminNews.adminAllNews);
adminRouter.get (`/updnews/:no`         , allMyAdminNews.adminUpdNews);
adminRouter.post(`/updnews/:no`         , allMyAdminNews.doadminUpdNews);
adminRouter.get(`/allpractices/`        , allMyAdminPractices.adminAllPractices);
adminRouter.get(`/updpractices/:no`     , allMyAdminPractices.adminUpdPractices);
adminRouter.post(`/updpractices/:no`    , allMyAdminPractices.doadminUpdPractices);
adminRouter.get (`/button/`             , allMyAdmin.adminButton);
adminRouter.get (`/grid/`               , allMyAdmin.adminGrid);
adminRouter.get (`/typography/`         , allMyAdmin.adminTypography);
adminRouter.get (`/form/`               , allMyAdmin.adminForm);
adminRouter.get (`/chart/`              , allMyAdmin.adminChart);
adminRouter.get (`/table/`              , allMyAdmin.adminTable);
adminRouter.get (`/icon-themify/`       , allMyAdmin.adminIconThemify);
adminRouter.get (`/wenkit/`             , allMyAdmin.adminwenKit);
adminRouter.get (`/light-box/`          , allMyAdmin.adminLightBox);
// 民調 mindiao
adminRouter.get (`/allmindiao/`         , allMyAdminMindiao.showMindiao);
adminRouter.get (`/updmindiao/:id`      , allMyAdminMindiao.showUpdMindiao);
adminRouter.post(`/updMindiao/:id`      , allMyAdminMindiao.doUpdMindiao);
adminRouter.get (`/addmindiao/`         , allMyAdminMindiao.showAddMindiao);
adminRouter.post(`/addMindiao/`         , allMyAdminMindiao.doAddMindiao);
adminRouter.get (`/delMindiao/:id`      , allMyAdminMindiao.doDelMindiao);

// 後台登錄路由
app.get (`/admin/login/`  , allMyAdminUser.getAdminLogin);
app.post(`/admin/login/`  , allMyAdminUser.postAdminLogin);
app.use (`/admin/`        , adminRouter);

// 登出功能
app.get(`/logout/`, (req, res) => {
    req.session.destroy();
    res.redirect(`/login/`);
});

// 錯誤處理
app.use(notFoundHandler);
app.use(errorHandler);

// 啟動伺服器
async function startServer() {
    try {
        console.log(`🔌 正在連接 MySQL 數據庫...`);
        await sequelize.authenticate();
        console.log(`✅ MySQL 數據庫連接成功`);

        const [results] = await sequelize.query(`SELECT DATABASE() as db, USER() as user, NOW() as time`);
        console.log(`📊 數據庫信息:數據庫: ${results[0].db}`);
        console.log(`   用戶: ${results[0].user}`);

        console.log(`🔄 正在同步數據庫表結構...`);
        await syncDatabase();
        console.log(`✅ 數據庫表結構同步完成 !`);
        console.log(`=`.repeat(50));
        console.log(`🚀 正在啟動後台管理系統...`);
        const PORT = process.env.ADMIN_PORT || 3002;
        app.listen(PORT, () => {
            console.log(`🚀 後台管理系統啟動成功 !`);
            console.log(`📍 管理後台: http://127.0.0.1:${PORT}/admin`);
            console.log(`📡 數據庫狀態檢查: http://127.0.0.1:${PORT}/db-status`);
            console.log(`=`.repeat(50));
        });

    } catch (error) {
        console.error(`❌ 後台系統啟動失敗:`, error.message);
        process.exit(1);
    }
}

startServer();

module.exports = app;