
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { initDb } = require('../src/config/db');
const modelsModule = require('../src/models');

let userToken;
let productId;
beforeAll(async () => {
  process.env.DB_DIALECT = 'sqlite';
  process.env.SQLITE_FILE = ':memory:';
  process.env.JWT_SECRET = 'testsecret';
  await initDb();
  const models = require('../src/models');
  // create a product
  const p = await models.Product.create({ name: 'TestProd', category: 'Misc', baseApyBps: 600, termMonths: 12, minAmountCents: 100 });
  productId = p.id;
  // create user with some balance
  const user = await models.User.create({ email: 'inv@example.com', name: 'Inv', passwordHash: await models.hashPassword('Pass1!'), balanceCents: 10000 });
  userToken = jwt.sign({ sub: user.id, role: 'USER' }, process.env.JWT_SECRET);
});

test('invest flow and portfolio', async () => {
  const invest = await request(app).post('/api/investments').set('Authorization', 'Bearer ' + userToken).send({ productId, amountCents: 1000 });
  expect([201,200]).toContain(invest.status);
  const port = await request(app).get('/api/investments/portfolio').set('Authorization', 'Bearer ' + userToken);
  expect(port.status).toBe(200);
  expect(port.body.positions.length).toBeGreaterThanOrEqual(1);
});
