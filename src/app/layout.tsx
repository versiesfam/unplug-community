import { MinistryLogo } from "@/components/MinistryLogo";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { getDict } from "@/lib/i18n";
import { getSession, isConfigured } from "@/lib/session";
import { setLocale, signOut } from "@/app/actions";
import { Avatar } from "@/components/Avatar";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | Softball and flag football in South Africa`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "softball South Africa", "sagtebal", "flag football South Africa", "vlagvoetbal", "softball community",
    "softball coaching course", "softball umpire course", "TSSA softball", "TSA softball", "Pretoria softball",
    "3D Coaching", "Unplug Sports", "Unplug Academy", "Bulls Club softball",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Softball and flag football in South Africa`,
    description: SITE_DESCRIPTION,
    locale: "en_ZA",
    alternateLocale: ["af_ZA"],
    images: [{ url: "/logo-og.png", width: 500, height: 500, alt: "Unplug Sports logo" }],
  },
  twitter: { card: "summary", title: SITE_NAME, description: SITE_DESCRIPTION, images: ["/logo-og.png"] },
  manifest: "/manifest.webmanifest",
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = { themeColor: "#16224f", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getDict();
  const session = await getSession();
  const user = session?.user;
  const isAdmin = session?.roles.includes("admin");
  // Parent authorisation requests waiting for this member (matched on their email).
  const { count: parentRequests } = user?.email
    ? await session!.supabase.from("guardian_requests").select("id", { count: "exact", head: true })
        .eq("status", "pending").eq("parent_email", user.email.toLowerCase())
    : { count: 0 };
  const showChildren = Boolean(parentRequests) || session?.roles.includes("parent");

  return (
    <html lang={locale === "af" ? "af-ZA" : "en-ZA"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Barlow:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen">
        <header className="bg-ink text-white">
          <div className="mx-auto max-w-6xl px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/" className="display text-xl text-white no-underline">
              Unplug <span className="text-[#e8606f]">Sports</span> Community
            </Link>
            <nav className="flex flex-wrap gap-4 text-sm font-semibold">
              <Link href="/about">{locale === "af" ? "Oor ons" : "About"}</Link>
              <Link href="/faq">{locale === "af" ? "Vrae" : "FAQ"}</Link>
              <Link href="/directory">{locale === "af" ? "Gids" : "Directory"}</Link>
              <Link href="/leagues">{locale === "af" ? "Ligas" : "Leagues"}</Link>
              <Link href="/events">{locale === "af" ? "Geleenthede" : "Events"}</Link>
              <Link href="/resources">{locale === "af" ? "Gratis hulpbronne" : "Free Resources"}</Link>
            </nav>
            {user && (
              <nav className="flex flex-wrap gap-4 text-sm font-semibold">
                <Link href="/ministry" className="inline-flex items-center gap-1"><MinistryLogo size={20} /> Unplug {locale === "af" ? "Bediening" : "Ministry"}</Link>
                <Link href="/members">{t.members}</Link>
                <Link href="/member-resources">{locale === "af" ? "Lid-hulpbronne" : "Member Resources"}</Link>
                <Link href="/leaderboard">{t.leaderboard}</Link>
                <Link href="/membership">{t.membership}</Link>
                {showChildren && <Link href="/parent">{locale === "af" ? "My kinders" : "My children"}</Link>}
                {isAdmin && <Link href="/admin">{t.admin}</Link>}
              </nav>
            )}
            <div className="ml-auto flex items-center gap-3 text-sm">
              <form action={setLocale}>
                <input type="hidden" name="locale" value={locale === "en" ? "af" : "en"} />
                <button className="underline" aria-label={t.language}>
                  {locale === "en" ? "Afrikaans" : "English"}
                </button>
              </form>
              {user ? (
                <>
                  <Link href="/settings" className="font-semibold inline-flex items-center gap-2">
                    <Avatar name={session?.profile?.full_name ?? ""} url={session?.profile?.avatar_url} size={28} />
                    {session?.profile?.full_name || t.settings}
                  </Link>
                  <form action={signOut}><button className="underline">{t.logout}</button></form>
                </>
              ) : (
                <>
                  <Link href="/login" className="font-semibold">{t.login}</Link>
                  <Link href="/signup" className="btn !py-1.5">{t.join}</Link>
                </>
              )}
            </div>
          </div>
        </header>
        {Boolean(parentRequests) && (
          <p className="bg-maroon text-white text-sm px-4 py-2 text-center">
            {locale === "af"
              ? <>Jy het {parentRequests} ouer-toestemmingsversoek(e). <Link href="/parent" className="underline text-white font-semibold">Gaan kyk</Link></>
              : <>You have {parentRequests} parent authorisation request(s). <Link href="/parent" className="underline text-white font-semibold">Review now</Link></>}
          </p>
        )}
        {!isConfigured() && (
          <p className="bg-amber-100 text-amber-900 text-sm px-4 py-2 text-center">{t.notConfigured}</p>
        )}
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
        <footer className="text-center text-sm text-muted py-8">
          {t.pillars} · {t.tagline} · <a href="https://unplugsports.co.za">unplugsports.co.za</a>
        </footer>
      </body>
    </html>
  );
}
