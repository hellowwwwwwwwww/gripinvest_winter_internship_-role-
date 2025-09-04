
/**
 * Simple mailer wrapper that uses nodemailer.
 * For local development you can run a test SMTP (like mailhog) or use console transport.
 */
const nodemailer = require('nodemailer');

function makeTransport() {
  const host = process.env.SMTP_HOST || 'localhost';
  const port = Number(process.env.SMTP_PORT || 1025);
  if (!process.env.SMTP_USER) {
    // simple local transport
    return nodemailer.createTransport({ host, port, secure: false });
  }
  return nodemailer.createTransport({
    host, port, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

async function sendOtp(email, code) {
  const t = makeTransport();
  const msg = { from: 'no-reply@invest.local', to: email, subject: 'Your OTP code', text: 'OTP: ' + code };
  await t.sendMail(msg);
}

module.exports = { sendOtp };
