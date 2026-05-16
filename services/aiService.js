// services/aiService.js
const axios = require('axios');

const OLLAMA_API_URL = process.env.OLLAMA_API_URL || 'http://localhost:11434';
const MODEL = process.env.OLLAMA_MODEL || 'qwen2:1.5b';

/**
 * 調用 Ollama 生成回答
 * @param {string} prompt - 完整提示詞
 * @returns {Promise<string>} AI 回復內容
 */
async function chat(prompt) {
  try {
    const response = await axios.post(`${OLLAMA_API_URL}/api/generate`, {
      model: MODEL,
      prompt: prompt,
      stream: false,
      options: {
        temperature: 0.7,
        top_p: 0.9,
        max_tokens: 500
      }
    });
    return response.data.response;
  } catch (error) {
    console.error('Ollama 調用失敗:', error.message);
    throw new Error('AI 服務暫時不可用，請稍後重試！');
  }
}

module.exports = { chat };