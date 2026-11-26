# Carely patient app

Expo Router app for iOS, Android, and web. It uses TanStack Query for API state and Expo SQLite for the local My Appointments list and cancellation tokens.

## Run locally

1. Start the backend and MySQL database using the repository root README. The API must be reachable at `http://localhost:3000` from a browser on this computer.
2. Copy `.env.example` to `.env.local`. For a physical phone, set `EXPO_PUBLIC_API_URL` to your computer's LAN address, such as `http://192.168.1.25:3000`.
3. Run `npm install`, then `npx expo start` and scan the QR code with Expo Go. Press `w` or run `npx expo start --web` for browser mode.

## Web deployment notes

- Set `EXPO_PUBLIC_API_URL` to the deployed Next.js API origin at build time.
- Export the app with `npx expo export --platform web`. For Vercel, deploy the `mobile/` directory as its own project with build command `npx expo export --platform web` and output directory `dist`; `mobile/vercel.json` sets the cross-origin isolation headers SQLite needs.
- The Next.js API sends CORS preflight responses for the Expo browser app. Keep API requests token-based; do not enable cookie credentials with the wildcard origin.
- Expo SQLite web uses SQLite's WebAssembly support and needs the `Cross-Origin-Embedder-Policy: credentialless` and `Cross-Origin-Opener-Policy: same-origin` response headers on the app origin. Verify against the Expo SQLite docs for the installed SDK before deployment.
- Share works through the browser's Web Share API where supported; on other browsers it may not open a share sheet.
- Proposed hosting: Vercel Hobby for Next.js and TiDB Cloud Starter for its MySQL-compatible database. Nothing has been deployed yet; the student must deploy, set secrets in the provider dashboard, and give the teacher the stable backend URL and private `.env` hand-in.

## App routes

- `/` doctor directory
- `/doctor/[id]` profile, availability and share
- `/book` patient booking
- `/confirmation` successful booking
- `/appointments` locally stored appointments and cancellation
- `/doctor/login` doctor sign-in
- `/doctor/register` doctor account creation
- `/doctor/account` signed-in doctor profile and sign-out

Doctor accounts use the same backend user records as the web portal. The app stores the short-lived mobile session in SecureStore on iOS/Android and browser local storage on web. `AUTH_SECRET` must be configured on the backend.

API errors, loading states, empty states, and retry behavior are part of the screens. Cancellation tokens are bearer credentials; do not log, screenshot, or commit them.
