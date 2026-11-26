<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Carely Doctor Appointment System — Agent Instructions

## Architecture & Boundaries
- **Backend (`app/`, `lib/`, `prisma/`)**: Next.js 16 App Router (`proxy.ts` instead of deprecated `middleware.ts`), Prisma ORM with MySQL, Auth.js credentials for doctors, and Zod validation. Database credentials, `AUTH_SECRET`, and email secrets stay strictly on the server.
- **Mobile (`mobile/`)**: Expo Router (SDK 58) + React Native + TypeScript + TanStack Query + Expo SQLite. See [mobile/AGENTS.md](./mobile/AGENTS.md) for mobile-specific rules.
- **Shared booking rules**: All appointment creation, cancellation, and completion transactions live in `lib/booking-service.ts` and are reused by both web Server Actions (`lib/appointments.ts`) and mobile API routes (`app/api/mobile/appointments/route.ts`).

## Project Lessons & Rules
- **Timezone discipline**: All clinic dates and slot times use `Europe/Amsterdam` (`lib/time.ts`). Never compare wall-clock slot times against UTC without `combineSlotDateTime` / `isPastSlot`, and never compute "today" with `new Date().toISOString().slice(0, 10)` when filtering clinic schedules.
- **Atomic slot booking & rebooking**: Reserve slots inside a Prisma `$transaction` using conditional `updateMany({ where: { id, status: "AVAILABLE" } })`. Keep cancelled appointment rows for history and allow rebooking released slots.
- **Resilient email delivery**: Always wrap SMTP/Resend calls in `try/catch` after DB commits so an email outage never turns a completed booking or cancellation into a 500 error.
- **Clean TypeScript**: Avoid `any`, `@ts-ignore`, and unsafe `as` casts. Use runtime type guards or Zod schemas at API and storage boundaries.
- **Thin routes & separation of concerns**: Keep Expo Router files in `mobile/src/app/` thin; put UI in `mobile/src/screens/` & `mobile/src/components/`, hooks/mutations in `mobile/src/hooks/`, and API/SQLite access in `mobile/src/data/`.
- **Verification**: Before declaring any task done, run `npm test`, `npx tsc --noEmit`, and `npm run lint` in the root AND `npm test`, `npx tsc --noEmit`, and `npm run lint` in `mobile/`.
