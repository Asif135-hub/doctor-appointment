# Deployment and grading setup

## Current status

The backend (`backend/`) is ready to deploy on Vercel with a MySQL-compatible hosted database (e.g., TiDB Cloud). Set the root `.env` (or `.env.local`) `EXPO_PUBLIC_API_URL` to the deployed backend URL before grading so the teacher can run `npx expo start` straight from the repo root without a local database running.

## Backend deployment (`backend/`)

1. Create a MySQL-compatible hosted database and note its connection string.
2. Create a Vercel project from this repository and set **Root Directory** to `backend`. Use the detected Next.js build settings.
3. Add these environment variables in the Vercel project settings:
   - `DATABASE_URL` — hosted database connection string.
   - `AUTH_SECRET` — a long, random secret.
   - `NEXT_PUBLIC_APP_URL` — the deployed backend URL.
   - Configure `RESEND_API_KEY` and `EMAIL_FROM` (or SMTP variables) if appointment email delivery is enabled.
4. Run `cd backend && npm run prisma:deploy` once against the hosted database from a secure local terminal, then redeploy if needed.
5. Seed the teacher test doctor account with `cd backend && npm run seed` if the grading flow needs a pre-existing doctor. Share that account privately with the teacher.
6. Verify that `https://<backend-host>/api/mobile/doctors` returns a JSON response before handing in.

Do not commit `.env` or paste production credentials into issues, chat exports, or this repository.

## Expo app configuration (repository root)

For Expo Go grading, copy `.env.example` to `.env` (or `.env.local`) at the repository root with:

```env
EXPO_PUBLIC_API_URL=https://<backend-host>
```

Then run directly from the repository root:

```bash
npm install
npx expo start
```

Scan the QR code in Expo Go (or press `w` for web).

## Private hand-in

Send the teacher the GitHub repo link, the `.env` containing `EXPO_PUBLIC_API_URL`, and test doctor credentials through Teams. Never commit live secrets or passwords to GitHub.
