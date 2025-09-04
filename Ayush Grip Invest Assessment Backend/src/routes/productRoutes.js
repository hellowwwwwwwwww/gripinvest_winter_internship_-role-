
const express = require('express');
const router = express.Router();
const { requireAuth, requireAdmin } = require('../middlewares/authMiddleware');
const { buildProductDescription } = require('../utils/aiHelper');

// list public
router.get('/', async (req, res, next) => {
  try {
    const models = require('../models');
    const products = await models.Product.findAll({ order: [['createdAt','DESC']] });
    res.json(products);
  } catch (e) { next(e); }
});

// suggestions for user (basic AI-like heuristic)
router.get('/suggestions', requireAuth, async (req, res, next) => {
  try {
    const models = require('../models');
    const user = await models.User.findByPk(req.user.id);
    const products = await models.Product.findAll();
    // naive filter: user risk allows same or lower risk
    const riskOrder = { LOW:0, MEDIUM:1, HIGH:2 };
    const picks = products.filter(p => (riskOrder[p.riskLevel] || 1) <= (riskOrder[user.riskAppetite] || 1))
                          .sort((a,b)=>b.baseApyBps - a.baseApyBps).slice(0,5);
    res.json(picks);
  } catch (e) { next(e); }
});

// admin create
router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const models = require('../models');
    const data = req.body;
    if (!data.name) return res.status(400).json({ error: 'Name required' });
    if (!data.description) data.description = buildProductDescription(data);
    const p = await models.Product.create(data);
    res.status(201).json(p);
  } catch (e) { next(e); }
});

// update
router.put('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const models = require('../models');
    const p = await models.Product.findByPk(req.params.id);
    if (!p) return res.status(404).json({ error: 'Not found' });
    await p.update(req.body);
    res.json(p);
  } catch (e) { next(e); }
});

// delete
router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const models = require('../models');
    const p = await models.Product.findByPk(req.params.id);
    if (!p) return res.status(404).json({ error: 'Not found' });
    await p.destroy();
    res.status(204).end();
  } catch (e) { next(e); }
});

module.exports = router;
