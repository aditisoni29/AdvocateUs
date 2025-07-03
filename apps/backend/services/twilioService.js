// services/twilioService.js
import 'dotenv/config'; // ← this loads your .env into process.env
import twilio from "twilio";


const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

export const sendWhatsAppMessage = (toPhoneNumber, message) => {
  return client.messages.create({
    body: message,
    from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`, // must be a verified number
    to: `whatsapp:${toPhoneNumber}`,
  });
};
