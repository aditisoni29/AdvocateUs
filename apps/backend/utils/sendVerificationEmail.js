// apps/backend/utils/sendVerificationEmail.js
import sgMail from "@sendgrid/mail";

export async function sendVerificationEmail(email, token) {
  // Initialize SendGrid
  sgMail.setApiKey(process.env.SENDGRID_KEY);

  const verificationUrl = `${process.env.FRONTEND_BASE_URL}/verify-email?token=${token}`;

  const msg = {
    to: email,
    from: process.env.MAIL_FROM,
    subject: "Verify Your Email - AdvocateUs",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to AdvocateUs!</h2>
        <p>Thank you for signing up. Please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 20px 0;">
          <a href="${verificationUrl}" style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
        </div>
        <p><strong>Verification Link:</strong> <a href="${verificationUrl}">${verificationUrl}</a></p>
        <p style="color: #666; font-size: 14px;">This link will expire in 15 minutes.</p>
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #999; font-size: 12px;">If you didn't create an account, please ignore this email.</p>
      </div>
    `
  };

  await sgMail.send(msg);
}
