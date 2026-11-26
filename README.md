# Doctor Appointment System

A Next.js doctor appointment system where patients can book appointments without creating accounts, and doctors can log in to manage availability and appointments.

## Technologies

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Prisma ORM
- MySQL
- Auth.js / NextAuth
- Zod
- Resend-ready email abstraction

## Development Setup

Install dependencies:

```bash
npm install
```

## Docker Database Setup

If you have Docker Desktop installed, start a local MySQL database and phpMyAdmin:

```bash
docker compose up -d
```

Use this local database URL in `.env`:

```bash
DATABASE_URL="mysql://doctor_user:doctor_password@localhost:3306/doctor_appointment"
```

phpMyAdmin will be available at:

```text
http://localhost:8080
```

phpMyAdmin login:

```text
Server: mysql
Username: root
Password: root_password
```

Create a local environment file:

```bash
cp .env.example .env
```

Set `DATABASE_URL` to a MySQL database:

```bash
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/doctor_appointment"
```

Generate the Prisma client:

```bash
npm run prisma:generate
```

Run the database migration:

```bash
npm run prisma:deploy
```

Seed development data:

```bash
npm run seed
```

Start the app:

```bash
npm run dev
```

## Environment Variables

- `DATABASE_URL`: MySQL connection string used by Prisma.
- `AUTH_SECRET`: secret for Auth.js sessions.
- `RESEND_API_KEY`: API key for Resend.
- `EMAIL_FROM`: sender address for appointment emails.
- `SMTP_HOST`, `SMTP_PORT`, and `SMTP_SECURE`: optional SMTP server connection settings.
- `SMTP_USER` and `SMTP_PASS`: optional SMTP credentials. When configured, SMTP is used before Resend.
- `NEXT_PUBLIC_APP_URL`: public application URL used for links in email.

## Development Doctor Accounts

These accounts are created by `npm run seed`:

- `ahmed@example.com` / `DevPassword123!`
- `sarah@example.com` / `DevPassword123!`

## Database Strategy

The application uses MySQL through Prisma. Appointment dates are displayed for `Europe/Amsterdam`. Availability stores a calendar date plus start and end time values, which keeps slot selection stable for the doctor schedule. Later booking and cancellation flows must run inside database transactions so only one appointment can claim a slot.

Important constraints:

- Doctor emails are unique through the related `User.email`.
- Each doctor can only have one slot for the same date/start/end time.
- Each slot can have at most one confirmed booking at a time. Cancelled appointment rows remain as history and may share a slot with a later rebooking.
- Cancellation tokens are unique and must be generated with a secure random generator in the booking flow.

## Implemented Workflows

- Public homepage and doctor listing.
- Doctor detail page with date-based available slots.
- Patient booking form with server-side validation.
- Transactional appointment creation that atomically marks the selected slot as booked.
- Secure cancellation-token flow for patients.
- Doctor login with Auth.js credentials.
- Doctor self-registration with a unique medical license number.
- Protected doctor dashboard.
- Appointment filters for today, upcoming, past, and cancelled.
- Doctor availability creation, bulk slot generation, and slot disabling.
- Doctor profile editing.
- Resend-backed appointment confirmation and cancellation emails.

## Local Verification

After configuring MySQL:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev
```

Then open `http://localhost:3000`.

The live database migration and seed require a valid `DATABASE_URL` in `.env`.

## Carely Expo app (Phase 1)

The `mobile/` folder is an Expo Router patient app that runs on iOS, Android, and web. Start the API and database above first. Then:

```bash
cd mobile
npm install
```

Copy `mobile/.env.example` to `mobile/.env.local` and set `EXPO_PUBLIC_API_URL` to the backend origin. Use your computer's LAN IP (not `localhost`) when opening Expo Go on a physical phone. Start Expo with `npx expo start`; press `w` for web.

The API routes under `/api/mobile` return public doctor/availability data and support booking/cancellation. TanStack Query handles server requests. Expo SQLite stores My Appointments and their cancellation tokens. Read [mobile/README.md](mobile/README.md) for browser SQLite hosting headers and deployment notes.

Read [docs/deployment.md](docs/deployment.md) for the teacher-ready hosting and `.env` hand-in steps. The backend is not deployed yet.

## Assignment hand-in status

Product and feature specs are in `specs/`, and `docs/explanation.md` contains the three course questions for the student to answer in their own words. Draft GitHub issue plans are in `docs/github-issues.md`. Create the actual issues in the student's GitHub repo, export one issue chat, fill in the explanation, and provide the teacher the stable backend URL and private `.env` after deployment. The Vercel/TiDB plan is not live yet.
