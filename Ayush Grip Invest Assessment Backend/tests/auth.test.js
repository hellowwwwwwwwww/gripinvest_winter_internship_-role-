
const request = require('supertest');
const app = require('../src/app');
const { initDb } = require('../src/config/db');

beforeAll(async () => {
  process.env.DB_DIALECT = 'sqlite';
  process.env.SQLITE_FILE = ':memory:';
  await initDb();
});

describe('Auth endpoints', () => {
  test('signup, login flow', async () => {
    const email = 'testu@example.com';
    const signup = await request(app).post('/api/auth/signup').send({ email, password: 'StrongPass1!', name: 'Tester' });
    expect(signup.status).toBe(201);
    expect(signup.body.user.email).toBe(email);
    const login = await request(app).post('/api/auth/login').send({ email, password: 'StrongPass1!' });
    expect(login.status).toBe(200);
    expect(login.body.token).toBeTruthy();
  });
});
