// config/app.js

const express = require("express");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const path = require("path");
const multer = require("multer");
const bodyParser = require("body-parser");
const consolidate = require("consolidate");

module.exports.createApp = function() {
    const app = express();
    
    // 基础中间件配置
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
    
    // 模板引擎配置
    app.set("views", path.join(__dirname, "../views"));
    app.set("view engine", "ejs");
    app.engine("ejs", consolidate.ejs);
    
    // 文件上传配置
    const multerObj = multer({
        dest: './public/uploads/',
        limits: {
            fileSize: 10 * 1024 * 1024
        }
    });
    app.use(multerObj.any());
    
    return app;
};