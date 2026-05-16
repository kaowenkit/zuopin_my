// utils/renderHelper.js
function renderPage(req, res, page, data = {}) {
    const username = req.session.username;
    const isLoggedIn = !!username;

    const baseData = {
        hrefa: isLoggedIn ? "/data/" : "/login/",
        username: isLoggedIn ? username : "成為會員",
        usernamea: isLoggedIn ? username : "登入",
        hrefb: isLoggedIn ? "/logout/" : "/register/",
        usernameb: isLoggedIn ? "登出" : "註冊",
        srcHead: isLoggedIn ? req.session.srcHead : 'logo.png',
        admin: '',
        block: isLoggedIn ? '' : 'none',
        page: page
    };

    res.render(page, { ...baseData, ...data });
}

function renderAdminPage(req, res, page, data = {}) {
    const username = req.session.username;
    const srcHead = username ? req.session.srcHead : 'logo.png';

    res.render(`admin/${page}`, {
        username,
        length: '',
        srcHead,
        ...data
    });
}

function renderError(res, message, redirectUrl = '') {
    const script = redirectUrl
        ? `<script>alert("${message}");window.location.href="${redirectUrl}";</script>`
        : `<script>alert("${message}");window.location.href=" ";</script>`;

    res.send(script).end();
}

function toDo(n) {
    return n < 10 ? '0' + n : '' + n;
}

module.exports = {
    renderPage,
    renderAdminPage,
    renderError,
    toDo
};