const nodemailer = require('nodemailer');
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = require('../config/env');

let transporter = null;

if (SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

/**
 * Send an email reminder for an upcoming interview
 */
const sendInterviewReminder = async ({ to, candidateName, company, position, interviewDate }) => {
  if (!transporter) {
    console.warn('Email not configured — skipping reminder');
    return null;
  }

  const mailOptions = {
    from: `"JobTrackr" <${SMTP_USER}>`,
    to,
    subject: `🔔 Interview Reminder: ${position} at ${company}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Interview Reminder</h2>
        <p>Hi ${candidateName},</p>
        <p>This is a friendly reminder about your upcoming interview:</p>
        <div style="background: #f0f9ff; border-left: 4px solid #2563eb; padding: 16px; margin: 16px 0;">
          <p><strong>Position:</strong> ${position}</p>
          <p><strong>Company:</strong> ${company}</p>
          <p><strong>Date:</strong> ${new Date(interviewDate).toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
          })}</p>
        </div>
        <p>Good luck! 🍀</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
        <p style="color: #6b7280; font-size: 12px;">Sent by JobTrackr — AI Job Application Tracker</p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

module.exports = { sendInterviewReminder };
