# Deployment and grading setup

## Current status

The backend is **not deployed**. The intended setup is the Next.js API on Vercel with a MySQL-compatible hosted database. The mobile app's `.env.local` currently points at a development API and must be changed to the deployed API origin before the teacher can use it away from the development computer.

## Backend deployment

1. Create a MySQL-compatible hosted database and note its connection string.
2. Create a Vercel project from this repository with the repository root as the project root. Use the detected Next.js build settings.
3. Add these environment variables in the Vercel project settings:
   - `DATABASE_URL` — hosted database connection string.
   - `AUTH_SECRET` — a long, random secret.
   - `NEXT_PUBLIC_APP_URL` — the deployed backend URL.
   - Configure `RESEND_API_KEY` and `EMAIL_FROM` only if appointment email delivery is required.
4. Run `npm run prisma:deploy` once against the hosted database from a secure local terminal, then redeploy if needed.
5. Seed the teacher test doctor account with `npm run seed` if the grading flow needs a pre-existing doctor. Share that account privately with the teacher.
6. Check that `https://<backend-host>/api/mobile/doctors` returns a JSON response before handing it in.

Do not commit `.env` or paste production credentials into issues, chat exports, or this repository.

## Expo app configuration

For Expo Go grading, create `mobile/.env.local` with:

```env
EXPO_PUBLIC_API_URL=https://<backend-host>
```

Start the API first, then run `npx expo start` from `mobile/` and scan the QR code. The teacher should be able to read the doctor directory and complete a booking without the developer's laptop or Docker database running.

To host the browser build separately, deploy the `mobile/` directory as a static Vercel project with build command `npx expo export --platform web` and output directory `dist`. `mobile/vercel.json` provides the cross-origin isolation headers used by Expo SQLite on web. Set `EXPO_PUBLIC_API_URL` for that project to the same backend origin.

## Private hand-in

Give the teacher the deployed API URL, the required `.env` values or a teacher-specific `.env` file, and test account credentials through the private channel requested by the teacher. Never put the live secrets or password in GitHub.
