# Product specification: Carely Doctor Appointments

## Goal
Help patients find a doctor, book an available appointment, and keep the booking and cancellation option accessible on their device.

## Users
- Patients looking for a participating doctor and an open appointment.
- The existing web dashboard remains the doctor's management interface.

## Phase 1 scope
The Expo Router application runs on iOS, Android, and web. Patients can browse doctors, view availability, book and cancel appointments, and share doctor profiles. Doctors can create an account and sign in from the app; the app shows their account profile, while appointment and availability management remains in the web dashboard.

## Core action
Book an available time with a doctor.

## Features
1. Browse the live doctor directory.
2. View a doctor profile and browse available dates/times.
3. Book a selected slot and receive confirmation.
4. Save appointments and cancellation tokens in SQLite; view them after restarting and cancel a future confirmed booking.
5. Share a doctor profile using the platform share sheet, with a browser fallback.
6. Register and sign in as a doctor, restore the session, view account details, and sign out.

## Product decisions

### SQLite data
- **Chosen:** store a small appointment summary and its cancellation token on the device.
- **Alternative:** require patients to create accounts and fetch their appointments from a private server endpoint.
- **Reason:** the patient flow does not need an account; the saved token lets a patient find and cancel a booking after closing and reopening the app. The app stores only the fields needed for that flow.
- **Code:** `mobile/src/data/local-db.ts` initializes and writes/reads/cancels appointment rows; `mobile/src/hooks/patient-data.ts` connects those operations to TanStack Query; `mobile/src/screens/BookingScreen.tsx` and `AppointmentsScreen.tsx` present the patient flow.

### Native feature
- **Chosen:** share a doctor profile through the native share sheet.
- **Alternative:** schedule local appointment reminders or add haptics.
- **Reason:** sharing helps a patient send a doctor's profile to someone who is helping them choose care, and it does not require notification permissions or a reminder scheduling flow.
- **Code:** `mobile/src/hooks/patient-data.ts` (`shareDoctorProfile`) implements platform sharing; `mobile/src/screens/DoctorScreen.tsx` calls it from the profile screen.

## Data and architecture
- Expo Router + TypeScript client shared by native platforms and browsers.
- TanStack Query owns server state and doctor authentication, booking, and cancellation mutations in `mobile/src/hooks/`.
- Next.js Route Handlers expose a small public patient API; Prisma accesses the existing MySQL-compatible database only on the server.
- Expo SQLite stores patient appointment summaries and bearer cancellation tokens locally. No patient appointment list endpoint is exposed.
- `EXPO_PUBLIC_API_URL` configures the API origin. Keep credentials and database secrets on the backend.

## Acceptance criteria
- A user can browse doctors and open slots from live API responses.
- A valid booking atomically reserves the slot; two requests cannot book the same slot.
- Booking confirmation is written to SQLite and remains after app restart.
- A saved, future confirmed appointment can be cancelled with its stored token.
- The app gives loading/error/empty feedback instead of silently failing.
- Doctor profiles can be shared using the native share sheet or browser share support.
- `npx expo start` serves the app and `npx expo start --web` runs it in a browser.

## Out of scope
Doctor appointment/availability management in the native app, patient accounts, push reminders, payments, telemedicine, and production clinical advice.

## Hosting plan
Proposed: Next.js backend on Vercel Hobby and MySQL-compatible database on TiDB Cloud Starter. The project has not been deployed yet. Do not mark hosting acceptance complete until a stable URL is configured and tested by the student.
