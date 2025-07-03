// services/emailService.js

import nodemailer from "nodemailer";
import fs from "fs";

const transporter = nodemailer.createTransport({
  service: "SendGrid",
  auth: {
    user: process.env.SENDGRID_USERNAME,
    pass: process.env.SENDGRID_PASSWORD,
  },
});

export const sendEmail = (to, subject, htmlBody, pdfPath = null, pdfFilename = null) => {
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
