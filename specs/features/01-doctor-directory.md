# Feature 1: Doctor directory

## Goal

Browse participating doctors and their specializations on the home screen so a patient can choose who to visit.

## Constraints

- Route lives in `mobile/src/app/index.tsx` and renders `mobile/src/screens/HomeScreen.tsx`.
- Fetches live data from `GET /api/mobile/doctors` through `useDoctorDirectory` (`mobile/src/hooks/patient-data.ts`) and `parseDoctorList` (`mobile/src/data/api.ts`).
- Colours come from `mobile/src/constants/theme.ts` (light and dark mode).
- Only public doctor fields (`id`, `name`, `specialization`, `description`, `phone`, `availableSlots`) are returned by the API.

## Acceptance Criteria

- [x] The home screen loads the live doctor directory via TanStack Query.
- [x] Each doctor card displays name, specialization, short bio, and count of upcoming open slots.
- [x] Loading, error (with Retry button), and empty states are shown clearly.
- [x] Tapping a doctor card navigates to `/doctor/[id]`.
- [x] No password, email, license number, or patient data is exposed by `/api/mobile/doctors`.

## Out of Scope

- Patient favorites or doctor ratings/reviews.
- Map or distance-based doctor search.
