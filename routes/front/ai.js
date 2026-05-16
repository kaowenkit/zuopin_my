// routes/front/ai.js
const express = require('express');
const router = express.Router();
const aiController = require('../../controllers/aiController');
const aiSummaryController = require('../../controllers/aiSummaryController');

// POST /ai/thread-chat  → 问答接口
router.post('/thread-chat', aiController.threadChat);

// GET /ai/summary/:threadId  → 摘要接口
router.get('/summary/:threadId', aiSummaryController.getSummary);

module.exports = router;