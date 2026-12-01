import twilio from "twilio";

export async function sendEmergencySms(contact, incident) {
  if (process.env.SMS_ENABLED !== "true") return "SMS disabled (demo mode)";
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } = process.env;
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
    throw new Error("Twilio configuration is incomplete");
  }
  const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  const text = `MediQuick test alert: ${incident.patientName} has triggered an SOS. Location: ${incident.location.mapsUrl}. Please contact them. This is an automated message; verify the situation.`;
  await client.messages.create({ body: text, from: TWILIO_PHONE_NUMBER, to: contact.phone });
  return "SMS submitted to provider";
}
