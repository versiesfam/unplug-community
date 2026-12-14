import Link from "next/link";
import { POSITIONS, ROSTER, ROSTER_SOURCE, ROSTER_TEAMS, topPositions, type RosterRow, type RosterTeam } from "@/lib/bulls-roster";

type Player = { name: string; games: number; innings: RosterRow["innings"]; teams: { slug: RosterTeam; guest: boolean }[]; guest: boolean };

const teamName = (slug: RosterTeam) => ROSTER_TEAMS.find((t) => t.slug === slug)?.name ?? slug;

/** Every player once, with games and innings added up over the teams she played for. */
function allPlayers(): Player[] {
  const map = new Map<string, Player>();
  for (const r of ROSTER) {
    const p = map.get(r.name) ?? { name: r.name, games: 0, innings: {}, teams: [], guest: true };
    p.games += r.games;
    for (const [pos, n] of Object.entries(r.innings)) p.innings[Number(pos)] = (p.innings[Number(pos)] ?? 0) + (n ?? 0);
    const guest = !!(r.guest || r.from);
    p.teams.push({ slug: r.team, guest });
    if (!guest) p.guest = false;
    map.set(r.name, p);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function Position({ pick, af }: { pick?: { pos: number; innings: number }; af: boolean }) {
  if (!pick) return <span className="text-muted">-</span>;
  const p = POSITIONS[pick.pos];
  return (
    <span title={af ? p.af : p.en}>
      <span className="font-semibold">{p.short}</span> <span className="text-muted text-xs">{af ? p.af : p.en} · {pick.innings} inn</span>
    </span>
  );
}

function Table({ players, showTeams, af }: { players: Player[]; showTeams: boolean; af: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted border-b border-line">
            <th className="py-2 pr-2">#</th>
            <th className="py-2 pr-2">{af ? "Speler" : "Player"}</th>
            {showTeams && <th className="py-2 pr-2">{af ? "Spanne" : "Teams"}</th>}
            <th className="py-2 pr-2 text-right">G</th>
            <th className="py-2 pr-2">{af ? "Hoofposisie" : "Main position"}</th>
            <th className="py-2 pr-2">{af ? "2de posisie" : "2nd position"}</th>
          </tr>
        </thead>
        <tbody>
          {players.map((p, i) => {
            const [first, second] = topPositions(p.innings);
            return (
              <tr key={p.name} className="border-b border-line last:border-0">
                <td className="py-2 pr-2 text-muted">{i + 1}</td>
                <td className="py-2 pr-2 font-medium">{p.name}{p.guest && !showTeams ? " *" : ""}</td>
                {showTeams && (
                  <td className="py-2 pr-2 whitespace-nowrap">{p.teams.map((t) => teamName(t.slug) + (t.guest ? "*" : "")).join(", ")}</td>
                )}
                <td className="py-2 pr-2 text-right">{p.games}</td>
                <td className="py-2 pr-2"><Position pick={first} af={af} /></td>
                <td className="py-2 pr-2"><Position pick={second} af={af} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Roster tab of the Bulls Club: one list per team plus everyone together. */
export function BullsRoster({ base, team, af }: { base: string; team?: string; af: boolean }) {
  const current = team === "all" || ROSTER_TEAMS.some((t) => t.slug === team) ? team! : "bulls-1";
  const tabs = [...ROSTER_TEAMS.map((t) => ({ slug: t.slug as string, name: t.name })), { slug: "all", name: af ? "Almal" : "All" }];

  let body;
  if (current === "all") {
    const players = allPlayers();
    body = (
      <>
        <p className="text-sm text-muted">{players.length} {af ? "spelers" : "players"}</p>
        <Table players={players} showTeams af={af} />
        <p className="text-xs text-muted">
          {af
            ? "* = het as gas vir daardie span gespeel. G en posisies is oor al die spanne saamgetel."
            : "* = played as a guest for that team. G and positions are added up over all the teams."}
        </p>
      </>
    );
  } else {
    const rows = ROSTER.filter((r) => r.team === current);
    const toPlayer = (r: RosterRow): Player => ({ name: r.name, games: r.games, innings: r.innings, teams: [{ slug: r.team, guest: !!(r.guest || r.from) }], guest: !!r.guest });
    const squad = rows.filter((r) => !r.guest && !r.from).map(toPlayer);
    const guests = rows.filter((r) => r.guest || r.from);
    body = (
      <>
        <p className="text-sm text-muted">{squad.length} {af ? "spelers" : "players"}</p>
        <Table players={squad} showTeams={false} af={af} />
        {guests.length > 0 && (
          <>
            <h3 className="font-semibold pt-2">{af ? "Gasspelers" : "Guest players"}</h3>
            <Table players={guests.map(toPlayer)} showTeams={false} af={af} />
            <p className="text-xs text-muted">
              {guests.map((g) => (g.from ? `${g.name} (${teamName(g.from)})` : null)).filter(Boolean).join(", ")}
              {guests.some((g) => g.from) ? (af ? " het vanuit haar eie span ingespring. " : " filled in from her own team. ") : ""}
              {af ? "* = gemerk * op die telkaart." : "* = marked * on the score sheet."}
            </p>
          </>
        )}
      </>
    );
  }

  return (
    <div className="card space-y-3">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link key={t.slug} href={`${base}?space=roster&team=${t.slug}`}
            className={`rounded-full px-3 py-1 text-sm border-2 ${current === t.slug ? "bg-ink text-white border-ink" : "border-line"}`}>
            {t.name}
          </Link>
        ))}
      </div>
      {body}
      <p className="text-xs text-muted">
        {af
          ? "Hoof- en 2de posisie = die twee posisies met die meeste beurte in die veld (inn). Bron: "
          : "Main and 2nd position = the two positions with the most innings in the field (inn). Source: "}
        {ROSTER_SOURCE}.
      </p>
    </div>
  );
}
