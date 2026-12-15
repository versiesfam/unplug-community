import Image from "next/image";
import Link from "next/link";
import { POSITIONS, ROSTER_SOURCE, ROSTER_TEAMS, STATS_DIR, avgText, topPositions, type RosterPlayer } from "@/lib/bulls-roster";

type Card = RosterPlayer & { teams: { name: string; guest: boolean }[] };

const outs = (ip: number) => Math.floor(ip) * 3 + Math.round((ip % 1) * 10);
const ipText = (o: number) => `${Math.floor(o / 3)}${o % 3 ? `.${o % 3}` : ""}`;

/** Every player once, with her numbers added up over the Bulls teams she played for. */
function allPlayers(): Card[] {
  const map = new Map<string, Card>();
  for (const team of ROSTER_TEAMS) {
    for (const p of team.players) {
      const c = map.get(p.name);
      if (!c) {
        map.set(p.name, { ...p, innings: [...p.innings], pitching: p.pitching && { ...p.pitching }, teams: [{ name: team.name, guest: p.guest }] });
        continue;
      }
      c.teams.push({ name: team.name, guest: p.guest });
      for (const k of ["games", "pa", "ab", "h", "hr", "bb", "sb", "k", "rbi", "r"] as const) c[k] += p[k];
      c.innings = c.innings.map((n, i) => n + (p.innings[i] ?? 0));
      if (!p.guest) { c.guest = false; c.number = p.number ?? c.number; }
      c.image = c.image ?? p.image;
      if (p.pitching) {
        if (!c.pitching) c.pitching = { ...p.pitching };
        else {
          const o = outs(c.pitching.ip) + outs(p.pitching.ip);
          const er = c.pitching.er + p.pitching.er;
          c.pitching = { ip: Number(ipText(o)), k: c.pitching.k + p.pitching.k, er, era: o ? ((er * 21) / o).toFixed(3) : "" };
        }
      }
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="text-center">
      <div className="font-semibold">{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-muted">{label}</div>
    </div>
  );
}

function PlayerCard({ p, af }: { p: Card; af: boolean }) {
  const [first, second] = topPositions(p.innings);
  const pos = (x?: { pos: number; innings: number }) =>
    x ? (
      <>
        <b>{POSITIONS[x.pos].short}</b>
        <span className="hidden sm:inline"> · {af ? POSITIONS[x.pos].af : POSITIONS[x.pos].en}</span> ({x.innings} inn)
      </>
    ) : "-";
  const number = p.number != null ? `#${p.number}` : "#-";
  return (
    <article className="rounded-xl border-2 border-line bg-white overflow-hidden flex flex-col">
      <div className="relative w-full bg-[#061931]" style={{ aspectRatio: "2 / 3", containerType: "inline-size" }}>
        {p.image ? (
          <Image src={`${STATS_DIR}/${p.image}.png`} alt={`${p.name} ${number}`} fill sizes="(max-width: 640px) 50vw, 220px" className="object-cover" />
        ) : (
          <>
            {/* No own picture yet: Ailani's card as the default, with this player's number and name over it. */}
            <Image src={`${STATS_DIR}/portrait.png`} alt={`${p.name} ${number} (default picture)`} fill sizes="(max-width: 640px) 50vw, 220px" className="object-cover" />
            <div className="absolute right-[3%] top-[3%] w-[30%] h-[15%] rounded-md bg-[#061931] border border-[#5aa9d6] grid place-items-center">
              <span className="text-white font-black italic leading-none" style={{ fontSize: "11cqw" }}>{number}</span>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-[19%] bg-[#061931] grid place-content-center text-center px-1">
              <span className="text-white font-black italic uppercase leading-none" style={{ fontSize: "9cqw" }}>{p.name}</span>
              <span className="text-[#7fd6ff] font-bold tracking-[0.25em]" style={{ fontSize: "4cqw" }}>BULLS SOFTBALL</span>
            </div>
          </>
        )}
      </div>
      <div className="p-3 space-y-2 flex-1 flex flex-col">
        <div>
          <p className="font-semibold leading-tight">{p.name} <span className="text-muted whitespace-nowrap">{number}</span></p>
          <p className="text-xs text-muted">{p.teams.map((t) => t.name + (t.guest ? "*" : "")).join(", ")}</p>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 border-y border-line py-2">
          <Stat label="G" value={p.games} />
          <Stat label="AVG" value={avgText(p)} />
          <Stat label="H" value={p.h} />
          <Stat label="RBI" value={p.rbi} />
          <Stat label="R" value={p.r} />
          <Stat label="SB" value={p.sb} />
        </div>
        <dl className="text-xs space-y-0.5">
          <div className="flex gap-1"><dt className="text-muted w-14 sm:w-16 shrink-0">{af ? "Hoof" : "Main"}</dt><dd>{pos(first)}</dd></div>
          <div className="flex gap-1"><dt className="text-muted w-14 sm:w-16 shrink-0">{af ? "2de" : "2nd"}</dt><dd>{pos(second)}</dd></div>
          {p.pitching && p.pitching.ip > 0 && (
            <div className="flex gap-1"><dt className="text-muted w-14 sm:w-16 shrink-0">{af ? "Werp" : "Pitching"}</dt>
              <dd>{p.pitching.ip} IP · {p.pitching.k} K · ERA {Number(p.pitching.era).toFixed(2)}</dd></div>
          )}
        </dl>
      </div>
    </article>
  );
}

/** Roster tab of the Bulls Club: player cards per team, and everyone together. */
export function BullsRoster({ base, team, af }: { base: string; team?: string; af: boolean }) {
  const current = team === "all" || ROSTER_TEAMS.some((t) => t.slug === team) ? team! : (ROSTER_TEAMS[0]?.slug ?? "all");
  const tabs = [...ROSTER_TEAMS.map((t) => ({ slug: t.slug, name: t.name })), { slug: "all", name: af ? "Almal" : "All" }];

  let squad: Card[];
  let guests: Card[] = [];
  let label = af ? "Almal" : "All";
  if (current === "all") {
    squad = allPlayers();
  } else {
    const t = ROSTER_TEAMS.find((x) => x.slug === current)!;
    label = t.name;
    const cards = t.players.map((p) => ({ ...p, teams: [{ name: t.name, guest: p.guest }] }));
    squad = cards.filter((p) => !p.guest);
    guests = cards.filter((p) => p.guest);
  }
  const grid = "grid gap-3 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4";

  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link key={t.slug} href={`${base}?space=roster&team=${t.slug}`}
            className={`rounded-full px-3 py-1 text-sm border-2 ${current === t.slug ? "bg-ink text-white border-ink" : "border-line"}`}>
            {t.name}
          </Link>
        ))}
      </div>
      <p className="text-sm text-muted">
        {label}: {squad.length} {af ? "spelers" : "players"}
        {guests.length ? ` + ${guests.length} ${af ? "gasspelers" : "guest players"}` : ""}
      </p>
      <div className={grid}>
        {squad.map((p) => <PlayerCard key={p.name} p={p} af={af} />)}
      </div>
      {guests.length > 0 && (
        <>
          <h3 className="font-semibold">{af ? "Gasspelers" : "Guest players"}</h3>
          <div className={grid}>
            {guests.map((p) => <PlayerCard key={p.name} p={p} af={af} />)}
          </div>
        </>
      )}
      <p className="text-xs text-muted">
        {af
          ? "Hoof- en 2de posisie = die twee posisies met die meeste beurte in die veld (inn). * = gasspeler (gemerk * op die telkaart). Spelers sonder hul eie prent wys Ailani se kaart met hul eie naam en nommer. "
          : "Main and 2nd position = the two positions with the most innings in the field (inn). * = guest player (marked * on the score sheet). Players without their own picture show Ailani's card with their own name and number. "}
        {current === "all" && (af ? "Syfers is oor al die spanne saamgetel. " : "Numbers are added up over all the teams. ")}
        {af ? "Bron: " : "Source: "}
        {ROSTER_SOURCE}.
      </p>
    </div>
  );
}
