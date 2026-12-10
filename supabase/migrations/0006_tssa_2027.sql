-- All-day events, and the TSSA Year Plan 2027 on the Softball calendar.
alter table public.events add column if not exists all_day boolean not null default false;

insert into public.events (sport_id, title, description, location, starts_at, ends_at, all_day, members_only)
select s.id, x.title, x.description, x.location, x.starts_at, x.ends_at, true, false
from public.sports s cross join (values
  ('TSSA: SSA Level 1 Scorers'' Clinic (session 1 of 5)', 'TSSA Year Plan 2027.
Participants: By invitation (scorers who passed Level 2 and higher school levels)', 'TBA', timestamptz '2027-01-23 00:00+02', null),
  ('TSSA: SSA Level 1 Scorers'' Clinic (session 2 of 5)', 'TSSA Year Plan 2027.
Participants: By invitation (scorers who passed Level 2 and higher school levels)', 'TBA', timestamptz '2027-02-06 00:00+02', null),
  ('TSSA: SSA Level 1 Scorers'' Clinic (session 3 of 5)', 'TSSA Year Plan 2027.
Participants: By invitation (scorers who passed Level 2 and higher school levels)', 'TBA', timestamptz '2027-02-13 00:00+02', null),
  ('TSSA: SSA Level 1 Scorers'' Clinic (session 4 of 5)', 'TSSA Year Plan 2027.
Participants: By invitation (scorers who passed Level 2 and higher school levels)', 'TBA', timestamptz '2027-02-20 00:00+02', null),
  ('TSSA: SSA Level 1 Scorers'' Clinic (session 5 of 5)', 'TSSA Year Plan 2027.
Participants: By invitation (scorers who passed Level 2 and higher school levels)', 'TBA', timestamptz '2027-02-28 00:00+02', null),
  ('TSSA: SSA Level 1 Scorers'' theory & practical exam', 'TSSA Year Plan 2027.
Participants: 100% attendance on training dates required', 'TBA', timestamptz '2027-03-03 00:00+02', null),
  ('TSSA: Schools close', 'TSSA Year Plan 2027.', null, timestamptz '2027-03-19 00:00+02', null),
  ('TSSA: Schools reopen', 'TSSA Year Plan 2027.', null, timestamptz '2027-04-06 00:00+02', null),
  ('TSSA: Regional Meeting (AGM)', 'TSSA Year Plan 2027.
Participants: Tshwane Schools: District Coordinators to attend', 'Hoërskool Oos-Moot', timestamptz '2027-04-19 00:00+02', null),
  ('TSSA: Closing date for league entries', 'TSSA Year Plan 2027.
Participants: High Schools & Primary Schools: League Coordinators', 'By email to elected League Coordinators', timestamptz '2027-05-05 00:00+02', null),
  ('TSSA: Scorers'' Clinic – Schools Level 2', 'TSSA Year Plan 2027.
Participants: By invitation', 'Online', timestamptz '2027-05-10 00:00+02', null),
  ('TSSA: Scorers'' Clinic – Schools Level 1', 'TSSA Year Plan 2027.
Participants: Level 1 school scorers and beginner scorers who passed in 2024 & 2025', 'Online', timestamptz '2027-05-12 00:00+02', null),
  ('TSSA: Two-Day Scoring Clinic – Beginners (English), Day 1: Theory', 'TSSA Year Plan 2027.
Participants: First-time scorers who completed the First-Timer Clinic in 2025 & 2026 (confirm with SIC)', 'Online', timestamptz '2027-05-17 00:00+02', null),
  ('TSSA: Two-Day Scoring Clinic – Beginners (English), Day 2: Practical', 'TSSA Year Plan 2027.
Participants: First-time scorers who completed the First-Timer Clinic in 2025 & 2026 (confirm with SIC)', 'Online', timestamptz '2027-05-19 00:00+02', null),
  ('TSSA: Two-Day Scoring Clinic – Beginners (Afrikaans), Day 1: Theory', 'TSSA Year Plan 2027.
Participants: First-time scorers who completed the First-Timer Clinic in 2025 & 2026 (confirm with SIC)', 'Online', timestamptz '2027-05-18 00:00+02', null),
  ('TSSA: Two-Day Scoring Clinic – Beginners (Afrikaans), Day 2: Practical', 'TSSA Year Plan 2027.
Participants: First-time scorers who completed the First-Timer Clinic in 2025 & 2026 (confirm with SIC)', 'Online', timestamptz '2027-05-19 00:00+02', null),
  ('TSSA: Nomination of Selectors', 'TSSA Year Plan 2027.
Participants: All Schools (with link)', 'As per Blue Book', timestamptz '2027-05-31 00:00+02', timestamptz '2027-06-25 00:00+02'),
  ('TSSA: Coaching Clinic – Beginner', 'TSSA Year Plan 2027.
Participants: All new coaches', 'Hoërskool Oos-Moot', timestamptz '2027-06-03 00:00+02', null),
  ('TSSA: Coaching Clinic – Beginner', 'TSSA Year Plan 2027.
Participants: All new coaches', 'Hoërskool Centurion', timestamptz '2027-06-04 00:00+02', null),
  ('TSSA: Coaching Clinic – Level 1', 'TSSA Year Plan 2027.
Participants: Coaches who completed the Beginner Clinic (attendance on both days required)', 'Hoërskool Oos-Moot', timestamptz '2027-06-10 00:00+02', timestamptz '2027-06-11 00:00+02'),
  ('TSSA: Coaching Clinic – Level 2', 'TSSA Year Plan 2027.
Participants: Coaches who completed Level 1 in 2025 or 2026', 'Hoërskool Centurion', timestamptz '2027-06-17 00:00+02', timestamptz '2027-06-19 00:00+02'),
  ('TSSA: Scorers'' Theory Exam (paper exam)', 'TSSA Year Plan 2027.
Participants: Beginner, Schools Level 1 & 2 scorers', 'TBA', timestamptz '2027-06-18 00:00+02', null),
  ('TSSA: Rule Discussion', 'TSSA Year Plan 2027.
Participants: All coaches', 'Hoërskool Montana', timestamptz '2027-06-21 00:00+02', null),
  ('TSSA: Rule Discussion', 'TSSA Year Plan 2027.
Participants: All coaches', 'Hoërskool Centurion', timestamptz '2027-06-23 00:00+02', null),
  ('TSSA: Schools close', 'TSSA Year Plan 2027.', null, timestamptz '2027-06-25 00:00+02', null),
  ('TSSA: Schools reopen', 'TSSA Year Plan 2027.', null, timestamptz '2027-07-20 00:00+02', null),
  ('TSSA: Two-Day Scoring Clinic – First Timers (English & Afrikaans), Day 1: Theory', 'TSSA Year Plan 2027.
Participants: Teachers, parents and scholars who have not scored before', 'Online', timestamptz '2027-07-20 00:00+02', null),
  ('TSSA: Two-Day Scoring Clinic – First Timers (English & Afrikaans), Day 2: Practical', 'TSSA Year Plan 2027.
Participants: Teachers, parents and scholars who have not scored before', 'Online', timestamptz '2027-07-22 00:00+02', null),
  ('TSSA: Two-Day Scoring Clinic – First Timers (Afrikaans), Day 1: Theory', 'TSSA Year Plan 2027.
Participants: Teachers, parents and scholars who have not scored before', 'Online', timestamptz '2027-07-21 00:00+02', null),
  ('TSSA: Two-Day Scoring Clinic – First Timers (Afrikaans), Day 2: Practical', 'TSSA Year Plan 2027.
Participants: Teachers, parents and scholars who have not scored before', 'Online', timestamptz '2027-07-22 00:00+02', null),
  ('TSSA: Umpires'' Clinic – Level 1 & 2', 'TSSA Year Plan 2027.
Participants: Teachers, parents and scholars', 'Venues as per Blue Book', timestamptz '2027-07-21 00:00+02', timestamptz '2027-07-23 00:00+02'),
  ('TSSA: Register players for trials', 'TSSA Year Plan 2027.
Participants: Organisers', 'On the link', timestamptz '2027-07-21 00:00+02', null),
  ('TSSA: T-Ball coaching clinic', 'TSSA Year Plan 2027.
Participants: T-Ball coaches', 'TBA', timestamptz '2027-07-23 00:00+02', null),
  ('TSSA: Score Sheet Analysis Clinic – Batting Stats (U10–U19)', 'TSSA Year Plan 2027.
Participants: Scorers who can already score', 'Online', timestamptz '2027-07-26 00:00+02', null),
  ('TSSA: Score Sheet Analysis Clinic – Pitcher & Catcher (U19)', 'TSSA Year Plan 2027.
Participants: Experienced scorers only (no new beginners)', 'Online', timestamptz '2027-07-27 00:00+02', null),
  ('TSSA: Registration of players', 'TSSA Year Plan 2027.
Participants: All Schools', 'See Blue Book', timestamptz '2027-07-27 00:00+02', null),
  ('TSSA: Umpires'' Exam only', 'TSSA Year Plan 2027.
Participants: All umpires', 'Venues as per Blue Book', timestamptz '2027-07-28 00:00+02', null),
  ('TSSA: League starts – High Schools', 'TSSA Year Plan 2027.
Participants: High School teams', 'At High Schools', timestamptz '2027-07-28 00:00+02', null),
  ('TSSA: League starts – Primary Schools', 'TSSA Year Plan 2027.
Participants: Primary School teams', 'At Primary Schools', timestamptz '2027-07-29 00:00+02', null),
  ('TSSA: T-Ball starts', 'TSSA Year Plan 2027.
Participants: U7, U8, U9 boys and girls', 'TBA', timestamptz '2027-08-07 00:00+02', null),
  ('TSSA: T-Ball Saturday', 'TSSA Year Plan 2027.
Participants: U7, U8, U9 boys and girls', 'TBA', timestamptz '2027-08-14 00:00+02', null),
  ('TSSA: Primary School Trials – U12 Girls', 'TSSA Year Plan 2027.
Participants: U12 girls (Div A–D)', 'Rietondale High School', timestamptz '2027-08-16 00:00+02', null),
  ('TSSA: Primary School Trials – U13 Girls', 'TSSA Year Plan 2027.
Participants: U13 girls (Div B–D)', 'Rietfontein-Noord Primary School', timestamptz '2027-08-16 00:00+02', null),
  ('TSSA: High School Trials – Girls', 'TSSA Year Plan 2027.
Participants: U14–U19 girls: League B and A (OM, MON, AHMP, ZWK)', 'HTS John Vorster', timestamptz '2027-08-18 00:00+02', null),
  ('TSSA: T-Ball Saturday', 'TSSA Year Plan 2027.
Participants: U7, U8, U9 boys and girls', 'TBA', timestamptz '2027-08-21 00:00+02', null),
  ('TSSA: Primary School Trials – U12 Girls', 'TSSA Year Plan 2027.
Participants: Invited girls', 'Rietondale High School', timestamptz '2027-08-23 00:00+02', null),
  ('TSSA: Primary School Trials – U13 Girls', 'TSSA Year Plan 2027.
Participants: U13 girls A-league (Tygerpoort, Villieria, Hennopspark, Voorpos)', 'Rietfontein-Noord Primary School', timestamptz '2027-08-23 00:00+02', null),
  ('TSSA: High School Trials – Girls', 'TSSA Year Plan 2027.
Participants: U14–U19 girls: League C, D and A (CEN, HS, WB, PNHS)', 'Hoërskool Centurion', timestamptz '2027-08-25 00:00+02', null),
  ('TSSA: Primary School Trials – U13 Girls', 'TSSA Year Plan 2027.
Participants: U13 girls A-league (Tuine, Skuilkrans, Totiusdal) and invited players', 'Rietfontein-Noord Primary School', timestamptz '2027-08-30 00:00+02', null),
  ('TSSA: Primary School Trials – Boys', 'TSSA Year Plan 2027.
Participants: U12 and U13 boys F league', 'HTS John Vorster', timestamptz '2027-08-30 00:00+02', null),
  ('TSSA: High School Trials – Girls', 'TSSA Year Plan 2027.
Participants: U14–U19 invited players', 'Hoërskool Oos-Moot', timestamptz '2027-09-01 00:00+02', null),
  ('TSSA: High School Trials – Boys', 'TSSA Year Plan 2027.
Participants: All U14–U19 boys F league', 'Pretoria-Noord Hoërskool', timestamptz '2027-09-01 00:00+02', null),
  ('TSSA: Playoffs – Primary Schools (Leagues D)', 'TSSA Year Plan 2027.
Participants: Primary Schools', 'TBA', timestamptz '2027-09-02 00:00+02', null),
  ('TSSA: Scorers'' SSA Level 1 Theory Exam', 'TSSA Year Plan 2027.
Participants: Level 1 SSA scorers', 'Awaiting confirmation', timestamptz '2027-09-02 00:00+02', null),
  ('TSSA: T-Ball Saturday', 'TSSA Year Plan 2027.
Participants: U7, U8, U9 boys and girls', 'TBA', timestamptz '2027-09-04 00:00+02', null),
  ('TSSA: Scorers'' SSA Level 1 Practical Exam', 'TSSA Year Plan 2027.
Participants: Level 1 SSA scorers who wrote the theory exam', 'Awaiting confirmation', timestamptz '2027-09-05 00:00+02', null),
  ('TSSA: Primary School Final Trials – Girls', 'TSSA Year Plan 2027.
Participants: U12 invited players', 'Rietondale High School', timestamptz '2027-09-06 00:00+02', null),
  ('TSSA: Primary School Final Trials – Girls', 'TSSA Year Plan 2027.
Participants: U13 invited players', 'Rietfontein-Noord Primary School', timestamptz '2027-09-06 00:00+02', null),
  ('TSSA: Primary School Final Trials – Boys', 'TSSA Year Plan 2027.
Participants: U12 and U13 invited players', 'HTS John Vorster', timestamptz '2027-09-06 00:00+02', null),
  ('TSSA: High School Final Trials – Girls', 'TSSA Year Plan 2027.
Participants: U14–U19 invited players', 'Crafford Stadium', timestamptz '2027-09-08 00:00+02', null),
  ('TSSA: High School Final Trials – Boys', 'TSSA Year Plan 2027.
Participants: U14–U19 invited players', 'Crafford Stadium', timestamptz '2027-09-08 00:00+02', null),
  ('TSSA: T-Ball Saturday', 'TSSA Year Plan 2027.
Participants: U7, U8, U9 boys and girls', 'TBA', timestamptz '2027-09-11 00:00+02', null),
  ('TSSA: Tshwane Championship Semi-Finals – Primary Schools (C League)', 'TSSA Year Plan 2027.
Participants: Primary Schools', 'Crafford Stadium', timestamptz '2027-09-14 00:00+02', null),
  ('TSSA: High School Scorers'' Practical Exam (Semi-Finals)', 'TSSA Year Plan 2027.
Participants: Schools Level 2', 'Crafford Stadium', timestamptz '2027-09-16 00:00+02', null),
  ('TSSA: Tshwane Championship Semi-Finals – Primary Schools (Leagues A, B & F)', 'TSSA Year Plan 2027.
Participants: Primary Schools', 'Crafford Stadium', timestamptz '2027-09-16 00:00+02', null),
  ('TSSA: Tshwane Championship Finals – Primary Schools (Leagues A, B, C & F)', 'TSSA Year Plan 2027.
Participants: Primary Schools', 'Crafford Stadium', timestamptz '2027-09-18 00:00+02', null),
  ('TSSA: Schools close', 'TSSA Year Plan 2027.', null, timestamptz '2027-09-22 00:00+02', null),
  ('TSSA: Schools reopen', 'TSSA Year Plan 2027.', null, timestamptz '2027-10-05 00:00+02', null),
  ('TSSA: Announcement of IRT teams – Primary School', 'TSSA Year Plan 2027.
Participants: Primary School', 'TBA', timestamptz '2027-10-06 00:00+02', null),
  ('TSSA: Tshwane Championships – High Schools (Semi-Finals, Div B, C & Plate section of F)', 'TSSA Year Plan 2027.
Participants: Top 4 teams', 'Crafford Stadium', timestamptz '2027-10-08 00:00+02', null),
  ('TSSA: Tshwane Championships – High Schools (Semi-Finals, Div A & Cup section of F)', 'TSSA Year Plan 2027.
Participants: Top 4 teams', 'Crafford Stadium', timestamptz '2027-10-09 00:00+02', null),
  ('TSSA: Primary School Scorers'' Practical Exam (Semi-Finals)', 'TSSA Year Plan 2027.
Participants: Schools Level 2', 'Crafford Stadium', timestamptz '2027-10-09 00:00+02', null),
  ('TSSA: Announcement of IRT teams – High School', 'TSSA Year Plan 2027.
Participants: High School', 'TBA', timestamptz '2027-10-13 00:00+02', null),
  ('TSSA: Tshwane High School Finals (Div A, B, C and F)', 'TSSA Year Plan 2027.
Participants: Winner vs runner-up (boys & girls, all ages). D & E league winners must be at prize-giving.', 'Crafford Stadium', timestamptz '2027-10-16 00:00+02', null),
  ('TSSA: Gauteng Championships – High & Primary Schools', 'TSSA Year Plan 2027.
Participants: U13, U15 & U19 district teams', 'TBA', timestamptz '2027-10-23 00:00+02', null),
  ('TSSA: Inter-Regional Tournament (IRT)', 'TSSA Year Plan 2027.
Participants: Regional teams', 'TBA', timestamptz '2027-11-28 00:00+02', timestamptz '2027-12-02 00:00+02')
) as x(title, description, location, starts_at, ends_at)
where s.slug = 'softball'
  and not exists (select 1 from public.events ev where ev.title = x.title and ev.starts_at = x.starts_at);
