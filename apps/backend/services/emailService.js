// services/emailService.js

import nodemailer from "nodemailer";

// Debug: Log environment variables (remove in production)
console.log('🔍 Email Service Debug:');
console.log('GMAIL_USER:', process.env.GMAIL_USER || 'NOT SET');
console.log('GMAIL_APP_PASSWORD:', process.env.GMAIL_APP_PASSWORD ? 'Set (length: ' + process.env.GMAIL_APP_PASSWORD.length + ')' : 'NOT SET');
console.log('EMAIL_FROM:', process.env.EMAIL_FROM || 'NOT SET');
console.log('🔍 End Email Service Debug');

// Create transporter function instead of creating it at module load time
const createTransporter = () => {
  const authConfig = {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  };

  console.log('🔍 Creating transporter with Auth Config:', {
    user: authConfig.user || 'MISSING',
    pass: authConfig.pass ? 'SET (length: ' + authConfig.pass.length + ')' : 'MISSING'
  });

  return nodemailer.createTransport({
    service: "gmail",
    auth: authConfig,
  });
};



export const sendEmail = (to, subject, htmlBody, pdfPath = null, pdfFilename = null) => {
  // Create transporter at send time, not at module load time
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.EMAIL_FROM, // e.g. "no-reply@yourapp.com"
    to,
    subject,
    html: htmlBody,
  };

  // If pdfPath is provided, attach the file
  if (pdfPath && pdfFilename) {
    mailOptions.attachments = [
      {
        filename: pdfFilename,
        path: pdfPath,
        contentType: 'application/pdf'
      }
    ];
  }

  return transporter.sendMail(mailOptions);
};
