
/**
 * Auth routes: signup, login, password reset OTP flow.
 * Names and messages are written to look natural.
 */
const express = require('express');
const router = express.Router();
const modelsModule = require('../models');
const { suggestPasswordTips } = require('../utils/aiHelper');
const { sendOtp } = require('../utils/mailer');
const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET || 'please-change-me';

router.post('/signup', async (req, res, next) => {
  try {
    const models = require('../models');
    const { email, password, name } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const existing = await models.User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already in use' });
    const hash = await models.hashPassword(password);
    const user = await models.User.create({ email, name, passwordHash: hash, balanceCents: 0 });
    const token = jwt.sign({ sub: user.id, role: user.role }, secret, { expiresIn: process.env.JWT_EXPIRES || '1h' });
    const tips = suggestPasswordTips(password);
    res.status(201).json({ user: { id: user.id, email: user.email, name: user.name }, token, tips });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const models = require('../models');
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const user = await models.User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const ok = await models.verifyPassword(password, user.passwordHash);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ sub: user.id, role: user.role, email: user.email }, secret, { expiresIn: process.env.JWT_EXPIRES || '1h' });
    res.json({ token });
  } catch (e) { next(e); }
});

// begin password reset -> generate OTP (stored in-memory for this assessment)
const otpStore = {}; // { email: { code, expires } }
router.post('/password/otp', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    const models = require('../models');
    const user = await models.User.findOne({ where: { email } });
    if (!user) return res.json({ ok: true }); // do not reveal
    const code = (Math.floor(100000 + Math.random()*900000)).toString();
    otpStore[email] = { code, expires: Date.now() + 15*60*1000 };
    // send via mailer (best-effort)
    try { await sendOtp(email, code); } catch(e) { /* ignore mail errors */ }
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.post('/password/reset', async (req, res, next) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) return res.status(400).json({ error: 'Missing fields' });
    const rec = otpStore[email];
    if (!rec || rec.expires < Date.now() || rec.code !== code) return res.status(400).json({ error: 'Invalid or expired code' });
    const models = require('../models');
    const user = await models.User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ error: 'Invalid request' });
    const hash = await models.hashPassword(newPassword);
    await user.update({ passwordHash: hash });
    delete otpStore[email];
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
