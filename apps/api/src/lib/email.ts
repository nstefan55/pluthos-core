// SPDX-License-Identifier: AGPL-3.0-only
import type { Env } from "../env";

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export type SendEmail = (message: EmailMessage) => Promise<void>;

/**
 * The one email adapter (decision N10 part 7). Resend on the public instance;
 * without a key (local dev) the message is logged instead of sent. An SMTP adapter
 * for self-hosters plugs in here later.
 */
export function createEmailSender(env: Env): SendEmail {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) {
    return async (message) => {
      console.log(`[email:dev] to=${message.to} subject="${message.subject}"\n${message.text}`);
    };
  }
  const from = env.EMAIL_FROM ?? "Pluthos <no-reply@example.com>";
  return async (message) => {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: message.to, subject: message.subject, text: message.text }),
    });
    if (!response.ok) {
      throw new Error(`Email send failed with status ${response.status}`);
    }
  };
}
