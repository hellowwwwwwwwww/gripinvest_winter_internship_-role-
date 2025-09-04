
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { initDb } = require('../src/config/db');

let adminToken;

beforeAll(async () => {
  process.env.DB_DIALECT = 'sqlite';
  process.env.SQLITE_FILE = ':memory:';
  process.env.JWT_SECRET = 'testsecret';
  await initDb();
  adminToken = jwt.sign({ sub: 'admin', role: 'ADMIN' }, process.env.JWT_SECRET);
});

test('admin can fetch logs', async () => {
  const res = await request(app).get('/api/logs').set('Authorization', 'Bearer ' + adminToken);
  expect([200,204]).toContain(res.status);
});

test('admin can fetch summary', async () => {
  const res = await request(app).get('/api/logs/summary').set('Authorization', 'Bearer ' + adminToken);
  expect([200]).toContain(res.status);
});
