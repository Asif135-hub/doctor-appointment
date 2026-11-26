# Feature 1: Doctor directory

## User story
As a patient, I want to see doctors and their specialties so I can decide who to visit.

## Plan
1. Add a public API route returning only public doctor fields and a count of future open slots.
2. Load the directory with TanStack Query.
3. Render loading, error/retry, empty, and doctor card states.
4. Link each card to the profile screen.

## Acceptance criteria
- No password, email, license number, or patient data is returned.
- Refresh/retry reloads the live directory.
