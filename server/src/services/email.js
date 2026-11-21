import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });

  return transporter;
}

export async function sendPasswordResetEmail(to, code) {
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  await getTransporter().sendMail({
    from,
    to,
    subject: `Your Unpack AI password reset code: ${code}`,
    text: `Your password reset code is ${code}. It expires in 10 minutes.\n\nIf you didn't request this, you can ignore this email - your password will not be changed.`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #0F3B2A;">Reset your password</h2>
        <p>Your password reset code is:</p>
        <p style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #0F3B2A;">${code}</p>
        <p style="color: #666;">This code expires in 10 minutes. If you didn't request this, you can safely ignore this email - your password will not be changed.</p>
      </div>
    `,
  });
}

export async function sendOtpEmail(to, code) {
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  await getTransporter().sendMail({
    from,
    to,
    subject: `Your Unpack AI verification code: ${code}`,
    text: `Your verification code is ${code}. It expires in 10 minutes.\n\nIf you didn't request this, you can ignore this email.`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #0F3B2A;">Verify your email</h2>
        <p>Your verification code is:</p>
        <p style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #0F3B2A;">${code}</p>
        <p style="color: #666;">This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}