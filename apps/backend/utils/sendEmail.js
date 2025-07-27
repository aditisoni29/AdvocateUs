import nodemailer from 'nodemailer';

const sendEmail = async ({ to, subject, html }) => {
  // Log recipient email
  console.log("Sending email to:", to);

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME}" <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    };

    // Attempt to send email
    const info = await transporter.sendMail(mailOptions);

    // Log success info
    console.log("Email sent successfully");
    console.log("Message ID:", info.messageId);
  } catch (error) {
    // Log error info
    console.error("Error sending email:", error);
    throw new Error("Email could not be sent");
  }
};

export default sendEmail;
