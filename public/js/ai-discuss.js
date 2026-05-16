document.addEventListener('DOMContentLoaded', () => {

  const el = document.getElementById("page-data");
  if (!el) return;

  const DATA = JSON.parse(el.textContent);

  const threadId = DATA.threadId;
  const totalComments = DATA.totalComments;

  const chatWindow = document.getElementById('ai-chat-window');
  const askBtn = document.getElementById('ask-ai');
  const input = document.getElementById('ai-question');
  const summaryBox = document.getElementById('ai-summary-content');
  const statsBox = document.getElementById('ai-summary-stats');

  if (!chatWindow || !askBtn || !input) return;

  function escapeHtml(str) {
    return str ? str.replace(/[&<>]/g, m => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;'
    })[m]) : '';
  }

  function formatSummary(text) {
    const safe = escapeHtml(text);
    return safe
      .replace(/\n/g, '<br>')
      .replace(/來自第(\d+)則留言/g,
        '<a href="#comment-$1" style="background:#ffeaa7;padding:2px 4px;border-radius:4px;">來自第$1則留言</a>')
      .replace(/【(.*?)】/g, '<strong>【$1】</strong>');
  }

  async function loadSummary() {
	  statsBox.innerHTML = `📊 已有 ${totalComments} 則討論`;
	  // 显示思考气泡
	  summaryBox.innerHTML = `
		<div class="thinking-bubble">
		  <span>🤖 AI 整理中</span>
		  <span class="dot"></span><span class="dot"></span><span class="dot"></span>
		</div>
	  `;

	  try {
		const res = await fetch(`/ai/summary/${threadId}`);
		if (!res.ok) throw new Error();
		const data = await res.json();
		if (!data.success || !data.summary) {
		  summaryBox.innerHTML = '⚠️ 無法取得AI整理';
		  return;
		}
		summaryBox.innerHTML = formatSummary(data.summary);
	  } catch {
		summaryBox.innerHTML = '⚠️ AI服務錯誤';
	  }
	}

  function addMessage(role, text) {
    const div = document.createElement('div');
    div.style.marginBottom = '8px';

    if (role === 'user') {
      div.innerHTML = `<strong>👤 你：</strong> ${escapeHtml(text)}`;
    } else {
      div.innerHTML = `<strong>🤖 AI：</strong> ${formatSummary(text)}`;
    }

    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  async function askAI() {
	  const question = input.value.trim();
	  if (!question) return;

	  addMessage('user', question);
	  input.value = '';

	  // 乱key检测
	  function isGarbageInput(str) {
		  if (str.length < 3) return true;
		  // 只包含符号、数字、重复字母（没有中文或英文词）
		  const hasChinese = /[\u4e00-\u9fa5]/.test(str);
		  const hasEnglishLetter = /[a-zA-Z]/.test(str);
		  if (!hasChinese && !hasEnglishLetter) return true;
		  // 重复字符率 > 70%
		  const charMap = {};
		  for (let c of str) charMap[c] = (charMap[c] || 0) + 1;
		  const maxRepeat = Math.max(...Object.values(charMap));
		  if (maxRepeat / str.length > 0.7) return true;
		  return false;
	  }

	  if (isGarbageInput(question)) {
		  addMessage('ai', '❓ 您的输入似乎不完整或无意义，请提出明确的讨论问题。');
		  input.value = '';
		  return;
	  }

	  // 创建思考气泡消息
	  const thinkingDiv = document.createElement('div');
	  thinkingDiv.style.marginBottom = '8px';
	  thinkingDiv.innerHTML = `
		<strong>🤖 AI：</strong>
		<div class="thinking-bubble" style="display:inline-flex; margin-left:8px;">
		  <span>思考中</span>
		  <span class="dot"></span><span class="dot"></span><span class="dot"></span>
		</div>
	  `;
	  chatWindow.appendChild(thinkingDiv);
	  chatWindow.scrollTop = chatWindow.scrollHeight;

	  try {
		const res = await fetch('/ai/thread-chat', {
		  method: 'POST',
		  headers: { 'Content-Type': 'application/json' },
		  body: JSON.stringify({ threadId, question })
		});
		if (!res.ok) throw new Error();
		const data = await res.json();

		// 移除思考气泡
		if (thinkingDiv && thinkingDiv.parentNode) thinkingDiv.remove();

		if (data.success) {
		  addMessage('ai', data.answer);
		} else {
		  addMessage('ai', 'AI錯誤');
		}
	  } catch {
		if (thinkingDiv && thinkingDiv.parentNode) thinkingDiv.remove();
		addMessage('ai', '⚠️ 無法連接AI');
	  }
	}

  askBtn.addEventListener('click', askAI);

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      askAI();
    }
  });

  loadSummary();
});