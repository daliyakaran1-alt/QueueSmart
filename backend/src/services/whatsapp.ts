import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_WHATSAPP_NUMBER; // e.g., 'whatsapp:+14155238886'

let client: twilio.Twilio | null = null;

if (accountSid && authToken && accountSid !== 'your_twilio_account_sid') {
  try {
    client = twilio(accountSid, authToken);
    console.log('✅ Twilio WhatsApp client initialized successfully.');
  } catch (error) {
    console.warn('⚠️ Twilio initialization failed. WhatsApp notifications will be mocked.');
  }
} else {
  console.log('ℹ️ Twilio credentials missing or using placeholders. WhatsApp notifications will be mocked.');
}

/**
 * Sends an automated WhatsApp notification.
 * @param to Phone number (e.g., +919876543210)
 * @param message The message text to send
 */
export const sendWhatsAppNotification = async (to: string, message: string) => {
  if (!to || to.trim() === '') return false;

  const formattedTo = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
  
  if (!client || !twilioNumber) {
    console.log(`\n💬 [MOCK WHATSAPP TRACE] -> To: ${formattedTo}\n"${message}"\n`);
    return true; // Return true to simulate a successful send when mocking
  }

  try {
    const response = await client.messages.create({
      body: message,
      from: twilioNumber,
      to: formattedTo
    });
    console.log(`✅ WhatsApp message sent to ${formattedTo}. SID: ${response.sid}`);
    return true;
  } catch (error: any) {
    console.error(`❌ Failed to send WhatsApp to ${formattedTo}:`, error.message);
    return false;
  }
};
