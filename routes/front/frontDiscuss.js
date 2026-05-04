// /routes/front/discuss.js
// front (discuss)

const md5 = require('md5');
const D_question = require("../../db/d_question");
const D_answer = require("../../db/d_answer");
const My_office = require("../../db/my_office");
const {
	formatDateTime,
	generateTimestamp,
	getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數
const {
	renderPage,
	renderError
} = require('../../middleware/renderHelper');
const { logUpload } = require("../../utils/logger");

// 獲取所有問題
exports.allQuestion = async function (req, res) {
	try {
		const username = req.session.username;
		const D_questions = await D_question.findAll({ order: [['createdAt', 'DESC']] });

		const renderData = {
			D_questions: D_questions,
			page: 'discuss'
		};

		if (!username) {
			Object.assign(renderData, {
				hrefa: "/login/",
				username: "成為會員",
				usernamea: "登入",
				hrefb: "/register/",
				usernameb: "註冊",
				admin: '',
				srcHead: 'logo.png',
				block: 'none'
			});
		} else {
			Object.assign(renderData, {
				hrefa: "/data/",
				username: username,
				usernamea: username,
				hrefb: "/logout/",
				srcHead: req.session.srcHead,
				usernameb: "登出"
			});
		}

		renderPage(req, res, "discuss/allquestion", renderData);
	} catch (e) {
		console.error(e);
		res.status(500).send("Internal Server Error");
	}
};

// 新增問題
exports.addQuestion = async function (req, res) {
	try {
		const username = req.session.username;
		if (!username) {
			return renderError(res, "未登入 , 不能發表 !", "/login/");
		}

		const editor = username;
		const src = (await My_office.findOne({ where: { username } })).src;
		const question = req.body.question;

		if (!question || question.trim() === "") {
			return renderError(res, "您的question是空白的 !", "javascript:history.back()");
		}

		const easy = question.length >= 43 ? question.substr(0, 43) + '.....' : question;
		const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
		const id = generateTimestamp(oDate);
		const createdAt = formatDateTime(oDate);
		const updatedAt = createdAt;
		const sid = req.session.sid;
		const no_q = md5(createdAt + editor);
		const huifu = '0';

		const json = { id, sid, editor, no_q, src, easy, huifu, question, createdAt, updatedAt };

		await D_question.create(json, { logging: false });

		const fenge = '='.repeat(56);
		// 增加成功後再記錄日誌
		await logUpload('success', `\n增加主題:${easy}成功!\n${fenge}`,
			`frontDiscuss.js->addQuestion`, username);

		res.redirect("/discuss/question/");
	} catch (e) {
		console.error(e);
		res.status(500).send("Internal Server Error");
	}
};

// 獲取所有回答
exports.allAnswer = async function (req, res) {
	try {
		const username = req.session.username;
		const sid_s = req.session.sid;
		const no_q = req.params.no_q;

		const D_q = await D_question.findOne({ where: { no_q } });
		if (!D_q) {
			return res.redirect("/discuss/question/");
		}

		const D_answers = await D_answer.findAll({ where: { no_q }, order: [['createdAt']] });

		const renderData = {
			D_q: D_q.question,
			D_answers: D_answers,
			src: D_q.src,
			editor: D_q.editor,
			no_q: no_q,                     // 👈 新增这一行
			page: 'discuss'
		};

		if (!username) {
			Object.assign(renderData, {
				sid_s: '',
				del: '',
				hrefa: "/login/",
				username: "成為會員",
				usernamea: "登入",
				hrefb: "/register/",
				usernameb: "註冊",
				admin: '',
				srcHead: 'logo.png',
				block: 'none'
			});
		} else {
			Object.assign(renderData, {
				sid_s: sid_s,
				del: `href=/discuss/del/?no_q=${no_q}&&no_a=`,
				hrefa: "/data/",
				username: username,
				usernamea: username,
				hrefb: "/logout/",
				srcHead: req.session.srcHead,
				usernameb: "登出"
			});
		}

		renderPage(req, res, "discuss/allanswer", renderData);
	} catch (e) {
		console.error(e);
		res.status(500).send("Internal Server Error");
	}
};

// 新增回答
exports.addAnswer = async function (req, res) {
	try {
		const username = req.session.username;
		if (!username) {
			return renderError(res, "未登入 , 不能回復 !", "/login/");
		}

		const editor = username;
		const answer = req.body.answer;

		if (!answer || answer.trim() === '') {
			return renderError(res, "您的answer是空白的 !", "javascript:history.back()");
		}

		const easy = answer.length >= 43 ? answer.substr(0, 43) + '.....' : answer;
		const no_q = req.params.no_q;
		const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
		const id = generateTimestamp(oDate);
		const createdAt = formatDateTime(oDate);
		const updatedAt = createdAt;
		const sid = req.session.sid;
		const no_a = md5(createdAt + editor);

		const json = { id, sid, editor, no_q, no_a, easy, answer, createdAt, updatedAt };

		const huifu = (await D_answer.count({ where: { no_q } })) + 1;
		await D_question.update({ huifu }, { where: { no_q } });
		await D_answer.create(json, { logging: false });

		const fenge = '='.repeat(56);
		// 增加成功後再記錄日誌
		await logUpload('success', `\n增加回答:${easy}成功!\n${fenge}`,
			`frontDiscuss.js->addAnswer`, username);

		res.redirect(`/discuss/answer/${no_q}`);
	} catch (e) {
		console.error(e);
		res.status(500).send("Internal Server Error");
	}
};

// 删除回答
exports.doDelAnswer = async function (req, res) {
	try {
		const no_a = req.params.no_a;
		const no_q = req.params.no_q;
		const username = req.session.username;

		const answerExists = await D_answer.findOne({ where: { no_a } });
		if (!answerExists) {
			return res.redirect('/error/');
		}

		const huifu = (await D_answer.count({ where: { no_q } })) - 1;
		await D_question.update({ huifu }, { where: { no_q } });
		await D_answer.destroy({ where: { no_a } });

		const fenge = '='.repeat(56);
		// 刪除成功後再記錄日誌
		await logUpload('success', `\n刪除回答:${answerExists.easy}成功!\n${fenge}`,
			`frontDiscuss.js->doDelAnswer`, username);

		res.redirect(`/discuss/answer/${no_q}`);
	} catch (e) {
		console.error(e);
		res.status(500).send("Internal Server Error");
	}
};