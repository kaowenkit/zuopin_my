// routes/front/frontNews.js
// front ( menu, news, post, practices )

const {
	renderPage,
	renderError
} = require('../../middleware/renderHelper');
const {
	My_menu,
	My_office,
	My_news,
	My_practices
} = require('../../db');
const {
	formatDateTime,
	generateTimestamp,
	getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數
const md5 = require('md5');
const { logUpload } = require("../../utils/logger");

// Add Menu Page
exports.addMenu = async function (req, res) {
	try {
		const sid = req.session.sid;
		const menus = await My_menu.findAll({ order: ['createdAt'] });
		renderPage(req, res, 'addmenu', {
			menus,
			sid,
			page: 'index'
		});
	} catch (error) {
		console.error('Add menu page error:', error);
		renderError(res, '獲取菜單列表失敗', '/addmenu/');
	}
};

// Add Menu Action
exports.doaddMenu = async function (req, res) {
	try {
		const sid = req.session.sid;
		const { menuName, hrefName } = req.body;
		const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
		const id = generateTimestamp(oDate);
		const updatedAt = formatDateTime(oDate);
		const createdAt = updatedAt;
		const str = createdAt + menuName;
		const no = md5(str);

		if (!menuName || !hrefName) {
			return renderError(res, '無法新增，請填寫完整資料', '/addmenu/');
		}

		const json = { id, sid, menuName, hrefName, no, createdAt, updatedAt };
		await My_menu.create(json, { logging: false });

		const fenge = '='.repeat(56);
		// 增加成功後再記錄日誌
		await logUpload('success', `\n增加菜單:${menuName}成功!\n${fenge}`,
			`frontNews.js->doaddMenu`, req.session.username);

		res.redirect("/addmenu/");
	} catch (error) {
		console.error('Add menu action error:', error);
		renderError(res, '新增菜單失敗', '/addmenu/');
	}
};
// 新聞列表頁面
exports.news = async function (req, res) {
	try {
		const news = await My_news.findAll({ order: [['id', 'DESC']] });
		renderPage(req, res, 'news', { news });
	} catch (error) {
		console.error('News page error:', error);
		renderError(res, '獲取新聞列表失敗', '/news/');
	}
};

// 新聞相關邏輯
exports.singlepost = async function (req, res) {
	try {
		const no = req.params.no;
		const news = await My_news.findAll({ where: { no } });

		if (!news.length) {
			res.redirect('/news/');
		} else {
			renderPage(req, res, 'singlepost', {
				news: news[0],
				page: 'news'
			});
		}
	} catch (error) {
		console.error('Single post error:', error);
		res.status(500).send("Internal Server Error");
	}
};


// Add News Page
exports.addNews = async function (req, res) {
	try {
		const sid = req.session.sid;
		const username = req.session.username;
		const newsname = await My_office.findOne({ where: { sid } });
		const news = await My_news.findAll({ where: { sid, editor: username }, order: [['createdAt', 'DESC']] });
		renderPage(req, res, 'addnews', {
			news: news[0],
			sid,
			editor: username + ' ' + newsname.usernamel,
			page: 'index'
		});
	} catch (error) {
		console.error('Add news page error:', error);
		renderError(res, '獲取新聞資料失敗', '/addnews/');
	}
};

// Add News Action
exports.doaddNews = async function (req, res) {
	try {
		const sid = req.session.sid;
		const { story, area, title } = req.body;
		const editor = req.session.username;
		const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
		const id = generateTimestamp(oDate);
		const updatedAt = formatDateTime(oDate);
		const createdAt = updatedAt;
		const str = createdAt + editor + title;
		const no = md5(str);
		const easy = story.length >= 38 ? story.substr(0, 38) + '.....' : story;
		const src = 'bride-sideview.jpg';

		if (!area || !title || !story || story.trim() === '') {
			return renderError(res, '無法新增，請填寫完整資料', '/addnews/');
		}

		const json = { id, sid, easy, story, src, title, no, area, editor, createdAt, updatedAt };
		await My_news.create(json, { logging: false });
		
		const fenge = '='.repeat(56);
		// 增加成功後再記錄日誌
		await logUpload('success', `\n增加新聞:${easy}成功!\n${fenge}`,
			`frontNews.js->doaddNews`, req.session.username);
		
		res.redirect("/news/");
	} catch (error) {
		console.error('Add news action error:', error);
		renderError(res, '新增新聞失敗', '/addnews/');
	}
};

exports.newsNational = async function (req, res) {
	try {
		const news = await My_news.findAll({ where: { area: 'national' }, order: [['id', 'DESC']] });
		
		// 修正邏輯：檢查是否有新聞，而不是檢查是否只有1條
		if (!news || news.length === 0) {
			return renderError(res, '目前沒有國際新聞 !', '/news/');
		}

		renderPage(req, res, 'newsnational', {
			news: news,
			page: 'news'
		});
	} catch (error) {
		console.error('National news error:', error);
		renderError(res, '獲取國內新聞失敗', '/news/national/');
	}
};

exports.newsTaiwan = async function (req, res) {
	try {
		const news = await My_news.findAll({ where: { area: 'taiwan' }, order: [['id', 'DESC']] });
		
		// 修正邏輯：檢查是否有新聞，而不是檢查是否只有1條
		if (!news || news.length === 0) {
			return renderError(res, '目前沒有台灣新聞 !', '/news/');
		}
		
		renderPage(req, res, 'newstaiwan', {
			news: news,
			page: 'news'
		});
	} catch (error) {
		console.error('Taiwan news error:', error);
		renderError(res, '獲取台灣新聞失敗', '/news/taiwan/');
	}
};

exports.newsChina = async function (req, res) {
	try {
		const news = await My_news.findAll({ where: { area: 'china' }, order: [['id', 'DESC']] });

		// 修正邏輯：檢查是否有新聞，而不是檢查是否只有1條
		if (!news || news.length === 0) {
			return renderError(res, '目前沒有中國新聞 !', '/news/');
		}

		renderPage(req, res, 'newschina', {
			news: news,
			page: 'news'
		});
	} catch (error) {
		console.error('China news error:', error);
		renderError(res, '獲取中國新聞失敗', '/news/china/');
	}
};

// post 文章發佈邏輯
exports.post = function (req, res) {
	try {
		const username = req.session.username;
		renderPage(req, res, 'post');
	}catch (error) {
		console.error('Post error:', error);
		res.status(500).send("Internal Server Error");
	}
};

// Practices Page
exports.practices = async function (req, res) {
	try {
		const practices = await My_practices.findAll({ order: ['createdAt'] });
		renderPage(req, res, 'practices', { practices });
	} catch (error) {
		console.error('Practices page error:', error);
		renderError(res, '獲取實務資料失敗', '/practices/');
	}
};
// Practices Detail Pages
exports.practicesAgreement = function (req, res) {
	try {
		renderPage(req, res, 'practicesAgreement', { page: 'practices' });
	}catch (error) {
		console.error('Practices agreement error:', error);
		renderError(res, '獲取實務資料失敗', '/practices/');
	}
};

exports.practicesMarriage = function (req, res) {
	try {
		renderPage(req, res, 'practicesMarriage', { page: 'practices' });
	} catch (error) {
		console.error('Practices marriage error:', error);
		renderError(res, '獲取實務資料失敗', '/practices/');
	}
};

exports.practicesDivorce = function (req, res) {
	try {
		renderPage(req, res, 'practicesDivorce', { page: 'practices' });
	} catch (error) {
		console.error('Practices divorce error:', error);
		renderError(res, '獲取實務資料失敗', '/practices/');
	}
};

// Add Practices Page
exports.addPractices = async function (req, res) {
	try {
		const sid = req.session.sid;
		const practices = await My_practices.findAll({ order: ['createdAt'] });
		renderPage(req, res, 'addpractices', {
			practices,
			sid,
			page: 'index'
		});
	} catch (error) {
		console.error('Add practices page error:', error);
		renderError(res, '獲取實務資料失敗', '/addpractices/');
	}
};

// Add Practices Action
exports.doaddPractices = async function (req, res) {
	try {
		const username = req.session.username;
		const sid = req.session.sid;
		const { jub } = req.body;
		const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
		const id = generateTimestamp(oDate);
		const updatedAt = formatDateTime(oDate);
		const createdAt = updatedAt;
		const str = createdAt + username;
		const no = md5(str);
		const src = '828.jpg';

		if (!jub) {
			return renderError(res, '無法新增，請選擇實務類型', '/addpractices/');
		}

		const json = { id, no, sid, src, jub, createdAt, updatedAt };
		await My_practices.create(json, { logging: false });

		const fenge = '='.repeat(56);
		// 增加成功後再記錄日誌
		await logUpload('success', `\n增加練習:${sid},${jub}成功!\n${fenge}`,
			`frontNews.js->doaddPractices`, req.session.username);

		res.redirect("/practices/");
	} catch (error) {
		console.error('Add practices action error:', error);
		renderError(res, '新增實務失敗', '/addpractices/');
	}
};