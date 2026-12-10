# Unplug Sports Community

*Play for the love of the game!* · Heart • Mind • Body

A Skool-style community for South African sport, run by Unplug Sports. It starts with two sports, **Softball** and **Flag Football**, and an admin can add more. It runs at `community.unplugsports.co.za`.

## What's in it

| Area | What it does |
| --- | --- |
| Sport sub-communities | A feed with spaces per sport (Announcements, General, Coaching, Umpiring, Scoring, Parents, Members Lounge), plus posts, comments, likes, pinning and hiding |
| Classroom | Courses split into modules and lessons (video, text, PDF), with free previews, progress tracking, and locks tied to a membership or a course purchase |
| Calendar | Events per sport, RSVPs, members-only events, and South African time |
| Huddles | Weekly Ministry small groups with a leader, join requests, a group chat, sessions, attendance and a study guide |
| Members and leaderboard | A searchable directory, Skool-style points and levels 1 to 9 |
| Membership | R99 a month or R990 a year, 3D Coaching R1,500, Softball Umpire R1,500. Pay through PayFast (card, instant EFT, subscriptions) or by direct bank EFT that an admin confirms |
| Languages | English and Afrikaans, chosen by each member |
| Safety (POPIA, minors) | Under-18 accounts are hidden from the directory and can't use direct messages. Parent links. Staff roles can only be granted by an admin |
| Admin | Confirm EFT payments, give roles, add a sport |

The stack is Next.js 16 (App Router), Supabase (Postgres, Auth, row-level security) and Tailwind CSS 4.

## Setup

1. Create a Supabase project. In the SQL editor, run `supabase/migrations/0001_init.sql`, then `0002_grants.sql`, then `0003_clubs.sql`, then `0004_academies.sql`, then `0005_leagues.sql`.
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Run `npm install`, then `npm run dev`, then open http://localhost:3000.
4. Sign up. Then, in the Supabase SQL editor, make yourself an admin:
   ```sql
   insert into profile_roles (profile_id, role)
   select id, 'admin' from auth.users where email = 'you@example.com';
   ```
5. PayFast: keep `PAYFAST_SANDBOX=true` and test a payment end to end before you switch to live keys. The notify URL is `/api/payfast/notify`.

## Deploy

Deploy to Vercel (or any Node host). Set the same environment variables there, and point `community.unplugsports.co.za` at it.
