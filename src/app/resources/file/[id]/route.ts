import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { signedResourceUrl, type Resource } from "@/lib/resources";

// Opens or downloads a resource file. The row is read with the visitor's own Supabase client,
// so the database rules decide: Free Resources for anyone, Member Resources only for paying members,
// academy members and Bulls Club members.
export async function GET(req: NextRequest, ctx: RouteContext<"/resources/file/[id]">) {
  const { id } = await ctx.params;
  const session = await getSession();
  if (!session) return new NextResponse("Not configured", { status: 503 });
  const { data } = await session.supabase.from("resources")
    .select("id, audience, file_path, file_name, url").eq("id", id).maybeSingle<Pick<Resource, "id" | "audience" | "file_path" | "file_name" | "url">>();
  if (!data) {
    if (!session.user) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.search = `?next=${encodeURIComponent("/member-resources")}`;
      return NextResponse.redirect(url);
    }
    // Logged in but not allowed (or the item is gone): show the Member Resources page, which explains access.
    const url = req.nextUrl.clone();
    url.pathname = "/member-resources";
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (!data.file_path) return NextResponse.redirect(data.url!);
  const download = req.nextUrl.searchParams.has("download") ? (data.file_name || "download") : undefined;
  const signed = await signedResourceUrl(data.file_path, { download });
  if (!signed) return new NextResponse("File not available", { status: 404 });
  if (data.audience !== "free") {
    const res = NextResponse.redirect(signed);
    res.headers.set("X-Robots-Tag", "noindex");
    return res;
  }
  // Free Resources are served from this address (not a short-lived storage link),
  // so Google and AI assistants can read and index the file itself.
  const upstream = await fetch(signed);
  if (!upstream.ok || !upstream.body) return NextResponse.redirect(signed);
  const name = (data.file_name || "file").replace(/["\r\n]/g, "");
  const headers = new Headers({
    "Content-Type": upstream.headers.get("content-type") ?? "application/octet-stream",
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${name}"`,
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  });
  const len = upstream.headers.get("content-length");
  if (len) headers.set("Content-Length", len);
  return new Response(upstream.body, { headers });
}
