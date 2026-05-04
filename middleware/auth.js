// middleware/auth.js
const My_office = require('../db/my_office');

// 檢查登錄狀態
exports.checkLogin = function (req, res, next) {
  const username = req.session.username;
  if (!username) {
    return res.render("error", {
      hrefa: "/login/",
      username: "成為會員",
      usernamea: "登入",
      srcHead: 'logo.png',
      hrefb: "/register/",
      usernameb: "註冊",
      admin: '',
      block: 'none',
      page: ''
    });
  }
  next();
};

// 檢查管理員權限
exports.checkAdmin = async function (req, res, next) {
  const username = req.session.username;
  const sid = req.session.sid;

  if (!username) {
    return res.render("error", {
      hrefa: "/login/",
      username: "成為會員",
      usernamea: "登入",
      srcHead: 'logo.png',
      hrefb: "/register/",
      usernameb: "註冊",
      admin: '',
      block: 'none',
      page: ''
    });
  }

  try {
    const user = await My_office.findOne({ where: { username, sid } });
    if (user && user.jub === 'A') {
      next();
    } else {
      res.render("error", {
        hrefa: "/data/",
        username: username,
        usernamea: username,
        srcHead: req.session.srcHead,
        hrefb: "/logout/",
        usernameb: "登出",
        admin: '',
        block: 'none',
        page: ''
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
};