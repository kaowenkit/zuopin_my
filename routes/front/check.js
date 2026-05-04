// routes/check.js

module.exports = {
  checkLogin: function (req, res, next) {
    if (!req.session.username) {
      return res.redirect('/404');
    }
    next();
  },

  checkNotLogin: function (req, res, next) {
    if (req.session.username) {
      req.flash('error', '已登錄');
      return res.redirect('back'); // 返回之前的頁面
    }
    next();
  }
};