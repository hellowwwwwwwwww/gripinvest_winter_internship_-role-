
# Investment Backend — Assessment Project

This repo contains a simple Node.js + Express backend that implements:
- User authentication (signup, login, JWT, password reset via OTP)
- Investment product CRUD (admin)
- Investing workflow with business rules and portfolio view
- Transaction logging for every API call
- Lightweight AI helper placeholders (for password suggestions, product description, portfolio insights)
- Unit tests using Jest + Supertest

## Quick start (local, MySQL)
1. Copy `.env.example` to `.env` and update values (MYSQL connection, JWT secret).
2. Install:
   ```bash
   npm install
   ```
3. Start:
   ```bash
   npm run start
   ```
4. Run tests:
   ```bash
   npm run test
   ```

> For tests we use an in-memory sqlite option so tests run without a local MySQL instance.

