import { redirect } from "next/navigation";
import { getDict, loc } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { saveProfile } from "./actions";

const PROVINCES = ["Gauteng", "Western Cape", "KwaZulu-Natal", "Eastern Cape", "Free State", "Limpopo", "Mpumalanga", "North West", "Northern Cape"];

export default async function SettingsPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const { locale, t } = await getDict();
  const p = session.profile;
  const [{ data: sports }, { data: mine }] = await Promise.all([
    session.supabase.from("sports").select("*").eq("is_active", true).order("sort_order"),
    session.supabase.from("profile_sports").select("sport_id").eq("profile_id", session.user.id),
  ]);
  const mySports = new Set((mine ?? []).map((s) => s.sport_id));
  return (
    <form action={saveProfile} className="max-w-lg card space-y-3">
      <h1 className="text-3xl">{t.settings}</h1>
      <label className="label">{t.fullName}<input name="full_name" className="input" defaultValue={p?.full_name} /></label>
      <label className="label">Club<input name="club" className="input" defaultValue={p?.club ?? ""} /></label>
      <label className="label">Province
        <select name="province" className="input" defaultValue={p?.province ?? ""}>
          <option value="">—</option>{PROVINCES.map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      <label className="label">Position<input name="position" className="input" defaultValue={p?.position ?? ""} /></label>
      <fieldset>
        <legend className="label">{t.chooseSport}</legend>
        {(sports ?? []).map((s) => (
          <label key={s.id} className="flex gap-2"><input type="checkbox" name="sports" value={s.id} defaultChecked={mySports.has(s.id)} /> {loc(s, "name", locale)}</label>
        ))}
      </fieldset>
      <label className="label">{t.language}
        <select name="locale" className="input" defaultValue={p?.locale ?? locale}>
          <option value="en">English</option><option value="af">Afrikaans</option>
        </select>
      </label>
      <button className="btn">{t.save}</button>
    </form>
  );
}
