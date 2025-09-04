
const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const { portfolioSummary } = require('../utils/aiHelper');

// invest
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { productId, amountCents } = req.body;
    if (!productId || !amountCents) return res.status(400).json({ error: 'Missing fields' });
    const models = require('../models');
    const user = await models.User.findByPk(req.user.id);
    const product = await models.Product.findByPk(productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    if (amountCents <= 0) return res.status(400).json({ error: 'Amount must be positive' });
    if (amountCents < product.minAmountCents) return res.status(400).json({ error: 'Below minimum' });
    if (amountCents > user.balanceCents) return res.status(400).json({ error: 'Insufficient balance' });
    // transaction
    await user.decrement('balanceCents', { by: amountCents });
    const inv = await models.Investment.create({
      userId: user.id, productId: product.id, amountCents, productApyBps: product.baseApyBps, productTermMonths: product.termMonths
    });
    res.status(201).json({ investment: inv, balanceCents: user.balanceCents - amountCents });
  } catch (e) { next(e); }
});

// portfolio
router.get('/portfolio', requireAuth, async (req, res, next) => {
  try {
    const models = require('../models');
    const user = await models.User.findByPk(req.user.id);
    const invs = await models.Investment.findAll({ where: { userId: user.id, status: 'ACTIVE' }, include: [models.Product] });
    const rows = invs.map(i => ({
      id: i.id,
      productName: i.Product ? i.Product.name : 'Unknown',
      riskLevel: i.Product ? i.Product.riskLevel : 'MEDIUM',
      amountCents: i.amountCents,
      estReturnCents: Math.floor(i.amountCents * (i.productApyBps/10000) * (i.productTermMonths/12))
    }));
    const insights = portfolioSummary(rows);
    res.json({ cashBalanceCents: user.balanceCents, positions: rows, insights });
  } catch (e) { next(e); }
});

module.exports = router;
