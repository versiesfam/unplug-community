import { createServiceClient } from "@/lib/supabase/server";
import { sendMail } from "@/lib/mail";
import type { Locale } from "@/lib/i18n";

export function ageOn(dob: string, today = new Date()) {
  const d = new Date(dob + "T00:00:00");
  if (Number.isNaN(d.getTime())) return null;
  let age = today.getFullYear() - d.getFullYear();
  const m = today.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
  return age;
}

export const consentText = (child: string, af: boolean) =>
  af
    ? `Ek is die ouer of wettige voog van ${child}. Ek gee toestemming dat Unplug Sports Company ${child} se persoonlike inligting (naam, geboortedatum, profiel, foto's en plasings) verwerk sodat ${child} aan die Unplug Sports Community kan deelneem. Ek kan hierdie toestemming enige tyd op hierdie bladsy terugtrek.`
    : `I am the parent or legal guardian of ${child}. I consent to Unplug Sports Company processing ${child}'s personal information (name, date of birth, profile, photos and posts) so that ${child} can take part in the Unplug Sports Community. I can withdraw this consent at any time on this page.`;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Emails the parent on a guardian request. Returns null when sent, otherwise the reason it wasn't. */
export async function emailParent(requestId: string, origin: string, locale: Locale): Promise<string | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return "SUPABASE_SERVICE_ROLE_KEY is not set in Vercel";
  const db = createServiceClient();
  const { data: r, error } = await db.from("guardian_requests")
    .select("child_name, parent_name, parent_email, parent_id, status").eq("id", requestId).maybeSingle();
  if (error) {
    console.error("emailParent lookup failed", error);
    return `Database error (check SUPABASE_SERVICE_ROLE_KEY): ${error.message}`;
  }
  if (!r) return "Request not found";
  if (r.status !== "pending") return "Request is no longer pending";
  const af = locale === "af";
  const hasAccount = Boolean(r.parent_id);
  const link = hasAccount
    ? `${origin}/parent`
    : `${origin}/signup?as=parent&email=${encodeURIComponent(r.parent_email)}&next=/parent`;
  const subject = af
    ? `${r.child_name} vra jou toestemming om by Unplug Sports Community aan te sluit`
    : `${r.child_name} needs your permission to join Unplug Sports Community`;
  const lines = af
    ? [
        `Hallo ${r.parent_name},`,
        `${r.child_name} het by die Unplug Sports Community aangesluit en het jou toestemming as ouer of voog nodig, omdat hulle jonger as 18 is.`,
        hasAccount
          ? "Meld aan by jou rekening om die versoek goed te keur of af te keur:"
          : "Skep 'n gratis ouerrekening met hierdie e-posadres, en keur dan die versoek goed of af:",
        link,
        "Totdat jy goedkeur, kan die rekening nie gebruik word nie. As jy nie weet waaroor dit gaan nie, kan jy hierdie e-pos ignoreer.",
        "Unplug Sports Community",
      ]
    : [
        `Hi ${r.parent_name},`,
        `${r.child_name} has signed up to the Unplug Sports Community and needs your permission as parent or guardian, because they are under 18.`,
        hasAccount
          ? "Log in to your account to approve or decline the request:"
          : "Create a free parent account with this email address, then approve or decline the request:",
        link,
        "Until you approve, the account can't be used. If you don't know what this is about, you can ignore this email.",
        "Unplug Sports Community",
      ];
  const text = lines.join("\n\n");
  const html = lines
    .map((l) => (l === link ? `<p><a href="${esc(link)}">${esc(link)}</a></p>` : `<p>${esc(l)}</p>`))
    .join("");
  return sendMail(r.parent_email, subject, text, html);
}
