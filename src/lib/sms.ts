// Sends text messages through Twilio when it is configured.
// Without Twilio (demo mode), messages are only logged, and the visitor's
// code is shown on screen so the flow can still be tried end to end.

import "server-only";

export function smsConfigured(): boolean {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER);
}

export async function sendSms(to: string, body: string): Promise<{ sent: boolean }> {
  if (!to) return { sent: false };
  if (!smsConfigured()) {
    console.log(`[sms:demo] to ${to.slice(0, -4).replace(/\d/g, "•")}${to.slice(-4)}: ${body}`);
    return { sent: false };
  }
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64");
  let res: Response;
  try {
    res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ To: to, From: process.env.TWILIO_FROM_NUMBER!, Body: body }),
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    // A texting outage shouldn't break the visit itself. Callers check `sent`.
    console.error("[sms] Couldn't reach Twilio", err);
    return { sent: false };
  }
  if (!res.ok) {
    console.error("[sms] Twilio error", res.status, await res.text().catch(() => ""));
    return { sent: false };
  }
  return { sent: true };
}

export function appUrl(path = ""): string {
  return `${(process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "")}${path}`;
}
