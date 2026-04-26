# travellerforum

Reddit-style community platform for travelers, expats, Erasmus students, Working Holiday participants, and digital nomads. Built with Next.js (App Router), TypeScript, Prisma, SQLite, and Tailwind CSS.

## Features

- Real per-page routing (each post/community/profile has its own URL)
- Communities: `/c/work-and-travel`, `/c/erasmus`, `/c/work-holiday`, `/c/digital-nomads`, `/c/hidden-gems`, `/c/visa-advice`, `/c/budget-travel`
- Country-filtered community feeds: `/c/work-and-travel/usa`
- Nested post URLs: `/c/work-and-travel/usa/<postId>`
- Short post URLs: `/post/<id>`
- Profiles with stats, recent activity, and a **Been-style world map** of visited countries (click-to-toggle on your own profile)
- Iron-session cookie auth (register / login / logout)
- Posts, comments, post votes, comment votes
- Best / Hot / New / Top sorting
- Search (`/search?q=...`) across posts, communities, and users
- Pre-seeded with 10 travelers, 7 communities, 13 detailed posts with comments

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Create the SQLite database from the Prisma schema
npx prisma db push

# 3. Generate the Prisma client
npx prisma generate

# 4. Seed with realistic travel data
npm run seed

# 5. Run dev server
npm run dev
```

Open `http://localhost:3000`.

## Demo accounts

All seeded users share password **`password123`**.

| Username | Vibe |
|---|---|
| `wanderlust_ayse` | Backend dev nomading Berlin → Lisbon |
| `mikevannguyen` | Van lifer in Patagonia |
| `erasmus_lena` | Erasmus student in Bologna |
| `j1_summer_burak` | J-1 Work & Travel veteran |
| `outback_amelia` | Working Holiday Visa in Australia |
| `nomad_rafa` | Digital nomad rotating Chiang Mai / Tbilisi / Medellín |
| `hostel_hopper` | 112 hostels and counting |
| `visa_nerd` | Visa advice power-user |
| `budget_bilge` | $1,800 SEA tour |
| `kiwi_ben` | Ski/dive instructor |

## Useful scripts

```bash
npm run dev         # start dev server
npm run build       # production build
npm run seed        # re-seed DB
npm run db:reset    # wipe DB and re-seed
```

## Stack notes

- **DB:** SQLite via Prisma. File lives at `prisma/dev.db`.
- **Auth:** `iron-session` with HTTP-only cookies. Set `SESSION_SECRET` (≥ 32 chars) in `.env`.
- **World map:** `react-simple-maps` with the `world-atlas` TopoJSON loaded from a public CDN. The map uses ISO 3166-1 alpha-3 codes; the numeric → alpha-3 mapping lives in `src/components/WorldMap.tsx`.
- **No Tailwind shadcn-soup.** Visuals stay close to Reddit on purpose: dense, white cards on `#dae0e6`, blue/orange accents only.

## Project structure

```
prisma/
  schema.prisma
  seed.ts
src/
  app/
    layout.tsx               # root layout + navbar
    page.tsx                 # home feed
    globals.css
    login/page.tsx
    register/page.tsx
    submit/{page.tsx,SubmitForm.tsx}
    settings/{page.tsx,SettingsForm.tsx}
    search/page.tsx
    c/[slug]/page.tsx                              # community
    c/[slug]/[country]/page.tsx                    # community + country filter
    c/[slug]/[country]/[postId]/page.tsx           # nested post
    post/[id]/page.tsx                             # short post URL
    u/[username]/page.tsx                          # profile (with world map)
    u/[username]/posts/page.tsx
    u/[username]/comments/page.tsx
    api/
      auth/{login,logout,register}/route.ts
      vote/route.ts
      posts/route.ts
      comments/route.ts
      visited/route.ts
      profile/route.ts
  components/
    Navbar.tsx, SearchBar.tsx, LogoutButton.tsx
    PostCard.tsx, PostDetail.tsx
    CommentForm.tsx, CommentItem.tsx
    VoteButtons.tsx, SortTabs.tsx
    LeftSidebar.tsx, RightSidebar.tsx
    WorldMap.tsx, EditableWorldMap.tsx
  lib/
    prisma.ts, session.ts, utils.ts, feed.ts, countries.ts
```

## Known limits / by-design simplifications

- Comments are flat (no threads) — the spec explicitly allowed this.
- "Join community" is decorative — community membership isn't tracked as a relation.
- Upvotes from your own post are auto-cast on creation.
- Image upload is URL-based (paste a hosted URL in the submit form).
