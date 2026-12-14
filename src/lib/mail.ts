import nodemailer from "nodemailer";

/** True when SMTP settings are present (same mailbox Supabase uses for auth emails). */
export const mailConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/** Sends one email. Returns false (and never throws) when SMTP is not set up or sending fails. */
export async function sendMail(to: string, subject: string, text: string, html: string) {
  if (!mailConfigured()) return false;
  const port = Number(process.env.SMTP_PORT || 465);
  try {
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transport.sendMail({
      from: process.env.SMTP_FROM || `Unplug Sports Community <${process.env.SMTP_USER}>`,
      to, subject, text, html,
    });
    return true;
  } catch (e) {
    console.error("sendMail failed", e);
    return false;
  }
}
