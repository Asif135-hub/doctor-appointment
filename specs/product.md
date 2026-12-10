# Carely Doctor Appointments

Carely is a cross-platform mobile appointment app for patients to browse participating doctors, inspect live availability, book an open time slot without creating an account, keep their bookings and cancellation tokens on their phone, and share doctor profiles. Doctors can also register and sign in on mobile, while full schedule management stays in the companion Next.js web portal.

## Core action

Find an available doctor and book an appointment slot.

## Features

1. [Doctor directory](./features/01-doctor-directory.md)
2. [Doctor profile and availability](./features/02-doctor-profile-and-share.md)
3. [Book appointment](./features/03-book-appointment.md)
4. [My appointments and cancellation](./features/04-local-appointments.md)
5. [Share doctor profile](./features/05-share-doctor.md)
6. [Doctor mobile sign-in and registration](./features/06-doctor-mobile-auth.md)

## Data

- **API**: Carely Next.js 16 backend (`EXPO_PUBLIC_API_URL` configured in `.env.local`, never committed; template in `.env.example`). Patient endpoints are public; doctor endpoints use a signed Bearer token from `/api/mobile/auth/login`.
- **Endpoints**:
  - `GET /api/mobile/doctors` — public doctor directory with upcoming open slot counts.
  - `GET /api/mobile/doctors/[doctorId]` — public doctor profile.
  - `GET /api/mobile/doctors/[doctorId]/availability?date=YYYY-MM-DD` — bookable open slots for a date (`Europe/Amsterdam`).
  - `POST /api/mobile/appointments` — atomic transactional slot reservation and booking.
  - `DELETE /api/mobile/appointments` — patient cancellation using stored `cancellationToken`.
  - `POST /api/mobile/auth/register`, `POST /api/mobile/auth/login`, `GET /api/mobile/auth/me` — doctor registration, login, and session verification.
- **Stored on the phone**: SQLite (`doctor-appointments.db`, table `appointments`: `id`, `doctorId`, `doctorName`, `patientName`, `date`, `startTime`, `endTime`, `cancellationToken`, `status`). Doctor session token stored in `expo-secure-store` on native (`localStorage` on web).

## Technical choices

- **Stored in SQLite**: Appointment summaries and their cancellation tokens (`src/data/local-db.ts`), instead of requiring patient accounts with a private server endpoint. Patients can book without registering, and their bookings and cancellation ability persist after restarting the app.
- **Native feature**: Native platform Share sheet (`Share.share` with web fallback in `src/hooks/patient-data.ts`, triggered on `src/screens/DoctorScreen.tsx`), instead of local notification reminders. Sharing lets patients send a doctor's profile to family or caregivers without requiring notification permissions.

## Technical core

- [x] Runs in Expo Go
- [x] Live data through TanStack Query
- [x] At least 2 screens with Expo Router
- [x] Something in SQLite that survives a restart
- [x] Loading and error state on every load
- [x] One native feature: Native Share sheet on doctor profile screen
- [x] TypeScript and ESLint without errors
- [x] UI, data and logic in separate files

## Optional

- [x] Dark mode: every screen looks right, all colours from the theme (`src/constants/theme.ts`)
- [x] Design (not Pokédex): consistent Carely style with custom `Plus Jakarta Sans` font (`expo-font`), native bottom tabs, and unified theme tokens
- [x] Clean TypeScript: no `any`, no `as` casts, no `@ts-ignore`
- [x] No warnings: no `console.log`, none in the terminal or on screen
- [x] Tests: one per feature on the logic, `npm test` passes
- [x] CI: lint, tsc, and tests on every push (`.github/workflows/ci.yml`)
- [x] Accessibility: button labels, roles, and largest text size support
- [x] Optimistic update: instant cancellation UI with automatic rollback on failure

## Out of scope

- Patient accounts or patient login.
- Managing doctor availability or clinic schedules inside the mobile app (handled in the web dashboard).
- Payments, insurance billing, push notifications, telemedicine video calls, or medical advice.
