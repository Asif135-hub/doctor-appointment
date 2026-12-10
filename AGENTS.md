# Carely Doctor Appointments

A cross-platform doctor appointment mobile app (Expo React Native at the repository root) backed by a Next.js 16 + Prisma + MySQL API in `backend/` (`EXPO_PUBLIC_API_URL`).

## Course Workflow & Structure Rules
- Expo Router, TanStack Query, `expo-sqlite`. Must run in Expo Go straight from the root (`npx expo start`).
- Strict separation of concerns in `src/`:
  - Routes in `src/app/` (thin wrappers only).
  - Screen UI in `src/screens/` and reusable UI in `src/components/`.
  - Data hooks and mutations in `src/hooks/`.
  - API client, runtime parsers, pure domain logic, and SQLite access in `src/data/`.
  - Light/Dark theme tokens in `src/constants/theme.ts`.
- Do not put `fetch` calls or SQL queries directly in screens.
- Shared setup (always reuse — never create a duplicate):
  - API client & runtime parsers: `src/data/api.ts` (`api`, `queryClient`, `parseDoctorList`, `parseAppointment`, etc.)
  - Local SQLite database: `src/data/local-db.ts` (`doctor-appointments.db`, mounted in `src/app/_layout.tsx`)
  - Theme palette (Light & Dark): `src/constants/theme.ts` (`useThemeColors`, `lightColors`, `darkColors`)
  - Doctor session provider: `src/auth/session.tsx` (`DoctorAuthProvider`, `useDoctorAuth`)
  - Backend booking transactions: `backend/lib/booking-service.ts` (shared by `backend/lib/appointments.ts` and `backend/app/api/mobile/appointments/route.ts`)
- Before writing code for an issue: post a plan (which files, how, open questions) and a `- [ ]` task list as one comment on the issue with `gh issue comment`. Wait for confirmation, then tick off tasks with `gh issue comment --edit-last` while building.

## Project Lessons & Rules
- **Expo SDK 58**: Use `SafeAreaProvider` and safe-area insets for headers; pass flattened style objects on `Link asChild` children; keep route files thin.
- **Timezone discipline**: All clinic dates and slot times use `Europe/Amsterdam` (`backend/lib/time.ts`). Never compare wall-clock slot times against UTC without `combineSlotDateTime` / `isPastSlot`.
- **Atomic slot booking & rebooking**: Reserve slots inside a Prisma `$transaction` using conditional `updateMany({ where: { id, status: "AVAILABLE" } })`. Keep cancelled appointment rows for history and allow rebooking released slots.
- **Resilient email delivery**: Always wrap SMTP/Resend calls in `try/catch` after DB commits so an email outage never turns a completed booking or cancellation into a 500 error.
- **Clean TypeScript**: No `any`, no `@ts-ignore`, and no `as` casts (`as const` is fine). Use runtime type guards or Zod schemas at API and storage boundaries.
- **Verification**: Before declaring any task done, run `npm test`, `npx tsc --noEmit`, and `npm run lint` at the root AND in `backend/`.
