import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { signup } from "@/app/auth/actions";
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

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const { t, locale } = await getDict();
  const sp = await searchParams;
  return (
    <div className="max-w-md mx-auto card space-y-4">
      <h1 className="text-3xl">{t.signup}</h1>
      {sp.error && <p className="text-maroon">{String(sp.error)}</p>}
      <form action={signup} className="space-y-3">
        <label className="label">{t.fullName}<input className="input" name="full_name" required /></label>
        <label className="label">{t.email}<input className="input" name="email" type="email" required /></label>
        <label className="label">{t.password}<input className="input" name="password" type="password" minLength={8} required /></label>
        <label className="label">{t.dob}<input className="input" name="date_of_birth" type="date" required /></label>
        <label className="label">
          {t.role}
          <select className="input" name="role" defaultValue="player">
            {Object.entries(ROLES[locale]).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <p className="text-sm text-muted">{t.minorNotice}</p>
        <button className="btn w-full">{t.signup}</button>
      </form>
      <p className="text-sm"><Link href="/login">{t.login}</Link></p>
    </div>
  );
}
