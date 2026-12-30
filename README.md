# GM GYM: website and admin

Public site in French, English and Arabic, plus an admin dashboard for members, renewals and referrals.
Next.js 16, TypeScript, Tailwind CSS 4, React Three Fiber, Framer Motion, PostgreSQL, Prisma 7.

## Run it on your computer

You need Node.js 20.19 or newer. PostgreSQL is included for development.

1. `npm install`
2. Copy `.env.example` to `.env` and set `ADMIN_PASSWORD` (12 characters or more).
3. In a first terminal, start the database and leave it open: `npm run db:local`
4. In a second terminal, create the tables and demo data: `npm run db:setup`
5. `npm run dev`

The site is at http://localhost:3000 and the admin at http://localhost:3000/admin.
Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

| Command | What it does |
|---|---|
| `npm test` | Referral, date, phone and password tests. Uses the separate `gym_test` database and wipes it. |
| `npm run typecheck` | TypeScript check |
| `npm run db:seed -- --reset` | Wipes the local database and reloads demo data |
| `npm run admin:create` | Creates the admin in `.env`, or resets their password and signs them out |

## Before launch

| What | Where |
|---|---|
| Name, city, address, phone, WhatsApp, map | `src/lib/site.ts` |
| Prices | Admin > Plans (the seeded prices are placeholders) |
| Facilities, programs, coaches, testimonials, FAQ | `src/content/fr.ts`, `en.ts`, `ar.ts` |
| Class schedule | `src/content/schedule.ts`, then set `isExample` to `false` |
| Photos | `public/images/`, listed in the gallery section of `src/app/[lang]/page.tsx` |

Have a native speaker read the Arabic text. The phone and WhatsApp links stay hidden until their numbers are set.
Moroccan law 09-08 covers personal data such as names and phone numbers: check the CNDP declaration before collecting any.

## Deploy

Any host that runs Node.js works, with a managed PostgreSQL (Neon, Supabase, Railway, Render).

**Vercel**
1. Push the project to a private Git repository and import it in Vercel.
2. Set `DATABASE_URL` (pooled address), `DIRECT_URL` (direct address) and `NEXT_PUBLIC_SITE_URL` (`https://your-domain`).
3. Set the build command to `npx prisma migrate deploy && npm run build`.

**Docker**
1. `docker build --build-arg NEXT_PUBLIC_SITE_URL=https://your-domain -t gym .`
2. `docker run -p 3000:3000 -e DATABASE_URL=... gym` (tables are created on start).
3. Put it behind an HTTPS proxy that overwrites `X-Forwarded-For`. The admin login needs HTTPS.

**First admin.** On your computer, point `DATABASE_URL` in `.env` at the production database, set a new strong
`ADMIN_PASSWORD`, then run `npm run db:seed -- --no-demo`. This adds the plans and the admin, with no demo customers.
Afterwards, change `.env` back to the local database.

Turn on daily backups at your database provider.

## Admin app on a phone

Once the site is online over HTTPS, open `https://your-domain/admin` on the phone:

- **Android (Chrome):** menu > Add to Home screen > Install.
- **iPhone (Safari):** Share > Add to Home Screen.

The admin then opens from its own icon, without the browser bars. It needs a connection and keeps no member data on the
phone. Sign-in lasts 12 hours, as in the browser. Only `/admin` installs as this app, not the public site.
The app name and colours are in `src/app/admin.webmanifest/route.ts`, the icons in `public/icons/`.

## Referral rule

`src/lib/membership.ts` is the only code that changes memberships or referrals. The same rules exist as constraints and
triggers in `prisma/migrations/0002_guards`, so a script or SQL console cannot break them either.

- A referral is created only when a new customer is added and an existing paying customer is chosen as the referrer.
- **Pending** becomes **Eligible** when a yearly subscription is confirmed as paid. Undoing that payment reverses it.
- "Add 1 free month" shows both dates; Save recalculates them and stops if the end date changed in the meantime.
- One reward per new customer, ever. The reward history cannot be edited or deleted.
- 31 January + 1 month = 28 or 29 February.
