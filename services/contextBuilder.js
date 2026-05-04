// services/contextBuilder.js
const D_question = require('../db/d_question');
const D_answer = require('../db/d_answer');

/**
 * 建立 AI 對話上下文（升級版）
 * @param {string} no_q - 貼文編號
 * @param {string} userQuestion - 使用者問題
 * @returns {Promise<string>} prompt
 */
async function buildPrompt(no_q, userQuestion) {

  // 1️⃣ 取得主題
  const question = await D_question.findOne({ where: { no_q } });
  if (!question) throw new Error('找不到該討論主題');

  // 2️⃣ 取得留言（限制10筆）
  const comments = await D_answer.findAll({
    where: { no_q },
    order: [['createdAt', 'ASC']]
  });

  const MAX_COMMENTS = 10;
  const recentComments = comments.slice(-MAX_COMMENTS);

  // 3️⃣ 組 context
  let context = `【討論主題】\n${question.easy || '（無標題）'}\n\n`;
  context += `【詳細內容】\n${question.question || '（無內容）'}\n\n`;
  context += `【留言內容】\n`;

  if (recentComments.length === 0) {
    context += `（目前尚無留言）\n`;
  } else {
    recentComments.forEach((c, i) => {
      context += `${i + 1}. ${c.answer}\n`;
    });
  }

  // 4️⃣ 🔥 強化 Prompt（重點）
  const prompt = `
你是一個「討論區AI助理」，你的任務是幫助使用者理解本篇討論內容。

請嚴格遵守以下規則：

【回答規則】
1. 只能根據提供的【討論主題】、【詳細內容】與【留言內容】回答
2. 不可以使用外部知識或自行推測
3. 如果資料不足，請回答：
   「根據目前討論內容，無法判斷」
4. 必須使用正體中文、不使用簡體中文
5. 回答要清晰、簡潔、有條理、不與回答規則重複
6. 若引用留言，請標註：
   【來自第X則留言】或【多數人認為】

【輸出格式（必須嚴格遵守）】

【討論重點】
- 條列2~3點重點
- 可標註來源留言

【共識分析】
- 說明目前討論的傾向（例如：多數人支持 / 意見分歧）

【問題回覆】
- 直接回答使用者問題
- 必須依據上述內容

----------------------------------

${context}

----------------------------------

【使用者問題】
${userQuestion}

請開始回答：
`;
  
  return prompt;
}
module.exports = { buildPrompt };