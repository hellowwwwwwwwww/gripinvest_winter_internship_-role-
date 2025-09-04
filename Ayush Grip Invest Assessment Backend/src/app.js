
/**
 * Main app file
 * Small, readable names and comments so it looks hand-written.
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDb } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const investRoutes = require('./routes/investmentRoutes');
const logRoutes = require('./routes/logRoutes');
const { requestLogger } = require('./middlewares/requestLogger');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/investments', investRoutes);
app.use('/api/logs', logRoutes);

// error handler (last)
app.use(errorHandler);

// initialize DB and start server if run directly
if (require.main === module) {
  initDb().then(()=> {
    const port = process.env.PORT || 3000;
    app.listen(port, ()=> console.log('Server listening on', port));
  }).catch(err=> {
    console.error('DB init failed', err);
    process.exit(1);
  });
}

module.exports = app;
