const nodemailer = require('nodemailer');

function parseBoolean(value, defaultValue) {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }

  return String(value).toLowerCase() === 'true';
}

function getSmtpConfig() {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const from = (process.env.SMTP_FROM_EMAIL || '').trim();

  if (!host) {
    throw new Error('SMTP_HOST is not configured');
  }

  if (!user) {
    throw new Error('SMTP_USER is not configured');
  }

  if (!pass) {
    throw new Error('SMTP_PASS is not configured');
  }

  return {
    host,
    port: Number(process.env.SMTP_PORT || 465),
    secure: parseBoolean(process.env.SMTP_SECURE, true),
    auth: { user, pass },
    from: from || user,
  };
}

function getTransporter() {
  const config = getSmtpConfig();
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
  });
}

async function sendOtpEmail({ to, subject, otp, purpose, expiresMinutes }) {
  const config = getSmtpConfig();
  const transporter = getTransporter();

  const text = `Your QuickCast OTP for ${purpose} is ${otp}. It expires in ${expiresMinutes} minutes.`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #0f172a;">
      <h2 style="margin-bottom: 8px;">QuickCast OTP</h2>
      <p style="margin: 0 0 12px;">Use this OTP for ${purpose}:</p>
      <p style="font-size: 26px; letter-spacing: 0.35em; font-weight: bold; margin: 0 0 12px;">${otp}</p>
      <p style="margin: 0;">This OTP expires in ${expiresMinutes} minutes.</p>
    </div>
  `;

  const result = await transporter.sendMail({
    from: config.from,
    to,
    subject,
    text,
    html,
  });

  if (!result?.messageId) {
    throw new Error('SMTP provider did not confirm email delivery request');
  }

  return result.messageId;
}

module.exports = { sendOtpEmail };