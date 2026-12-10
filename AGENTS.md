<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Carely Doctor Appointments

A cross-platform doctor appointment mobile app (Expo React Native) backed by a Next.js 16 + Prisma + MySQL API (`EXPO_PUBLIC_API_URL`).

## Course Workflow & Structure Rules
- Expo Router, TanStack Query, `expo-sqlite`. Must run in Expo Go.
- Strict separation of concerns in `mobile/`:
  - Routes in `mobile/src/app/` (thin wrappers only).
  - Screen UI in `mobile/src/screens/` and reusable UI in `mobile/src/components/`.
  - Data hooks and mutations in `mobile/src/hooks/`.
  - API client, runtime parsers, pure domain logic, and SQLite access in `mobile/src/data/`.
  - Light/Dark theme tokens in `mobile/src/constants/theme.ts`.
- Do not put `fetch` calls or SQL queries directly in screens.
- Shared setup (always reuse — never create a duplicate):
  - API client & runtime parsers: `mobile/src/data/api.ts` (`api`, `queryClient`, `parseDoctorList`, `parseAppointment`, etc.)
  - Local SQLite database: `mobile/src/data/local-db.ts` (`doctor-appointments.db`, mounted in `mobile/src/app/_layout.tsx`)
  - Theme palette (Light & Dark): `mobile/src/constants/theme.ts` (`useThemeColors`, `lightColors`, `darkColors`)
  - Doctor session provider: `mobile/src/auth/session.tsx` (`DoctorAuthProvider`, `useDoctorAuth`)
  - Backend booking transactions: `lib/booking-service.ts` (shared by `lib/appointments.ts` and `app/api/mobile/appointments/route.ts`)
- Before writing code for an issue: post a plan (which files, how, open questions) and a `- [ ]` task list as one comment on the issue with `gh issue comment`. Wait for confirmation, then tick off tasks with `gh issue comment --edit-last` while building.

## Project Lessons & Rules
- **Timezone discipline**: All clinic dates and slot times use `Europe/Amsterdam` (`lib/time.ts`). Never compare wall-clock slot times against UTC without `combineSlotDateTime` / `isPastSlot`, and never compute "today" with `new Date().toISOString().slice(0, 10)` when filtering clinic schedules.
- **Atomic slot booking & rebooking**: Reserve slots inside a Prisma `$transaction` using conditional `updateMany({ where: { id, status: "AVAILABLE" } })`. Keep cancelled appointment rows for history and allow rebooking released slots.
- **Resilient email delivery**: Always wrap SMTP/Resend calls in `try/catch` after DB commits so an email outage never turns a completed booking or cancellation into a 500 error.
- **Clean TypeScript**: No `any`, no `@ts-ignore`, and no `as` casts (`as const` is fine). Use runtime type guards or Zod schemas at API and storage boundaries.
- **Mobile specifics**: See [mobile/AGENTS.md](./mobile/AGENTS.md) for Expo SDK 58 rules (safe-area insets, flattened styles on `Link asChild`, no nested `.git` inside `mobile/`).
- **Verification**: Before declaring any task done, run `npm test`, `npx tsc --noEmit`, and `npm run lint` in the root AND `npm test`, `npx tsc --noEmit`, and `npm run lint` in `mobile/`.
