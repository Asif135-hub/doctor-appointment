# Feature 4: My appointments and cancellation

## Goal

View previously booked appointments stored on the device after restarting the app and cancel a confirmed future appointment with its stored token.

## Constraints

- Route lives in `mobile/src/app/appointments.tsx` and renders `mobile/src/screens/AppointmentsScreen.tsx`.
- SQLite table `appointments` is initialized in `mobile/src/data/local-db.ts` via `SQLiteProvider` in `mobile/src/app/_layout.tsx`.
- Local appointments are read via TanStack Query (`useLocalAppointments`) and cancelled via `useCancelAppointment` (`DELETE /api/mobile/appointments`) with optimistic update and rollback on failure.
- Cancellation tokens are never logged or exposed in public endpoints.

## Acceptance Criteria

- [x] Saved appointments persist across app restarts in Expo SQLite.
- [x] Empty, loading, and error states are displayed clearly.
- [x] Tapping Cancel optimistically marks the appointment `CANCELLED` in the UI and rolls back if the server rejects the request.
- [x] Successful cancellation updates the local SQLite record, releases the slot on the backend for rebooking, and keeps the cancelled row in history.
- [x] Invalid or past cancellation tokens return an error without corrupting local state.

## Out of Scope

- Syncing patient appointments across multiple devices.
- Deleting cancelled appointment history rows from the database.
