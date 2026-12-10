# Feature 6: Doctor mobile sign-in and registration

## Goal

Allow doctors to register an account or sign in from the Expo mobile app, restore their session on launch, view their account summary, and sign out.

## Constraints

- Routes live in `mobile/src/app/doctor/login.tsx`, `register.tsx`, and `account.tsx`.
- Backend routes live in `app/api/mobile/auth/{register,login,me}/route.ts` with rate limiting and signed JWT tokens (`lib/mobile-auth.ts`).
- Session state is managed in `mobile/src/auth/session.tsx` using `expo-secure-store` on native (`localStorage` on web) and runtime validation (`parseDoctorSession`).
- Colours come from `mobile/src/constants/theme.ts`.

## Acceptance Criteria

- [x] A doctor can register with name, email, phone, medical license number, specialization, and confirmed password.
- [x] Duplicate email or license number returns HTTP `409` with a clear error message.
- [x] A registered doctor can sign in and receive a signed Bearer token validated by `/api/mobile/auth/me`.
- [x] Restarting the app restores and verifies the saved session automatically.
- [x] Signing out clears stored credentials and returns to the home screen.

## Out of Scope

- Creating/disabling availability slots or managing patient appointments inside the mobile app (available in the web doctor dashboard).
- Password reset or email verification flows.
