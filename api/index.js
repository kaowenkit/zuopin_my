// api/index.js - 完整應用入口（前後台統一）

if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const express = require("express");
const app = express();
const cookieParser = require(`cookie-parser`);
const session = require("express-session");
const path = require(`path`);
const multer = require(`multer`);
const bodyParser = require(`body-parser`);
const consolidate = require(`consolidate`);
const morgan = require('morgan');
app.use(morgan('short'));   // 格式簡潔，也可用 'combined'
// 引入數據庫配置
const { sequelize } = require(`../config/database`);
const { syncDatabase } = require(`../utils/databaseHelper`);

// 引入所有路由模塊
const allFrontDiscuss     = require(`../routes/front/frontDiscuss`);
const allFrontMindiao     = require(`../routes/front/frontMindiao`);
const allFrontNews        = require(`../routes/front/frontNews`);
const allFrontOffice      = require(`../routes/front/frontOffice`);
const allFrontUser        = require(`../routes/front/frontUser`);
// 引入後台路由模塊
const allMyAdminDiscuss   = require(`../routes/admin/adminDiscuss`);
const allMyAdminMindiao   = require(`../routes/admin/adminMindiao`);
const allMyAdminNews      = require(`../routes/admin/adminNews`);
const allMyAdminOffice    = require(`../routes/admin/adminOffice`);
const allMyAdminPractices = require(`../routes/admin/adminPractices`);
const allMyAdminUser      = require(`../routes/admin/adminUser`);
const allMyAdmin = require(`../routes/admin/adminPage`);

// 引入中間件
const {
    checkLogin,
    checkAdmin
} = require(`../middleware/auth`);
const {
    errorHandler,
    notFoundHandler
} = require(`../middleware/errorHandler`);
const {
    formatDateForDisplay,
    getTaipeiTime
} = require("./../middleware/editTime"); // 導入時間工具函數 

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

// 前台路由配置
app.get     (`/`                        , allFrontUser.index);
app.get     (`/index/`                  , allFrontUser.index);
app.get     (`/login/`                  , allFrontUser.getLogin);
app.post    (`/login/`                  , allFrontUser.postLogin);
app.get     (`/register/`               , allFrontUser.getRegister);
app.post    (`/register/`               , allFrontUser.postRegister);
app.propfind(`/addregister/:sid`        , allFrontUser.checkaddofficesid);
app.get     (`/singlepost/:no`          , allFrontNews.singlepost);
app.get     (`/post/`                   , allFrontNews.post);
app.get     (`/lawyers/`                , allFrontUser.lawyers);
app.get     (`/law/`                    , allFrontUser.law);
app.get     (`/demo_a/`                 , allFrontUser.demo_a);
app.get     (`/demo_b/`                 , allFrontUser.demo_b);
app.get     (`/import-logs/`            , allFrontUser.getImportLogs);
app.get     (`/upload/result/`          , allFrontUser.showUploadResult);
// 在 routes/front/frontUser.js 的路由配置中添加
app.get     ('/mindiao/'                , allFrontMindiao.showMindiao);
app.get     ('/api/chart-data/'         , allFrontMindiao.getChartData);

// 新聞子路由
const newsRouter = express.Router();
newsRouter.get (`/`                     , allFrontNews.news);
newsRouter.get (`/national/`            , allFrontNews.newsNational);
newsRouter.get (`/china/`               , allFrontNews.newsChina);
newsRouter.get (`/taiwan/`              , allFrontNews.newsTaiwan);
app.use(`/news/`, newsRouter);

// 實務子路由
const practicesRouter = express.Router();
practicesRouter.get (`/`                , allFrontNews.practices);
practicesRouter.get (`/agreement/`      , allFrontNews.practicesAgreement);
practicesRouter.get (`/marriage/`       , allFrontNews.practicesMarriage);
practicesRouter.get (`/divorce/`        , allFrontNews.practicesDivorce);
app.use(`/practices/`, practicesRouter);

// 關於我們子路由
const aboutRouter = express.Router();
aboutRouter.get (`/`                    , allFrontUser.about);
aboutRouter.get (`/contact/`            , allFrontUser.contact);
aboutRouter.post(`/contact/`            , allFrontUser.doContact);
app.use(`/about/`, aboutRouter);

