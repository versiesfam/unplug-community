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
];

/** Coaches & Managers: Gerhard and Leroy (Minions pictures), Riaan and Riehet (from the cartoons page). */
const COACHES: { file: string; name: string }[] = [
  { file: "minions-gerhard.png", name: "Gerhard" },
  { file: "minions-leroy.png", name: "Leroy" },
  { file: "riaan.png", name: "Riaan" },
  { file: "riehet.png", name: "Riehet" },
];

function PictureGrid({ title, count, people }: { title: string; count: string; people: { file: string; name: string }[] }) {
  return (
    <div className="card space-y-4">
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted">{count}</p>
      </div>
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
        {people.map((m) => (
          <a key={m.file} href={`${STATS_DIR}/${m.file}`} target="_blank" rel="noreferrer"
            className="rounded-xl border-2 border-line bg-white overflow-hidden flex flex-col">
            <div className="relative w-full bg-[#061931]" style={{ aspectRatio: "2 / 3" }}>
              <Image src={`${STATS_DIR}/${m.file}`} alt={m.name} fill sizes="(max-width: 640px) 50vw, 220px" className="object-cover" />
            </div>
            <p className="p-3 font-semibold leading-tight">{m.name}</p>
          </a>
        ))}
      </div>
    </div>
  );
}

/** Bullpen tab of the Bulls Club: the Minions profile pictures. */
export function BullsBullpen({ af }: { af: boolean }) {
  return <PictureGrid title="Minions" count={`${MINIONS.length} ${af ? "profiele" : "profiles"}`}
    people={MINIONS.map((m) => ({ file: `minions-${m.slug}.png`, name: m.name }))} />;
}

/** Coaches & Managers tab of the Bulls Club. */
export function BullsCoaches({ af }: { af: boolean }) {
  return <PictureGrid title={af ? "Afrigters & Bestuurders" : "Coaches & Managers"} count={`${COACHES.length} ${af ? "profiele" : "profiles"}`} people={COACHES} />;
}
