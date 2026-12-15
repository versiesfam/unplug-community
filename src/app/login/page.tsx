import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { login } from "@/app/auth/actions";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: true } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { t, locale } = await getDict();
  const sp = await searchParams;
  return (
    <div className="max-w-md mx-auto card space-y-4">
      <h1 className="text-3xl">{t.login}</h1>
      {sp.checkEmail && (
        <p className="text-grass">
          {locale === "af" ? "Kyk in jou e-pos om jou rekening te bevestig." : "Check your email to confirm your account."}
          {sp.minor && (locale === "af"
            ? " Ons het ook jou ouer of voog gevra om jou rekening goed te keur."
            : " We have also asked your parent or guardian to approve your account.")}
        </p>
      )}
      {sp.error && <p className="text-maroon">{String(sp.error)}</p>}
      <form action={login} className="space-y-3">
        <input type="hidden" name="next" value={String(sp.next ?? "/")} />
        <label className="label">{t.email}<input className="input" name="email" type="email" required /></label>
        <label className="label">{t.password}<input className="input" name="password" type="password" required /></label>
        <button className="btn w-full">{t.login}</button>
      </form>
      <p className="text-sm">
        <Link href={sp.next && String(sp.next) !== "/" ? `/signup?next=${encodeURIComponent(String(sp.next))}` : "/signup"}>{t.signup}</Link> ·{" "}
        <Link href="/forgot">{locale === "af" ? "Wagwoord vergeet?" : "Forgot password?"}</Link>
      </p>
    </div>
  );
}
