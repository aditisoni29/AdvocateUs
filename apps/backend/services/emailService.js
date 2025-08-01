// services/emailService.js

import sgMail from "@sendgrid/mail";
import fs from "fs";

// Initialize SendGrid
sgMail.setApiKey(process.env.SENDGRID_KEY);

export const sendEmail = async (to, subject, htmlBody, pdfPath = null, pdfFilename = null) => {
  const msg = {
    to,
    from: process.env.MAIL_FROM,
    subject,
    html: htmlBody,
  };

  // If pdfPath is provided, attach the file
  if (pdfPath && pdfFilename) {
    msg.attachments = [
      {
        filename: pdfFilename,
        content: fs.readFileSync(pdfPath).toString('base64'),
        type: 'application/pdf',
        disposition: 'attachment'
      }
    ];
  }

  try {
    await sgMail.send(msg);
    console.log(`Email sent successfully to ${to}`);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Email delivery failed');
  }
};

// Helper function for password reset emails
export const sendPasswordResetEmail = async (to, resetUrl) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Password Reset Request</h2>
      <p>You are receiving this email because you (or someone else) has requested the reset of a password.</p>
      <p>Please click on the following link, or paste this into your browser to complete the process:</p>
      <div style="text-align: center; margin: 20px 0;">
        <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
      </div>
      <p><strong>Reset Link:</strong> <a href="${resetUrl}">${resetUrl}</a></p>
      <p style="color: #666; font-size: 14px;">If you did not request this, please ignore this email and your password will remain unchanged.</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
      <p style="color: #999; font-size: 12px;">This link will expire in 1 hour.</p>
    </div>
  `;

  return sendEmail(to, 'Password Reset Request', html);
};

// Helper function for verification emails
export const sendVerificationEmail = async (to, verificationUrl) => {
  const html = `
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
  `;

  return sendEmail(to, 'Verify Your Email - AdvocateUs', html);
};
