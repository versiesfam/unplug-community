import { kindOf } from "@/lib/groups";

/** A club's logo when it has one, otherwise its kind's icon. */
export function ClubBadge({ club, size = 28 }: { club: { kind?: string | null; logo_url?: string | null }; size?: number }) {
  if (club.logo_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={club.logo_url} alt="" width={size} height={size} className="inline-block object-contain align-middle shrink-0" style={{ width: size, height: size }} />;
  }
  return <span aria-hidden>{kindOf(club.kind).icon}</span>;
}
