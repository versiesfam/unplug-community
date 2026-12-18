import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { signup } from "@/app/auth/actions";
import { AgeFields } from "@/components/AgeFields";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Join the community",
  description: "Create a free Unplug Sports Community account as a player, parent, coach, umpire or scorer.",
  alternates: { canonical: "/signup" },
};

const ROLES = {
  en: { player: "Player", parent: "Parent", coach: "Coach", umpire: "Umpire", scorer: "Scorer" },
  af: { player: "Speler", parent: "Ouer", coach: "Afrigter", umpire: "Skeidsregter", scorer: "Teller" },
};

const ERRORS = {
  en: {
    parent: "Please give your parent or guardian's name and email.",
    sameEmail: "Use your parent or guardian's own email address, not yours.",
    dob: "Please enter a valid date of birth.",
    exists: "This email address already has an account. Please log in instead, or use a different email.",
  },
  af: {
    parent: "Gee asseblief jou ouer of voog se naam en e-pos.",
    sameEmail: "Gebruik jou ouer of voog se eie e-posadres, nie joune nie.",
    dob: "Voer asseblief 'n geldige geboortedatum in.",
    exists: "Hierdie e-posadres het reeds 'n rekening. Meld eerder aan, of gebruik 'n ander e-pos.",
  },
};

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const { t, locale } = await getDict();
  const sp = await searchParams;
  const asParent = sp.as === "parent";
  const next = typeof sp.next === "string" && sp.next.startsWith("/") ? sp.next : "";
  const err = String(sp.error ?? "");
  const errText = (ERRORS[locale] as Record<string, string>)[err] ?? err;
  return (
    <div className="max-w-md mx-auto card space-y-4">
      <h1 className="text-3xl">{t.signup}</h1>
      {asParent && (
        <p className="text-sm">
          {locale === "af"
            ? "Skep jou ouerrekening met die e-posadres waarheen ons die versoek gestuur het. Daarna kan jy jou kind se rekening goedkeur."
            : "Create your parent account with the email address we sent the request to. Then you can approve your child's account."}
        </p>
      )}
      {err && <p className="text-maroon">{errText}</p>}
      <form action={signup} className="space-y-3">
        {next && <input type="hidden" name="next" value={next} />}
        <label className="label">{t.fullName}<input className="input" name="full_name" required /></label>
        <label className="label">{t.email}<input className="input" name="email" type="email" required defaultValue={typeof sp.email === "string" ? sp.email : ""} /></label>
        <label className="label">{t.password}<input className="input" name="password" type="password" minLength={8} required /></label>
        <AgeFields af={locale === "af"} />
        <label className="label">
          {t.role}
          <select className="input" name="role" defaultValue={asParent ? "parent" : "player"}>
            {Object.entries(ROLES[locale]).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <p className="text-sm text-muted">{t.minorNotice}</p>
        <button className="btn w-full">{t.signup}</button>
      </form>
      <p className="text-sm"><Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}>{t.login}</Link></p>
    </div>
  );
}
