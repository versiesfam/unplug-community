import { sendMail } from "@/lib/mail";

/** Where admin alerts go. Override with ADMIN_NOTIFY_EMAIL in Vercel (comma-separated for more than one). */
export const adminNotifyEmail = () => process.env.ADMIN_NOTIFY_EMAIL?.trim() || "community@unplugsports.co.za";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/**
 * Emails the admin mailbox about something that happened (new member, join request, EFT order).
 * Never throws and never blocks the user's action: failures are only logged.
 */
export async function notifyAdmin(subject: string, rows: [string, string][], link?: { label: string; url: string }) {
  const text = [...rows.map(([k, v]) => `${k}: ${v}`), ...(link ? ["", `${link.label}: ${link.url}`] : [])].join("\n");
  const html =
    `<table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">` +
    rows.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${esc(k)}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("") +
    `</table>` +
    (link ? `<p style="font-family:sans-serif;font-size:14px"><a href="${esc(link.url)}">${esc(link.label)}</a></p>` : "");
  const error = await sendMail(adminNotifyEmail(), `[Community] ${subject}`, text, html);
  if (error) console.error("notifyAdmin not sent:", subject, error);
}
