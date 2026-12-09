import { getDict } from "@/lib/i18n";
import { updatePassword } from "@/app/auth/actions";

export default async function ResetPage({ searchParams }: PageProps<"/reset">) {
  const { t, locale } = await getDict();
  const sp = await searchParams;
  const af = locale === "af";
  return (
    <div className="max-w-md mx-auto card space-y-4">
      <h1 className="text-3xl">{af ? "Nuwe wagwoord" : "New password"}</h1>
      {sp.error && (
        <p className="text-maroon">
          {sp.error === "short" ? (af ? "Minstens 8 karakters." : "At least 8 characters.") : String(sp.error)}
        </p>
      )}
      <form action={updatePassword} className="space-y-3">
        <label className="label">{t.password}<input className="input" name="password" type="password" minLength={8} required /></label>
        <button className="btn w-full">{t.save}</button>
      </form>
    </div>
  );
}
