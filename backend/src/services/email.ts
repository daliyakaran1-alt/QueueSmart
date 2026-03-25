import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;

let transporter: nodemailer.Transporter | null = null;

if (EMAIL_USER && EMAIL_PASS && EMAIL_USER !== 'your_email@gmail.com') {
  try {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS,
      },
    });
    console.log('✅ Email (Nodemailer) client initialized successfully.');
  } catch (error) {
    console.warn('⚠️ Nodemailer initialization failed. Email notifications will be mocked.');
  }
} else {
  console.log('ℹ️ Email credentials missing. Email notifications will be mocked (logged to console).');
}

/**
 * Sends an email notification.
 * @param to Recipient email address
 * @param subject Email subject line
 * @param html HTML body content
 */
export const sendEmailNotification = async (to: string, subject: string, html: string): Promise<boolean> => {
  if (!to || to.trim() === '') return false;

  if (!transporter) {
    console.log(`\n📧 [MOCK EMAIL] -> To: ${to}\n   Subject: ${subject}\n   Body: ${html.replace(/<[^>]*>/g, '')}\n`);
    return true;
  }

  try {
    await transporter.sendMail({
      from: `"QueueSmart" <${EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`✅ Email sent to ${to} — Subject: "${subject}"`);
    return true;
  } catch (error: any) {
    console.error(`❌ Failed to send email to ${to}:`, error.message);
    return false;
  }
};
