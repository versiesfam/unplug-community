import { getDict } from "@/lib/i18n";
import { requestReset } from "@/app/auth/actions";

export default async function ForgotPage({ searchParams }: PageProps<"/forgot">) {
  const { t, locale } = await getDict();
  const sp = await searchParams;
  const af = locale === "af";
  return (
    <div className="max-w-md mx-auto card space-y-4">
      <h1 className="text-3xl">{af ? "Wagwoord vergeet" : "Forgot password"}</h1>
      {sp.sent ? (
        <p className="text-grass">
          {af ? "As daar 'n rekening vir daardie e-pos is, het ons 'n skakel gestuur." : "If there's an account for that email, we've sent a reset link."}
        </p>
      ) : (
        <form action={requestReset} className="space-y-3">
          <label className="label">{t.email}<input className="input" name="email" type="email" required /></label>
          <button className="btn w-full">{af ? "Stuur skakel" : "Send reset link"}</button>
        </form>
      )}
    </div>
  );
}
