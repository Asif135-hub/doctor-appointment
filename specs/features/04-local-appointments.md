# Feature 4: My appointments and cancellation

## User story
As a patient, I want my appointments and cancellation option to remain available on this device after restart.

## Plan
1. Initialize a SQLite table on app start.
2. Store appointment details plus the cancellation token after successful booking.
3. Read saved records locally with TanStack Query.
4. Cancel confirmed future appointments using the token and update local status.

## Acceptance criteria
- SQLite persists records across app restarts, including browser persistence on web.
- Invalid/expired tokens produce an error and do not alter the local record.
- A successful cancellation releases the slot for another booking while retaining the cancelled appointment as history.
- Cancelled appointments are excluded from the doctor's upcoming list and appear in the cancelled history filter.
- Cancellation tokens are not logged or sent to analytics.
