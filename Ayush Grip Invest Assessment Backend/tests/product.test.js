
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
  // use seeded admin from initDb
  adminToken = jwt.sign({ sub: '1', role: 'ADMIN' }, process.env.JWT_SECRET || 'testsecret');
});

test('public can list products', async () => {
  const res = await request(app).get('/api/products');
  expect(res.status).toBe(200);
});

test('admin can create product', async () => {
  const payload = { name: 'Bond-A', category: 'Bonds', riskLevel: 'LOW', baseApyBps: 500, termMonths: 12, minAmountCents: 1000 };
  const res = await request(app).post('/api/products').set('Authorization', 'Bearer ' + adminToken).send(payload);
  expect([201,200]).toContain(res.status);
  if (res.status === 201) expect(res.body.name).toBe('Bond-A');
});
