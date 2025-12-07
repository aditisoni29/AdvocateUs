import nodemailer from 'nodemailer';
import twilio from 'twilio';

// Initialize AOL Mail transporter
const transporter = nodemailer.createTransport({
  host: 'smtp.aol.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.AOL_EMAIL_USER || process.env.MAIL_FROM || process.env.EMAIL_USER,
    pass: process.env.AOL_EMAIL_PASS || process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

// Initialize Twilio client
const twClient = twilio(process.env.TW_SID, process.env.TW_TOKEN);

/**
 * Send an email via AOL Mail.
 * @param {string} to - Recipient's email address
 * @param {string} subject - Email subject
 * @param {string} html - HTML body content
 * @returns {Promise<void>}
 */
export async function sendEmail(to, subject, html) {
  try {
    const fromEmail = process.env.AOL_EMAIL_USER || process.env.MAIL_FROM || process.env.EMAIL_USER;
    const mailOptions = {
      from: fromEmail,
      to,
      subject,
      html,
    };
    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Email delivery failed');
  }
}

/**
 * Send an SMS via Twilio.
 * @param {string} to - Recipient's phone number in E.164 format
 * @param {string} body - SMS body text
 * @returns {Promise<void>}
 */
export async function sendSMSReminder(to, body) {
  try {
    const message = await twClient.messages.create({
      to,
      from: process.env.TW_PHONE,
      body,
    });
    console.log(`SMS sent to ${to}, SID: ${message.sid}`);
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw new Error('SMS delivery failed');
  }
}
