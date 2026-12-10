# Explanation - Carely Doctor Appointments

**Route:** Own idea. **Tools:** Antigravity / AI coding assistant + GitHub CLI (`gh`).

> Note: Review and adjust these answers in your own voice before submitting so they reflect how you explain the project during assessment. Every file and line reference below has been verified against the repository.

## 1. Your technical choices

- **Stored in SQLite (`mobile/src/data/local-db.ts:4-33`)**: I store each booked appointment summary together with its `cancellationToken` in a local SQLite table (`appointments` inside `doctor-appointments.db`), mounted through `SQLiteProvider` in `mobile/src/app/_layout.tsx:24`. The alternative was requiring patients to create accounts and fetch their appointments from an authenticated backend endpoint. SQLite fits better because patients can book without signing up, their bookings survive closing and reopening the app, and they can cancel directly with their stored token without exposing a public patient-appointments API. This choice did not change during implementation.
- **Native feature (`mobile/src/hooks/patient-data.ts:116-129` and `mobile/src/screens/DoctorScreen.tsx:24`)**: I chose React Native's native `Share.share` sheet (with `navigator.share` / clipboard fallback on web) so a patient can share a doctor's name, specialization, bio, and profile URL with a family member or caregiver. The alternative was scheduling local appointment notifications. Sharing fits the patient discovery flow directly and works cleanly in Expo Go without requiring notification permissions.

## 2. Pick one feature and explain how it works, from API call to screen.

**Feature: Doctor directory (Feature 1) & Appointment cancellation (Feature 4).**

For the doctor directory, `HomeScreen` (`mobile/src/screens/HomeScreen.tsx:11`) calls the `useDoctorDirectory` hook in `mobile/src/hooks/patient-data.ts:24-29`. That hook uses TanStack Query (`useQuery` with key `['doctors']`) to call `api('/api/mobile/doctors', parseDoctorList)` in `mobile/src/data/api.ts:154-179`. On the backend, `app/api/mobile/doctors/route.ts:16-43` queries Prisma for public doctor fields and upcoming `AVAILABLE` slots (filtering out past slots in `Europe/Amsterdam` via `isPastSlot` in `lib/time.ts:89-91`). Back in the mobile app, `parseDoctorList` validates the JSON shape at runtime without unsafe `as` casts, TanStack Query caches the result, and `HomeScreen` renders `<Loading />` while loading, `<Problem />` with a Retry button on error, an empty notice if no doctors exist, or tappable doctor cards linking to `/doctor/[id]`.

## 3. Name a suggestion from the agent that you rejected or changed.

1. **Expo SDK 57 vs. SDK 58**: When Expo Go reported an SDK version mismatch on SDK 57, the agent first suggested installing an older version-matched Expo Go build or switching to a custom development build. I rejected that and chose to upgrade `mobile/` to Expo SDK 58 instead so the app runs directly in current Expo Go via QR code for grading.
2. **Code review & rubric audit (`chat-history/issue-04-local-appointments-and-ci.md`)**: During the full project audit, I asked the agent to check the codebase against the InHolland course repository and fix every gap one by one—including fixing `mobile/` ESLint (`mobile/eslint.config.js`), removing unsafe `as` casts in `mobile/src/data/api.ts` and `mobile/src/auth/session.tsx`, adding optimistic cancellation with rollback in `mobile/src/hooks/patient-data.ts:83-113`, adding Dark Mode in `mobile/src/constants/theme.ts`, and removing a nested `mobile/.git` folder before pushing to GitHub (commit `de366a9`).
