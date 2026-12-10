# Feature 2: Doctor profile and availability

## Goal

Review a doctor's profile and pick an available appointment time on a chosen date so a patient can proceed to booking.

## Constraints

- Route lives in `mobile/src/app/doctor/[id].tsx` and renders `mobile/src/screens/DoctorScreen.tsx`.
- Fetches profile via `GET /api/mobile/doctors/[doctorId]` and open slots via `GET /api/mobile/doctors/[doctorId]/availability?date=YYYY-MM-DD`.
- Backend validates `YYYY-MM-DD` dates and filters out past slots using `Europe/Amsterdam` clinic time (`lib/time.ts`).
- Colours come from `mobile/src/constants/theme.ts`.

## Acceptance Criteria

- [x] Doctor name, specialization, and description render from live API data.
- [x] Changing the date (`YYYY-MM-DD`) fetches open slots for that date and clears any prior selection.
- [x] Loading, error (with Retry button), and empty ("No open times on this date") states are handled.
- [x] Only future `AVAILABLE` slots are displayed and selectable.
- [x] Selecting a slot reveals a Continue button that navigates to `/book` with doctor and slot parameters.

## Out of Scope

- Recurring multi-week calendar views or waitlist sign-ups.
- Editing doctor profile details from the patient screen.
