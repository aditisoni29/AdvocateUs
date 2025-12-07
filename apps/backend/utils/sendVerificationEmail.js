// apps/backend/utils/sendVerificationEmail.js
import nodemailer from 'nodemailer';

export async function sendVerificationEmail(email, token) {
  const transporter = nodemailer.createTransport({
    host: 'smtp.aol.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.AOL_EMAIL_USER || process.env.SMTP_EMAIL || process.env.EMAIL_USER,
      pass: process.env.AOL_EMAIL_PASS || process.env.SMTP_PASSWORD || process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  const verificationUrl = `${process.env.FRONTEND_BASE_URL}/verify-email?token=${token}`;
  const fromEmail = process.env.AOL_EMAIL_USER || process.env.SMTP_EMAIL || process.env.EMAIL_USER;

  const mailOptions = {
    from: `"AdvocateUs Support" <${fromEmail}>`,
    to: email,
    subject: 'Verify Your Email - AdvocateUs',
    html: `
      <h2>Welcome to AdvocateUs!</h2>
      <p>Click the link below to verify your email:</p>
      <a href="${verificationUrl}">Verify Email</a>
      <p>This link will expire in 15 minutes.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
}
