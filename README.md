# Campus Connect

[![CI](https://github.com/shailesh2229/campus-connect/actions/workflows/ci.yml/badge.svg)](https://github.com/shailesh2229/campus-connect/actions/workflows/ci.yml)

A full-stack campus app for college students: **Lost & Found**, **shared notes**, **campus events** and **chat** — with logins, roles and an admin dashboard.

Built with **Next.js 16 (App Router, Server Actions, Cache Components)**, **MongoDB + Mongoose**, **TypeScript** and **Tailwind CSS**.

**🔗 Live demo: https://campus-connect-iota-rouge.vercel.app** — click **Try as student** or **Try as admin**, no sign-up needed.

![Campus Connect demo](docs/screenshots/demo.gif)

## Screenshots

| | |
|---|---|
| ![Landing page](docs/screenshots/01-landing.jpg) | ![Student dashboard](docs/screenshots/02-dashboard.jpg) |
| **Landing page** with one-click demo | **Dashboard** |
| ![Lost and found list](docs/screenshots/03-lost-found.jpg) | ![Smart matches on an item](docs/screenshots/04-smart-matches.jpg) |
| **Lost & Found** with search and filters | **Smart matching** on an item page |
| ![Chat](docs/screenshots/05-chat.jpg) | ![Notifications](docs/screenshots/09-notifications.jpg) |
| **Chat** about an item | **Match notifications** |
| ![Shared notes](docs/screenshots/06-notes.jpg) | ![Campus events](docs/screenshots/07-events.jpg) |
| **Shared notes** | **Campus events** with RSVP |
| ![Admin dashboard](docs/screenshots/08-admin.jpg) | ![Mobile view](docs/screenshots/10-mobile.jpg) |
| **Admin dashboard** (demo admin is read-only) | **Mobile** layout |

## Features

| Area | What it does |
|---|---|
| **Accounts** | Sign up / log in with email + password (bcrypt hashes), JWT session in an httpOnly cookie, student and admin roles, blocked users can't log in |
| **Lost & Found** | Post lost or found items with a photo, search and filter by type, category and status, mark as resolved |
| **Smart matching** | When a found item is posted, it is compared with open lost items (and the other way round) by keywords, place and date. Matches show on the item page as "Strong" or "Possible", and the other owner gets a notification (bell icon with unread count) |
| **Chat** | "I found it" / "It's mine" opens a private 1-to-1 chat about the item; new messages appear live (polling every 3 s); unread badge in the header |
| **Notes** | Upload PDF notes by subject and semester, download counter, likes, sort by newest or most downloaded |
| **Events** | Students propose events, admins approve or reject them, RSVP ("I'm going") with attendee count |
| **Admin dashboard** | Stats, sign-ups chart (14 days), posts by category, approve events, make admin, block / unblock users |
| **Profile** | Your own posts, notes and events in one place |
| **Guest demo** | "Try as student" / "Try as admin" buttons log you in to shared demo accounts — no sign-up. The demo admin is read-only for real users: it can't block people, change roles, delete their posts or see their emails |

### How it is built (good to explain in interviews)

- **Server Components** read data straight from MongoDB; **Server Actions** handle every form (create, like, RSVP, approve…), validated with **Zod**.
- **Security:** passwords hashed with bcrypt; session is a signed JWT (`jose`) in an `httpOnly`, `sameSite=lax` cookie; every action and API route re-checks the user on the server (Data Access Layer in `src/lib/auth.ts`); only owners or admins can edit or delete; file type and size checked on upload. Demo accounts have no usable password and limited admin rights (`canModerate` in `src/lib/auth.ts`).
- **Proxy** (`src/proxy.ts`, Next.js 16's new name for middleware) redirects logged-out users away from app pages.
- **Cache Components / Partial Prerendering:** each page's static frame loads instantly and the user-specific part streams in behind a `<Suspense>` skeleton.
- **Files** (photos, PDFs) are stored in MongoDB and served through authenticated route handlers.
- **REST API** for chat: `GET/POST /api/conversations/:id/messages`.
- **Matching algorithm** (`src/lib/matching.ts`): words are lower-cased, stop-words removed and lightly stemmed; the score is 60% keyword overlap (Jaccard), 15% place overlap and 25% date closeness (0 after 14 days). Only opposite kinds in the same category can match, and they must share at least one word. Pure functions (no database), so they are unit-tested.

## Project structure

```
src/
  app/
    (auth)/login, signup        login and sign-up pages
    (app)/dashboard, lost-found, notes, events, messages, notifications, admin, profile
    actions/                    Server Actions (auth, items, notes, events, admin, notifications)
    api/                        route handlers (files, note download, chat)
  components/                   UI pieces (cards, forms, nav, charts)
  lib/                          db connection, models, auth, queries, chat, matching, demo accounts
  proxy.ts                      login redirect check
tests/
  unit/                         fast tests for matching, permissions, helpers
  e2e/                          Playwright browser tests
scripts/
  dev-db.ts                     local MongoDB for development
  test-db.ts                    in-memory MongoDB for the browser tests
  seed.ts                       demo data
```

## Run it on your computer

Needs **Node.js 20+**.

```bash
npm install
cp .env.example .env.local        # then put a long random text in SESSION_SECRET
```

Terminal 1 — start a local database (downloads MongoDB the first time):

```bash
npm run db
```

Terminal 2 — add demo data and start the app:

```bash
npm run seed
npm run dev
```

Open http://localhost:3000 and click **Try as student** or **Try as admin**, or log in with the demo accounts listed at the top of `scripts/seed.ts`.

## Put it online (free)

The live demo runs on **Vercel** (Hobby plan) with a free **MongoDB Atlas** cluster. Every push to `main` deploys automatically.


1. Create a free cluster on **MongoDB Atlas** and copy its connection string.
2. Push this project to **GitHub**.
3. Import the repo on **Vercel**, add `MONGODB_URI` and `SESSION_SECRET` as environment variables, and deploy. Guest login is on by default; set `ENABLE_GUEST_LOGIN=false` to hide it.
4. Run `npm run seed` once against the Atlas database if you want demo data there.

## Tests

```bash
npm test            # unit tests (matching, permissions, helpers) — under a second
npm run test:e2e    # browser tests with Playwright
```

The **unit tests** (`tests/unit`) use Node's built-in test runner. The **end-to-end tests** (`tests/e2e`) start a fresh in-memory MongoDB and a production build, then click through the real app in Chromium: sign-up and login, the guest demo, the read-only demo admin, and a lost/found match that sends a notification. The first time, install the browser with `npx playwright install chromium`.

**Continuous integration:** every push and pull request runs lint, typecheck, unit tests and the browser tests on GitHub Actions (`.github/workflows/ci.yml`). If a browser test fails, the Playwright report is saved as a download on the run page.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | start the app in development |
| `npm run db` | start a local MongoDB on port 27017 |
| `npm run seed` | reset the database with demo data |
| `npm run build` | production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm test` | unit tests |
| `npm run screenshots` | retake the README screenshots (needs the app running on port 3300) |
| `npm run test:e2e` | Playwright browser tests |
