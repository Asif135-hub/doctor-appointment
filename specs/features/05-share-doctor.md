# Feature 5: Share doctor profile

## Goal

Share a doctor's name, specialization, description, and public profile link using the phone's native share sheet.

## Constraints

- Triggered from the Share button on `mobile/src/screens/DoctorScreen.tsx`.
- Share message formatting lives in `formatDoctorShareMessage` (`mobile/src/data/logic.ts`) and platform sharing lives in `shareDoctorProfile` (`mobile/src/hooks/patient-data.ts`).
- Uses React Native's built-in `Share.share` on iOS/Android, with `navigator.share` / clipboard fallback on web.
- No extra native dependencies required (runs in Expo Go).

## Acceptance Criteria

- [x] Tapping "Share profile" opens the native share sheet on iOS and Android.
- [x] Shared text includes the doctor's name, specialization, description, and public profile URL.
- [x] On web, uses browser share or copies details to the clipboard with confirmation.
- [x] Dismissing the share sheet leaves the doctor screen responsive with no error banner.

## Out of Scope

- Sharing private patient booking details or cancellation tokens.
- Generating custom share images or QR codes.
