// routes/admin/adminDiscuss.js
// admin (question, answer)

const D_question = require('../../db/d_question');
const D_answer = require('../../db/d_answer');
const {
    formatDateTime,
    getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數
const { renderAdminPage } = require("../../middleware/renderHelper");
const { logUpload } = require("../../utils/logger");

//----------------------- Question Management
exports.adminQuestion = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const no_q = req.query.no_q;

        switch (req.query.act) {
            case 'del':
                const main_q1 = await D_question.findAll({ where: { no_q: no_q } });
                if (main_q1.length === 1) {
                    const main_q = main_q1[0].easy;

                    await D_answer.destroy({ where: { no_q: no_q } });
                    await D_question.destroy({ where: { no_q: no_q } });

                    const fenge = '='.repeat(56);
                    // 更新成功後再記錄日誌
                    await logUpload('success', `\n刪除問題:${main_q}成功!\n${fenge}`,
                        `adminDiscuss.js->adminQuestion`, username);

                    res.redirect('/admin/question/');
                } else {
                    res.redirect('/admin/error/');
                }
                break;
            default:
                const questions = await D_question.findAll({ order: ['sid'] });
                renderAdminPage(req, res, `../discuss/question`, {
                    questions: questions,
                    length: questions.length,
                    srcHead: srcHead
                });
                break;
        }
    } catch (err) {
        console.error('adminQuestion Error:', err);
        res.redirect('/admin/error/');
    }
};

exports.adminUpdQuestion = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const no_q = req.params.no_q;
        const questions = await D_question.findAll({ where: { no_q: no_q } });

        if (questions.length) {
            renderAdminPage(req, res, `../discuss/updquestion`, {
                questions: questions[0],
                length: '',
                srcHead: srcHead
            });
        } else {
            res.redirect('/admin/error/');
        }
    } catch (err) {
        console.error('adminUpdQuestion Error:', err);
        res.redirect('/admin/error/');
    }
};

exports.doadminUpdQuestion = async function (req, res) {
    try {
        const no_q = req.params.no_q;
        const { question } = req.body;
        const username = req.session.username;
        const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
        const updatedAt = formatDateTime(oDate);

        const easy = question.length >= 43 ? question.substr(0, 43) + '.....' : question;

        await D_question.findOne({ where: { no_q: no_q } }).then(async(questionRecord) => {
            await questionRecord.update({ easy, question, updatedAt });
            const fenge = '='.repeat(56);
            // 記錄更新日誌
            await logUpload('success', `\n更新主題內容:${questionRecord.easy} 成功!\n${fenge}`,
                `adminDiscuss.js->doadminUpdQuestion`, username);
        });        

        res.redirect('/admin/question/');
    } catch (err) {
        console.error('doadminUpdQuestion Error:', err);
        res.redirect('/admin/error/');
    }
};

//----------------------- Answer Management
exports.adminAnswer = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';

        switch (req.query.act) {
            case 'del':
                const no_a = req.query.no_a;
                const no_q = req.query.no_q;
                const main_a1 = await D_answer.findAll({ where: { no_a: no_a } });
                if (main_a1.length === 1) {
                    const main_a = main_a1[0].easy;
                    const huifu = (await D_answer.findAll({ where: { no_q: no_q } })).length - 1;

                    await D_question.update({ huifu: huifu }, { where: { no_q: no_q } });
                    await D_answer.destroy({ where: { no_a: no_a } });

                    const fenge = '='.repeat(56);
                    // 刪除成功後再記錄日誌
                    await logUpload('success', `\n刪除回答:${main_a}成功!\n${fenge}`,
                        `adminDiscuss.js->adminAnswer`, username);

                    res.redirect('/admin/answer/');
                } else {
                    res.redirect('/admin/error/');
                }
                break;
            default:
                const answers = await D_answer.findAll({ order: ['sid'] });
                renderAdminPage(req, res, `../discuss/answer`, {
                    answers: answers,
                    length: answers.length,
                    srcHead: srcHead
                });
                break;
        }
    } catch (err) {
        console.error('adminAnswer Error:', err);
        res.redirect('/admin/error/');
    }
};

exports.adminUpdAnswer = async function (req, res) {
    try {
        const username = req.session.username;
        const srcHead = username ? req.session.srcHead : 'logo.png';
        const no_a = req.params.no_a;
        const answers = await D_answer.findAll({ where: { no_a: no_a } });

        if (answers.length) {
            renderAdminPage(req, res, `../discuss/updanswer`, {
                ans: answers[0],
                length: '',
                srcHead: srcHead
            });
        } else {
            res.redirect('/admin/error/');
        }
    } catch (err) {
        console.error('adminUpdAnswer Error:', err);
        res.redirect('/admin/error/');
    }
};

exports.doadminUpdAnswer = async function (req, res) {
    try {
        const no_a = req.params.no_a;
        const { answer } = req.body;
        const username = req.session.username;
        const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
        const updatedAt = formatDateTime(oDate);
        const easy = answer.length >= 43 ? answer.substr(0, 43) + '.....' : answer;

        await D_answer.findOne({ where: { no_a: no_a } }).then(async(answerRecord) => {
            await answerRecord.update({ easy, answer, updatedAt });
            const fenge = '='.repeat(56);
            // 記錄更新日誌
            await logUpload('success', `\n更新回覆內容:${answerRecord.easy} 成功!\n${fenge}`,
                `adminDiscuss.js->doadminUpdAnswer`, username);
        });        

        res.redirect('/admin/answer/');
    } catch (err) {
        console.error('doadminUpdAnswer Error:', err);
        res.redirect('/admin/error/');
    }
};