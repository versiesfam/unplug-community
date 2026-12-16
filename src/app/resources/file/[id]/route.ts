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
  return NextResponse.redirect(signed);
}
