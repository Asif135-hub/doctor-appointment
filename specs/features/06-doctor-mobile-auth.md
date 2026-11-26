# Doctor mobile sign-in and registration

## User story

As a doctor, I want to create an account or sign in from the Expo app so I can use Carely on my phone.

## Acceptance criteria

- A doctor can register with name, email, phone, license number, specialization, and a confirmed password.
- The API validates submissions with the same rules as web registration and reports duplicate email/license conflicts.
- A registered doctor can sign in with the same credentials used on the web.
- The API returns a signed, expiring mobile session; the app stores it in encrypted device storage on iOS/Android and browser storage on web.
- The app restores and validates a saved session on startup and supports signing out.
- The home screen links to doctor sign-in and registration, and the signed-in doctor can view their account details.

## Implementation locations

- API routes: `app/api/mobile/auth/`
- Session token validation: `lib/mobile-auth.ts`
- Mobile screens: `mobile/src/app/doctor/`
- Session storage and provider: `mobile/src/auth/session.tsx`
