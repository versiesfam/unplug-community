import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";

export async function requireSport(slug: string) {
  const session = await getSession();
  if (!session?.user) notFound();
  const { data: sport } = await session.supabase
    .from("sports").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (!sport) notFound();
  return { session, sport };
}
