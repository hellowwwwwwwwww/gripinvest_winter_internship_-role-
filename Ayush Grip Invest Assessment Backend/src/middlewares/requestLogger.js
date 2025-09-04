
/**
 * Logs each request to the TransactionLog model after response finishes.
 * Keeps naming natural and readable.
 */
const modelsModule = require('../models');

async function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', async () => {
    try {
      const models = await modelsModule; // will be replaced by attach on db init
    } catch (e) {}
    // if models are not attached yet, skip
    try {
      const m = require('../models');
      if (!m.TransactionLog) return;
      await m.TransactionLog.create({
        userId: req.user && req.user.id ? req.user.id : null,
        userEmail: req.user && req.user.email ? req.user.email : req.body && req.body.email ? req.body.email : null,
        endpoint: req.path,
        method: req.method,
        statusCode: res.statusCode,
        errorMessage: res.locals && res.locals.errorMessage ? res.locals.errorMessage : null,
        meta: { durationMs: Date.now() - start }
      });
    } catch (err) {
      // do not block response on logging errors
      // console.error('log fail', err);
    }
  });
  next();
}

module.exports = { requestLogger };
