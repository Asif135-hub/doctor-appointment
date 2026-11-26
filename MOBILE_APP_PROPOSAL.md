# Doctor Appointment Mobile App Proposal

## Project Summary

I propose extending my existing Doctor Appointment System into a cross-platform mobile application using Expo, React Native, and TypeScript. The mobile application will allow patients to find doctors, view available time slots, book appointments, receive confirmation emails, and cancel appointments.

The existing Next.js application will remain the secure backend and doctor-management website. It will provide API endpoints to the mobile application and continue to manage authentication, business logic, Prisma, MySQL, and email delivery. This approach lets the project demonstrate how React knowledge transfers to React Native while keeping sensitive database and email credentials on the server.

## Problem Statement

Patients often need a fast and accessible way to find a doctor and reserve an appointment. A mobile application can make this workflow easier by providing a focused interface that patients can use from their phones without creating an account.

Doctors also need a reliable way to publish availability and manage appointments. The existing web dashboard already supports this workflow, so the proposed mobile application will initially focus on the patient experience and reuse the existing server-side functionality.

## Project Goals

- Build a functional mobile application with Expo and React Native.
- Apply React and TypeScript concepts in a mobile environment.
- Connect a mobile frontend to a Next.js backend through HTTP APIs.
- Reuse the existing appointment rules, database, validation, and email system.
- Provide a simple and accessible patient booking experience.
- Use a structured, spec-driven development process.
- Test the most important booking and cancellation workflows.

## Target Users

### Patients

Patients can browse doctors, inspect available appointments, submit their contact information, book a time slot, and cancel using a secure link or token.

### Doctors

Doctors will continue to use the existing web dashboard during the first phase. Mobile doctor registration, authentication, and appointment management may be added in the second phase.

## Phase 1: Patient Mobile Application

Phase 1 will deliver the minimum complete mobile workflow:

1. Display a list of available doctors.
2. Display a doctor's profile and specialization.
3. Display available appointment dates and time slots.
4. Collect and validate patient booking information.
5. Create an appointment through the backend API.
6. Display a booking confirmation screen.
7. Send the existing confirmation email with cancellation information.
8. Support appointment cancellation through a secure link or token.
9. Provide loading, empty, success, and error states.

Patients will not need an account during Phase 1. This keeps the scope realistic and matches the existing web application.

## Phase 2: Doctor Mobile Features

Phase 2 may include:

- Doctor registration using a unique medical license number.
- Doctor login and secure mobile session storage.
- Appointment lists and appointment status management.
- Availability creation and disabling.
- Doctor profile editing.
- Push notifications and appointment reminders.
- Deep links that open confirmation or cancellation screens in the app.

Phase 2 will only begin after the Phase 1 patient workflow is complete and tested.

## Technical Architecture

```text
Expo / React Native mobile application
                |
                | HTTPS and JSON
                v
Next.js Route Handlers / API
                |
                +-- Appointment business logic
                +-- Zod validation
                +-- Auth.js authentication
                +-- Email service
                |
                v
          Prisma and MySQL
```

### Mobile Frontend

- Expo
- React Native
- TypeScript
- Expo Router
- React hooks for local interface state
- SecureStore for future authentication tokens

### Existing Backend

- Next.js App Router
- TypeScript
- Prisma ORM
- MySQL in Docker for local development
- Zod validation
- Auth.js for doctor authentication
- SMTP or Resend for confirmation email delivery

Prisma and MySQL will only be accessed by the backend. Database credentials, authentication secrets, and email credentials will never be included in the mobile application.

## Required API Endpoints

The existing server actions will be reused through a small API layer. The initial API will provide endpoints similar to:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/doctors` | List doctors |
| `GET` | `/api/doctors/[doctorId]` | Get a doctor and available slots |
| `POST` | `/api/appointments` | Validate and create an appointment |
| `POST` | `/api/appointments/cancel` | Cancel an appointment securely |

The API will return appropriate HTTP status codes and structured JSON error messages. Appointment creation will continue to use a database transaction to prevent two patients from booking the same slot.

## State-Management Decisions

- Component state will manage form fields, loading indicators, and temporary messages.
- Expo Router will manage navigation and route parameters.
- Server data will be loaded through the Next.js API.
- Shared server-state caching may use TanStack Query if it improves loading, retry, and invalidation behavior.
- Global Context will only be introduced when genuinely shared mobile state is required.

This keeps state close to its owner and avoids adding unnecessary global state.

## Validation, Security, and Privacy

- Validate booking data on both the mobile client and server.
- Treat all mobile input as untrusted on the backend.
- Use secure random cancellation tokens.
- Keep database and email secrets exclusively on the server.
- Use HTTPS in deployed environments.
- Avoid exposing private doctor or patient data in API responses.
- Store future authentication tokens using Expo SecureStore rather than ordinary local storage.
- Return generic authentication errors without exposing sensitive details.

## Testing and Verification

The project will be verified at several levels:

- Unit tests for validation and reusable business rules.
- API tests for successful and rejected appointment requests.
- A concurrency test to confirm that one slot cannot be booked twice.
- Component tests for important mobile screens where practical.
- End-to-end manual testing on Expo Go and an Android or iOS simulator.
- Verification of email delivery and cancellation links.
- Testing of loading, offline, empty, invalid-input, and server-error states.

## Development Process

I will use a spec-driven and incremental workflow:

1. Define requirements and acceptance criteria for one workflow.
2. Plan the required API and mobile changes.
3. Implement a small feature.
4. Run type checking, linting, and relevant tests.
5. Review and explain the code before committing it.
6. Update the specification when requirements change.

AI tools may support planning, explanation, and implementation, but I remain responsible for understanding, reviewing, testing, and explaining all submitted code.

## Proposed Schedule

| Stage | Estimated time | Deliverable |
| --- | ---: | --- |
| Project setup and specification | 3 hours | Expo project, navigation, environment configuration |
| Public backend API | 5 hours | Doctor, availability, booking, and cancellation endpoints |
| Doctor browsing screens | 4 hours | Doctor list and doctor details |
| Booking workflow | 5 hours | Slot selection, form, validation, and confirmation |
| Cancellation and email verification | 3 hours | Complete cancellation workflow |
| Testing and refinement | 4 hours | Tests, error states, accessibility, and responsive layouts |
| Documentation and demonstration | 2 hours | README, architecture explanation, and demo preparation |

The estimated Phase 1 workload is approximately **26 focused hours**. Phase 2 will be estimated separately after Phase 1 is evaluated.

## Success Criteria

Phase 1 will be considered complete when:

- The application runs through Expo on a physical device or simulator.
- Patients can browse doctors and available time slots.
- Valid appointment information creates exactly one database record.
- An already-booked slot cannot be booked again.
- Invalid data produces a useful error without creating an appointment.
- A confirmation email is sent after successful booking.
- A patient can cancel using the secure cancellation workflow.
- Secrets remain on the backend.
- The primary workflow is documented, tested, and explainable.

## Expected Learning Outcomes

By completing this project, I expect to demonstrate:

- Transfer of React concepts from the web to React Native.
- Stronger TypeScript usage across client-server boundaries.
- Mobile navigation, forms, and asynchronous data fetching.
- API design and validation.
- Intentional state-management decisions.
- Secure handling of server credentials and user data.
- Testing and debugging across mobile, backend, database, and email services.
- A disciplined and educational approach to AI-assisted development.

## Demonstration Plan

The final demonstration will show the mobile application loading doctors from the backend, selecting an available slot, creating an appointment, receiving confirmation, and cancelling the appointment. I will also explain the API boundary and the database transaction that prevents double booking.
