import nodemailer from "nodemailer";

/** True when SMTP settings are present (same mailbox Supabase uses for auth emails). */
export const mailConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/** Sends one email. Never throws: returns null when sent, otherwise the reason it wasn't. */
export async function sendMail(to: string, subject: string, text: string, html: string): Promise<string | null> {
  if (!mailConfigured()) return "SMTP_HOST, SMTP_USER or SMTP_PASS is not set in Vercel";
  const port = Number(process.env.SMTP_PORT || 465);
  try {
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST?.trim(),
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER?.trim(), pass: process.env.SMTP_PASS?.trim() },
    });
    await transport.sendMail({
      from: process.env.SMTP_FROM || `Unplug Sports Community <${process.env.SMTP_USER}>`,
      to, subject, text, html,
    });
    return null;
  } catch (e) {
    console.error("sendMail failed", e);
    return `SMTP error: ${e instanceof Error ? e.message : String(e)}`;
  }
}
