const D_question = require('../db/d_question');
const D_answer = require('../db/d_answer');
const aiService = require('../services/aiService');

async function getSummary(req, res) {
  try {
    const { threadId } = req.params;

    const question = await D_question.findOne({ where: { no_q: threadId } });
    if (!question) {
      return res.json({ success: false, summary: "找不到文章" });
    }

    const comments = await D_answer.findAll({
      where: { no_q: threadId },
      order: [['createdAt', 'ASC']]
    });

    const recent = comments.slice(-10);

    let context = `主題：${question.easy}\n內容：${question.question}\n留言：\n`;
    recent.forEach((c, i) => {
      context += `${i + 1}. ${c.answer}\n`;
    });

    const prompt = `
你是一個討論整理助手，請根據以下內容整理：

${context}

請輸出：
1. 討論重點（2~3點），每點儘量標註主要來自哪些留言（例如【來自第3、5則留言】）。
2. 建議方向（可註明是否有多數人傾向）。
3. 在開頭加上一句總結，例如「已有 ${comments.length} 則相關討論，AI已幫你整理：」。
4. 用條列式，簡單清楚，使用正體中文。
`;

    const result = await aiService.chat(prompt);

    res.json({
      success: true,
      summary: result
    });

  } catch (err) {
    console.error(err);
    res.json({
      success: false,
      summary: "AI整理失敗"
    });
  }
}

module.exports = { getSummary };