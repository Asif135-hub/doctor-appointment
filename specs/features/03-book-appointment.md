# Feature 3: Book appointment

## User story
As a patient, I want to book an available slot with my contact details.

## Plan
1. Validate patient inputs on client and server.
2. Reserve the slot and create the appointment in one database transaction.
3. Return confirmation and cancellation token once.
4. Save the appointment summary and token to local SQLite.

## Acceptance criteria
- Invalid details show a clear message.
- If a slot was taken meanwhile, the app explains and allows the user to choose again.
- Patient appointment data is not exposed through directory/profile endpoints.
