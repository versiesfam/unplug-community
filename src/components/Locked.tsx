import Link from "next/link";
import type { Dict } from "@/lib/i18n";

export function Locked({ t }: { t: Dict }) {
  return (
    <div className="card text-center space-y-2">
      <p className="display text-xl">{t.locked}</p>
      <p className="text-muted">{t.lockedBody}</p>
      <Link href="/membership" className="btn">{t.upgrade}</Link>
    </div>
  );
}
