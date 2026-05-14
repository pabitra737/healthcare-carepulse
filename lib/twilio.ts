import twilio from "twilio";

const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } =
  process.env;

const isTwilioConfigured =
  !!TWILIO_ACCOUNT_SID &&
  TWILIO_ACCOUNT_SID.startsWith("AC") &&
  !!TWILIO_AUTH_TOKEN &&
  !!TWILIO_PHONE_NUMBER;

let twilioClient: ReturnType<typeof twilio> | null = null;

if (isTwilioConfigured) {
  try {
    twilioClient = twilio(TWILIO_ACCOUNT_SID!, TWILIO_AUTH_TOKEN!);
  } catch (error) {
    console.warn(
      "Twilio is configured incorrectly. SMS delivery is disabled.",
      error
    );
    twilioClient = null;
  }
}

export const sendTwilioSMS = async (to: string, body: string) => {
  if (!isTwilioConfigured || !twilioClient) {
    console.warn("Twilio is not configured. Skipping SMS delivery.");
    return null;
  }

  try {
    return await twilioClient.messages.create({
      body,
      from: TWILIO_PHONE_NUMBER!,
      to,
    });
  } catch (error) {
    console.error("Twilio SMS send failed:", error);
    return null;
  }
};
