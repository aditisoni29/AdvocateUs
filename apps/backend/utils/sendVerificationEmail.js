import nodemailer from 'nodemailer';

const sendVerificationEmail = async (email, token) => {
  const link = `${process.env.CLIENT_URL}/verify-email?token=${token}`;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: '"AdvocateUs" <no-reply@advocateus.com>',
    to: email,
    subject: 'Verify Your Email Address',
    html: `
      <p>Hello,</p>
      <p>Thanks for signing up. Please click the link below to verify your email:</p>
      <a href="${link}">${link}</a>
      <p>This link will expire in 1 day.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};

export default sendVerificationEmail;
