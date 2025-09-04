
/**
 * Database initialization using Sequelize.
 * For tests we allow sqlite in-memory if DB_DIALECT=sqlite.
 */
const { Sequelize } = require('sequelize');
const path = require('path');

const dialect = process.env.DB_DIALECT || 'sqlite';

function makeSequelize() {
  if (dialect === 'sqlite') {
    return new Sequelize({ dialect: 'sqlite', storage: process.env.SQLITE_FILE || ':memory:', logging: false });
  }
  return new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
  });
}

const sequelize = makeSequelize();

async function initDb() {
  const models = require('../models');
  // attach sequelize to models init
  await models.attach(sequelize);
  // sync in dev mode (safe for assessment)
  await sequelize.sync({ alter: true });
  // seed minimal admin user if none exists
  const { User } = models;
  const count = await User.count();
  if (count === 0) {
    await User.create({ email: 'admin@example.com', name: 'Site Admin', passwordHash: await models.hashPassword('Admin@12345'), role: 'ADMIN', balanceCents: 1000000 });
    await User.create({ email: 'user@example.com', name: 'Sample User', passwordHash: await models.hashPassword('User@12345'), role: 'USER', balanceCents: 500000 });
    console.log('Seeded sample users: admin@example.com / user@example.com (passwords in README)');
  }
}

module.exports = { sequelize, initDb, Sequelize };
