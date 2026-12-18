import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const isPublic =
    path === "/" || path.startsWith("/login") || path.startsWith("/signup") || path.startsWith("/forgot") || path.startsWith("/about") || path.startsWith("/faq") || path.startsWith("/directory") || path === "/events" || path === "/leagues" || path.startsWith("/leagues/") || path === "/resources" || path.startsWith("/resources/") ||
    path.startsWith("/auth") || path.startsWith("/api/payfast") || path.startsWith("/membership");

  // Visitors who are not logged in see a public overview on a sport's main page (/softball, /flag-football),
  // so Google and AI assistants can read it. Members still get the community feed at the same address.
  const seg = /^\/([a-z0-9-]+)$/.exec(path)?.[1];
  if (!data.user && !isPublic && seg) {
    const { data: sport } = await supabase.from("sports").select("slug").eq("slug", seg).eq("is_active", true).maybeSingle();
    if (sport) {
      const url = request.nextUrl.clone();
      url.pathname = `/sport-overview/${seg}`;
      return NextResponse.rewrite(url);
    }
  }

  if (!data.user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  // Under-18 members can only use the community once a parent or guardian has approved them.
  const consentFree = ["/pending", "/auth", "/login", "/signup", "/forgot", "/reset", "/about", "/api"];
  if (data.user && !consentFree.some((p) => path.startsWith(p))) {
    const { data: me } = await supabase.from("profiles").select("is_minor, consent_status").eq("id", data.user.id).maybeSingle();
    if (me?.is_minor && me.consent_status && me.consent_status !== "approved") {
      const url = request.nextUrl.clone();
      url.pathname = "/pending";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }
  return response;
}
