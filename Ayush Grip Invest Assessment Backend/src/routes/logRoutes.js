
const express = require('express');
const router = express.Router();
const { requireAuth, requireAdmin } = require('../middlewares/authMiddleware');
const { summarizeErrors } = require('../utils/aiHelper');

// fetch logs (admin)
router.get('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const models = require('../models');
    const { userId, email } = req.query;
    const where = {};
    if (userId) where.userId = userId;
    if (email) where.userEmail = email;
    const logs = await models.TransactionLog.findAll({ where, order: [['createdAt','DESC']], limit: 500 });
    res.json(logs);
  } catch (e) { next(e); }
});

// summarized errors
router.get('/summary', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const models = require('../models');
    const logs = await models.TransactionLog.findAll({ where: {}, limit: 1000 });
    const errorCounts = {};
    logs.filter(l => l.statusCode >= 400).forEach(l => {
      const k = l.endpoint + ':' + l.statusCode;
      if (!errorCounts[k]) errorCounts[k] = { endpoint: l.endpoint, count: 0, msg: l.errorMessage };
      errorCounts[k].count++;
    });
    const arr = Object.values(errorCounts);
    // use simple summarizer
    const top = arr.sort((a,b)=>b.count-a.count).slice(0,5);
    res.json({ summary: 'Top issues: ' + top.map(t => `${t.endpoint} (${t.count})`).join(', ') });
  } catch (e) { next(e); }
});

module.exports = router;
