# Feature 3: Book appointment

## Goal

Reserve a selected appointment slot with patient contact details and receive immediate confirmation without creating an account.

## Constraints

- Routes live in `src/app/book.tsx` and `src/app/confirmation.tsx`, rendering `BookingScreen.tsx` and `ConfirmationScreen.tsx`.
- Validates input on the client (`validateBookingDetails` in `src/data/logic.ts`) and on the server (`bookingSchema` in `backend/lib/validations.ts`).
- Uses the shared transactional booking service (`bookAppointment` in `backend/lib/booking-service.ts`) so two requests cannot book the same slot.
- Saves the created appointment and cancellation token to SQLite (`saveAppointment` in `src/data/local-db.ts`) before navigating to confirmation.

## Acceptance Criteria

- [x] Invalid name, email, or phone shows a clear inline error without calling the API.
- [x] Valid submission atomically marks the slot `BOOKED` and creates one appointment record.
- [x] If another patient booked the slot first, the API returns HTTP `409` and the screen explains that the slot is no longer available.
- [x] Successful booking persists the summary and `cancellationToken` in SQLite and opens the confirmation screen.
- [x] Email delivery failures do not break or roll back a completed booking.

## Out of Scope

- Patient accounts or online payment processing.
- Rescheduling an existing appointment in-place.