// 討論區子路由
const discussRouter = express.Router();
discussRouter.get (`/question/`         , allFrontDiscuss.allQuestion);
discussRouter.post(`/question/`         , allFrontDiscuss.addQuestion);
discussRouter.get (`/answer/:no_q`      , allFrontDiscuss.allAnswer);
discussRouter.post(`/answer/:no_q`      , allFrontDiscuss.addAnswer);
discussRouter.get (`/del/:no_q/:no_a/`  , allFrontDiscuss.doDelAnswer);
app.use(`/discuss/`, discussRouter);
//AI
const aiRouter = require('../routes/front/ai');
app.use('/ai', aiRouter);

//  登出功能
app.get(`/logout/`, (req, res) => {
    req.session.destroy();
    res.redirect(`/login/`);
});

// 需要登錄才能訪問的路由
app.use(checkLogin);
app.get     (`/data/`                   , allFrontUser.data);
app.get     (`/upload/`                 , allFrontUser.upload);
app.post    (`/upload/`                 , allFrontUser.doUpload);
app.get     (`/adduser/`                , allFrontUser.addUser);
app.post    (`/adduser/`                , allFrontUser.doaddUser);
app.propfind(`/adduser/:sid`            , allFrontUser.checkaddusersid);
app.get     (`/addmenu/`                , allFrontNews.addMenu);
app.post    (`/addmenu/`                , allFrontNews.doaddMenu);
app.get     (`/addoffice/`              , allFrontOffice.addOffice);
app.post    (`/addoffice/`              , allFrontOffice.doaddOffice);
app.propfind(`/addoffice/:sid`          , allFrontOffice.checkaddofficesid);
app.get     (`/addfamily/`              , allFrontOffice.addFamily);
app.post    (`/addfamily/`              , allFrontOffice.doaddFamily);
app.propfind(`/addfamily/:sid`          , allFrontOffice.checkaddfamilysid);
app.get     (`/addnews/`                , allFrontNews.addNews);
app.post    (`/addnews/`                , allFrontNews.doaddNews);
app.get     (`/addpractices/`           , allFrontNews.addPractices);
app.post    (`/addpractices/`           , allFrontNews.doaddPractices);

// 管理員路由配置
const adminRouter = express.Router();
adminRouter.use(checkAdmin);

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
adminRouter.get (`/allpractices/`       , allMyAdminPractices.adminAllPractices);
adminRouter.get (`/updpractices/:no`    , allMyAdminPractices.adminUpdPractices);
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

adminRouter.post('/batch-delete'        , allMyAdminUser.adminBatchDelete);
adminRouter.get ('/batch-update'        , allMyAdminUser.adminBatchUpdateIndependent);

app.use(`/admin/`, checkLogin, adminRouter);

// 錯誤處理
app.use(notFoundHandler);
app.use(errorHandler);

// 啟動伺服器
async function startServer() {
    try {
        await sequelize.authenticate();
        console.log(`✅ MySQL 數據庫連接成功 !`);
        const [results] = await sequelize.query(`SELECT DATABASE() as db, USER() as user, NOW() as time`);
        console.log(`📊 數據庫信息:`);
        console.log(`   數據庫: ${results[0].db}`);
        console.log(`   用戶: ${results[0].user}`);
        await syncDatabase();
        console.log(`✅ 數據庫表結構同步完成!`);

        const PORT = process.env.PORT || 3001;
        app.listen(PORT, () => {
            const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
            const Time = formatDateForDisplay(oDate);
            console.log(`🚀 完整應用啟動成功,very good !` + Time );
            console.log(`📍 前台網站: http://127.0.0.1:${PORT}/`);
            console.log(`📍 管理後台: http://127.0.0.1:${PORT}/admin/`);
            console.log(`📡 數據庫狀態檢查: http://127.0.0.1:${PORT}/db-status/`);
            console.log(`=`.repeat(50));
        });

    } catch (error) {
        console.error(`❌ 應用啟動失敗:`, error.message);
        process.exit(1);
    }
}

startServer();

module.exports = app;