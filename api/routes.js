// api/routes.js - 前台用户專用入口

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

//  引入所有路由模塊
const allFrontDiscuss     = require(`../routes/front/frontDiscuss`);
const allFrontMindiao     = require(`../routes/front/frontMindiao`);
const allFrontNews        = require(`../routes/front/frontNews`);
const allFrontOffice      = require(`../routes/front/frontOffice`);
const allFrontUser        = require(`../routes/front/frontUser`);

// 引入中間件
const { checkLogin } = require(`../middleware/auth`);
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
// 在 routes/front/frontMindiao.js 的路由配置中添加
app.get     ('/mindiao/'                , allFrontMindiao.showMindiao);
app.get     ('/api/chart-data/'         , allFrontMindiao.getChartData);

// 新聞子路由
const newsRouter = express.Router();
newsRouter.get (`/`                     , allFrontNews.index);
newsRouter.get (`/national/`            , allFrontNews.national);
newsRouter.get (`/china/`               , allFrontNews.china);
newsRouter.get (`/taiwan/`              , allFrontNews.taiwan);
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

// 登出功能
app.get(`/logout/`, (req, res) => {
    req.session.destroy();
    res.redirect(`/login/`);
});

// 需要登錄才能訪問的路由
app.use(checkLogin);
app.get     (`/data/`                    , allFrontUser.data);
app.get     (`/about/upload/`            , allFrontUser.upload);
app.post    (`/about/upload/`            , allFrontUser.doUpload);
app.get     (`/adduser/`                 , allFrontUser.addUser);
app.post    (`/adduser/`                 , allFrontUser.doaddUser);
app.propfind(`/adduser/:sid`             , allFrontUser.checkaddusersid);
app.get     (`/addmenu/`                 , allFrontNews.addMenu);
app.post    (`/addmenu/`                 , allFrontNews.doaddMenu);
app.get     (`/addoffice/`               , allFrontOffice.addOffice);
app.post    (`/addoffice/`               , allFrontOffice.doaddOffice);
app.propfind(`/addoffice/:sid`           , allFrontOffice.checkaddofficesid);
app.get     (`/addfamily/`               , allFrontOffice.addFamily);
app.post    (`/addfamily/`               , allFrontOffice.doaddFamily);
app.propfind(`/addfamily/:sid`           , allFrontOffice.checkaddfamilysid);
app.get     (`/addnews/`                 , allFrontNews.addNews);
app.post    (`/addnews/`                 , allFrontNews.doaddNews);
app.get     (`/addpractices/`            , allFrontNews.addPractices);
app.post    (`/addpractices/`            , allFrontNews.doaddPractices);

// 錯誤處理
app.use(notFoundHandler);
app.use(errorHandler);

// 啟動伺服器
async function startServer() {
    try {
        console.log(`🔌 正在連接 MySQL 數據庫...`);
        await sequelize.authenticate();
        console.log(`✅ MySQL 數據庫連接成功`);

        const PORT = process.env.FRONTEND_PORT || 3001;
        app.listen(PORT, () => {
            console.log(`🚀 前台網站啟動成功,good !`);
            console.log(`📍 網站地址: http://127.0.0.1:${PORT}`);
            console.log(`📡 數據庫狀態檢查: http://127.0.0.1:${PORT}/db-status`);
            console.log(`=`.repeat(50));
        });

    } catch (error) {
        console.error(`❌ 前台系統啟動失敗:`, error.message);
        process.exit(1);
    }
}

startServer();

module.exports = app;