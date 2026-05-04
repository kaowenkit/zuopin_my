// controllers/aiController.js
const aiService = require('../services/aiService');
const contextBuilder = require('../services/contextBuilder');

/**
 * POST /api/ai/thread-chat
 * Body: { threadId, question }
 * threadId 对应 d_questions 表中的 no_q
 */

async function threadChat(req, res) {
  console.log('[AI] 收到请求:', req.body);	
  try {
    const { threadId, question } = req.body;
    if (!threadId || !question) {
      return res.status(400).json({ error: '缺少必要参数: threadId 或 question' });
    }

    // 1. 构建 prompt
    const prompt = await contextBuilder.buildPrompt(threadId, question);

    // 2. 调用 Ollama
    const answer = await aiService.chat(prompt);

    // 3. 返回结果
    res.json({ success: true, answer });
  } catch (error) {
    console.error('AI 处理错误:', error);
    res.status(500).json({ error: error.message || 'AI 处理失败' });
  }
}

module.exports = { threadChat };