import Link from "next/link";
import { saveResults } from "@/app/[sport]/clubs/actions";
import type { createClient } from "@/lib/supabase/server";

type Db = Awaited<ReturnType<typeof createClient>>;
type School = { name: string; logo_url: string | null };
type Team = { id: string; number: number; slot: number | null; label: string | null; age_groups: string[]; note: string | null; school: School | null };
type Division = { id: string; slug: string; name: string; gender: "girls" | "boys"; notes: string | null };
type Result = { age_group: string; home_score: number | null; away_score: number | null; note: string | null };
type Fixture = { id: string; play_date: string; home_team_id: string | null; away_team_id: string | null; fixture_results: Result[] };

const AGES = ["U14", "U15", "U16", "U19"];
const teamName = (t: Team) => t.label ?? t.school?.name ?? `Team ${t.number}`;

function Logo({ team, size = 28 }: { team: Team | null; size?: number }) {
  if (team?.school?.logo_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={team.school.logo_url} alt="" width={size} height={size} className="object-contain shrink-0" style={{ width: size, height: size }} />;
  }
  const initials = team ? teamName(team).split(/[\s-]+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase() : "–";
  return (
    <span className="inline-flex items-center justify-center rounded-full bg-ink text-white font-semibold shrink-0"
      style={{ width: size, height: size, fontSize: size / 2.6 }} aria-hidden>{initials}</span>
  );
}

/** One fixture side. Several teams can share a fixture slot (each plays its own age groups). */
function TeamCell({ teams, align = "left", af }: { teams: Team[]; align?: "left" | "right"; af: boolean }) {
  const multi = teams.length > 1;
  return (
    <span className={`flex items-center gap-2 min-w-0 ${align === "right" ? "flex-row-reverse text-right" : ""}`}>
      <span className="flex -space-x-2 shrink-0">{teams.length ? teams.map((t) => <Logo key={t.id} team={t} />) : <Logo team={null} />}</span>
      <span className="min-w-0">
        {teams.length === 0 && <span className="font-semibold">{af ? "Rus (bye)" : "Bye"}</span>}
        {teams.map((t) => (
          <span key={t.id} className="block truncate font-semibold leading-tight">
            {teamName(t)}{multi && <span className="text-xs text-muted font-normal"> ({t.age_groups.join(", ")})</span>}
          </span>
        ))}
      </span>
    </span>
  );
}

function Tab({ on, to, children }: { on: boolean; to: string; children: React.ReactNode }) {
  return (
    <Link href={to} scroll={false} className={`rounded-full px-3 py-1 text-sm font-semibold border ${on ? "bg-ink text-white border-ink" : "border-line"}`}>{children}</Link>
  );
}

type Row = { team: Team; p: number; w: number; d: number; l: number; rf: number; ra: number };

function standings(teams: Team[], fixtures: Fixture[], age: string, side: (id: string | null, age: string) => Team | null): Row[] {
  const rows = new Map<string, Row>();
  for (const t of teams.filter((t) => t.age_groups.includes(age))) rows.set(t.id, { team: t, p: 0, w: 0, d: 0, l: 0, rf: 0, ra: 0 });
  for (const f of fixtures) {
    const r = f.fixture_results.find((x) => x.age_group === age);
    if (!r || r.home_score === null || r.away_score === null || !f.home_team_id || !f.away_team_id) continue;
    const ht = side(f.home_team_id, age), at = side(f.away_team_id, age);
    const h = ht && rows.get(ht.id), a = at && rows.get(at.id);
    if (!h || !a) continue;
    h.p++; a.p++; h.rf += r.home_score; h.ra += r.away_score; a.rf += r.away_score; a.ra += r.home_score;
    if (r.home_score > r.away_score) { h.w++; a.l++; } else if (r.home_score < r.away_score) { a.w++; h.l++; } else { h.d++; a.d++; }
  }
  return [...rows.values()].sort((x, y) => y.w - x.w || x.l - y.l || (y.rf - y.ra) - (x.rf - x.ra) || teamName(x.team).localeCompare(teamName(y.team)));
}

export async function FixturesBoard({ supabase, clubId, base, div, age, canEdit, locale }: {
  supabase: Db; clubId: string; base: string; div?: string; age?: string; canEdit: boolean; locale: "en" | "af";
}) {
  const af = locale === "af";
  const { data: divsRaw } = await supabase.from("league_divisions").select("id,slug,name,gender,notes")
    .eq("club_id", clubId).order("season", { ascending: false }).order("sort_order");
  const divisions = (divsRaw ?? []) as Division[];
  if (!divisions.length) return null;
  const active = divisions.find((d) => d.slug === div) ?? divisions[0];

  const [{ data: teamsRaw }, { data: fxRaw }] = await Promise.all([
    supabase.from("division_teams").select("id,number,slot,label,age_groups,note,school:schools(name,logo_url)")
      .eq("division_id", active.id).order("number"),
    supabase.from("fixtures").select("id,play_date,home_team_id,away_team_id,fixture_results(age_group,home_score,away_score,note)")
      .eq("division_id", active.id).order("play_date"),
  ]);
  const teams = (teamsRaw ?? []) as unknown as Team[];
  const fixtures = (fxRaw ?? []) as unknown as Fixture[];
  const byId = new Map(teams.map((t) => [t.id, t]));
  const divAges = AGES.filter((a) => teams.some((t) => t.age_groups.includes(a)));
  const ageSel = divAges.includes(age ?? "") ? age! : null;

  const href = (d: string, a?: string | null) => `${base}?space=fixtures&div=${d}${a ? `&age=${a}` : ""}`;
  // Teams that share a fixture slot (team.slot = another team's number) play its fixtures in their own age groups.
  const slotOf = (t: Team) => t.slot ?? t.number;
  const group = (id: string | null) => {
    const t = id ? byId.get(id) : null;
    return t ? teams.filter((x) => slotOf(x) === slotOf(t)) : [];
  };
  const side = (id: string | null, a: string) => group(id).find((t) => t.age_groups.includes(a)) ?? null;
  const shared = (f: Fixture) => divAges.filter((x) => side(f.home_team_id, x) && side(f.away_team_id, x));
  const shown = fixtures.filter((f) => !ageSel || shared(f).includes(ageSel) || !f.home_team_id || !f.away_team_id);
  const dates = [...new Set(shown.map((f) => f.play_date))];
  const fmt = new Intl.DateTimeFormat(af ? "af-ZA" : "en-ZA", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const visibleTeams = ageSel ? teams.filter((t) => t.age_groups.includes(ageSel)) : teams;

  return (
    <section className="space-y-4">
      <div className="card space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted w-14">{af ? "Meisies" : "Girls"}</span>
          {divisions.filter((d) => d.gender === "girls").map((d) => (
            <Tab key={d.id} on={d.id === active.id} to={href(d.slug, ageSel)}>{d.name.replace("-League", "")}</Tab>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted w-14">{af ? "Seuns" : "Boys"}</span>
          {divisions.filter((d) => d.gender === "boys").map((d) => (
            <Tab key={d.id} on={d.id === active.id} to={href(d.slug, ageSel)}>{d.name.replace("-League", "")}</Tab>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-line">
          <span className="text-sm text-muted w-14 pt-2">{af ? "Ouderdom" : "Age"}</span>
          <div className="flex flex-wrap gap-2 pt-2">
            <Tab on={!ageSel} to={href(active.slug)}>{af ? "Almal" : "All"}</Tab>
            {divAges.map((a) => <Tab key={a} on={ageSel === a} to={href(active.slug, a)}>{a}</Tab>)}
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl">{active.name} · {active.gender === "girls" ? (af ? "Meisies" : "Girls") : (af ? "Seuns" : "Boys")}{ageSel && ` · ${ageSel}`}</h2>
        {active.notes && <p className="text-sm text-muted mt-1">{active.notes}</p>}
      </div>

      <div className="grid sm:grid-cols-2 gap-2">
        {visibleTeams.map((t) => (
          <div key={t.id} className="card !p-3 flex items-center gap-3">
            <span className="text-sm text-muted w-5 text-right">{t.number}</span>
            <Logo team={t} size={40} />
            <div className="min-w-0">
              <p className="font-semibold truncate">{teamName(t)}</p>
              <p className="flex flex-wrap gap-1 mt-0.5">
                {t.age_groups.map((a) => <span key={a} className="text-xs rounded bg-bg border border-line px-1.5">{a}</span>)}
              </p>
              {t.note && <p className="text-xs text-muted mt-0.5">{t.note}</p>}
            </div>
          </div>
        ))}
      </div>

      {ageSel && (
        <div className="card overflow-x-auto">
          <h3 className="text-lg mb-2">{af ? "Logstaat" : "Log"} · {ageSel}</h3>
          <table className="w-full text-sm">
            <thead className="text-muted text-left">
              <tr><th className="py-1">#</th><th>{af ? "Span" : "Team"}</th><th className="text-center">P</th><th className="text-center">W</th>
                <th className="text-center">D</th><th className="text-center">L</th><th className="text-center">{af ? "L+" : "RF"}</th>
                <th className="text-center">{af ? "L−" : "RA"}</th><th className="text-center">+/−</th></tr>
            </thead>
            <tbody>
              {standings(teams, fixtures, ageSel, side).map((r, i) => (
                <tr key={r.team.id} className="border-t border-line">
                  <td className="py-1.5">{i + 1}</td>
                  <td><span className="flex items-center gap-2"><Logo team={r.team} size={22} />{teamName(r.team)}</span></td>
                  <td className="text-center">{r.p}</td><td className="text-center">{r.w}</td><td className="text-center">{r.d}</td>
                  <td className="text-center">{r.l}</td><td className="text-center">{r.rf}</td><td className="text-center">{r.ra}</td>
                  <td className="text-center">{r.rf - r.ra}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-lg">{af ? "Wedstryde en uitslae" : "Fixtures and results"}</h3>
        {dates.map((date) => (
          <div key={date} className="space-y-2">
            <p className="text-sm text-maroon font-semibold">{fmt.format(new Date(`${date}T00:00:00Z`))}</p>
            {shown.filter((f) => f.play_date === date).map((f) => {
              const sideTeams = (id: string | null) => ageSel ? [side(id, ageSel)].filter((t): t is Team => !!t) : group(id);
              const home = sideTeams(f.home_team_id), away = sideTeams(f.away_team_id);
              const ages = shared(f).filter((a) => !ageSel || a === ageSel);
              const res = (a: string) => f.fixture_results.find((r) => r.age_group === a);
              return (
                <div key={f.id} className="card !p-3 space-y-1">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <TeamCell teams={home} af={af} />
                    {ages.length === 0 ? <span className="text-muted text-sm">vs</span> : (
                    <div className="flex flex-wrap gap-1 justify-center max-w-56">
                      {ages.map((a) => {
                        const r = res(a);
                        const played = r && r.home_score !== null && r.away_score !== null;
                        return (
                          <span key={a} className={`text-xs rounded px-2 py-0.5 border ${played ? "bg-ink text-white border-ink" : "border-line text-muted"}`}
                            title={r?.note ?? undefined}>
                            {a} {played ? `${r!.home_score}–${r!.away_score}` : "–"}{r?.note ? " *" : ""}
                          </span>
                        );
                      })}
                    </div>
                    )}
                    <TeamCell teams={away} align="right" af={af} />
                  </div>
                  {canEdit && ages.length > 0 && (
                    <details className="text-sm">
                      <summary className="cursor-pointer text-maroon font-semibold">{af ? "Voer uitslae in" : "Enter results"}</summary>
                      <form action={saveResults} className="space-y-2 pt-2">
                        <input type="hidden" name="fixture_id" value={f.id} />
                        <input type="hidden" name="ages" value={ages.join(",")} />
                        <input type="hidden" name="path" value={base} />
                        {ages.map((a) => {
                          const r = res(a);
                          return (
                            <div key={a} className="flex flex-wrap items-center gap-2">
                              <span className="w-10 font-semibold">{a}</span>
                              <input name={`h_${a}`} type="number" min={0} max={99} defaultValue={r?.home_score ?? ""} className="input !w-16" aria-label={`${a} ${side(f.home_team_id, a) ? teamName(side(f.home_team_id, a)!) : ""}`} />
                              <span>–</span>
                              <input name={`a_${a}`} type="number" min={0} max={99} defaultValue={r?.away_score ?? ""} className="input !w-16" aria-label={`${a} ${side(f.away_team_id, a) ? teamName(side(f.away_team_id, a)!) : ""}`} />
                              <input name={`n_${a}`} defaultValue={r?.note ?? ""} className="input !w-auto flex-1 min-w-32" placeholder={af ? "Nota (bv. uitgestel)" : "Note (e.g. postponed)"} />
                            </div>
                          );
                        })}
                        <button className="btn">{af ? "Stoor" : "Save"}</button>
                      </form>
                    </details>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
