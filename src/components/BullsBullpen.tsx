import Image from "next/image";
import { STATS_DIR } from "@/lib/bulls-roster";

/** The Minions, in the order and spelling of Coach's cartoons.html (files minions-<slug>.png). */
const MINIONS: { slug: string; name: string }[] = [
  { slug: "reikantse", name: "Reikantse" },
  { slug: "anrone", name: "Anroné" },
  { slug: "althea", name: "Althea" },
  { slug: "lianey", name: "Lianey" },
  { slug: "wanri", name: "Wanri" },
  { slug: "mia", name: "Mia" },
  { slug: "miane", name: "Miane" },
  { slug: "thando", name: "Thando" },
  { slug: "gerhard", name: "Gerhard" },
  { slug: "leroy", name: "Leroy" },
];

/** Bullpen tab of the Bulls Club: the Minions profile pictures. */
export function BullsBullpen({ af }: { af: boolean }) {
  return (
    <div className="card space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Minions</h3>
        <p className="text-sm text-muted">{MINIONS.length} {af ? "profiele" : "profiles"}</p>
      </div>
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
        {MINIONS.map((m) => (
          <a key={m.slug} href={`${STATS_DIR}/minions-${m.slug}.png`} target="_blank" rel="noreferrer"
            className="rounded-xl border-2 border-line bg-white overflow-hidden flex flex-col">
            <div className="relative w-full bg-[#061931]" style={{ aspectRatio: "2 / 3" }}>
              <Image src={`${STATS_DIR}/minions-${m.slug}.png`} alt={m.name} fill sizes="(max-width: 640px) 50vw, 220px" className="object-cover" />
            </div>
            <p className="p-3 font-semibold leading-tight">{m.name}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
