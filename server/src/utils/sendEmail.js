const nodemailer = require("nodemailer");
const env = require("../config/env");

let transporter;

const getTransporter = () => {
  if (transporter) return transporter;

  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });

  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  const mailTransporter = getTransporter();
  if (!mailTransporter) {
    console.warn(`[email] SMTP is not configured. Skipped email to ${to}`);
    return;
  }

  await mailTransporter.sendMail({
    from: env.emailFrom,
    to,
    subject,
    html,
    text,
  });
};

module.exports = sendEmail;
