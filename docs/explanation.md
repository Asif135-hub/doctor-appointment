# Assignment explanation

The exam asks for three short answers in your own words. The notes below are a code map to help you write and verify your answers. Replace the draft prompts with your own explanation before handing in; check file names and line numbers against the final version.

## 1. Product choices and where they are implemented

The two choices recorded in `specs/product.md` are local SQLite storage for appointment summaries plus cancellation tokens, and native sharing of doctor profiles. Explain each choice, its alternative, and why it fits the app. State whether either choice changed during implementation.

Code map:
- SQLite schema and persistence functions: `mobile/src/data/local-db.ts`.
- Booking and cancellation mutations plus local appointment query: `mobile/src/hooks/patient-data.ts`.
- The booking and appointment screens: `mobile/src/screens/BookingScreen.tsx` and `mobile/src/screens/AppointmentsScreen.tsx`.
- Share behavior: `mobile/src/hooks/patient-data.ts` (`shareDoctorProfile`), called from `mobile/src/screens/DoctorScreen.tsx`.
- The Expo root provider setup: `mobile/src/app/_layout.tsx`.

Your answer in your own words:

## 2. Explain one feature from the API call to the screen

Suggested feature: doctor directory. `mobile/src/screens/HomeScreen.tsx` calls the `useDoctorDirectory` hook in `mobile/src/hooks/patient-data.ts`; that hook uses `api()` in `mobile/src/data/api.ts` to fetch `GET /api/mobile/doctors` and TanStack Query supplies loading/error state and caching. The route is `mobile/src/app/index.tsx`, and the server endpoint is `app/api/mobile/doctors/route.ts`. Alternatively, explain booking through `useBookAppointment`, the `POST /api/mobile/appointments` endpoint, the SQLite save in `mobile/src/data/local-db.ts`, and the confirmation screen.

Code locations to verify:
- API client: `mobile/src/data/api.ts`.
- Query hook: `mobile/src/hooks/patient-data.ts`.
- Screen and route: `mobile/src/screens/HomeScreen.tsx` and `mobile/src/app/index.tsx`.
- Backend endpoint: `app/api/mobile/doctors/route.ts` or `app/api/mobile/appointments/route.ts`.

Your answer in your own words:

## 3. A suggestion you rejected or changed

The conversation includes a concrete example: when the project was on Expo SDK 57 and Expo Go reported an SDK mismatch, the assistant first suggested using a version-matched Expo Go build or a development build. You asked to upgrade the project to SDK 58 instead. Explain what you preferred and why in your own words. Point to the exported chat or a commit that shows the decision.

Your answer in your own words:

Evidence location (exported chat filename or commit): **not added yet**

## Hand-in checks

- The repo's current backend URL is local and the Vercel/TiDB plan is not a live deployment. Give the teacher a stable API URL they can reach, or document another teacher-runnable setup.
- Provide the requested `.env` and test account privately through the teacher's requested channel. Do not commit secrets.
- Create the actual GitHub issues, add the plan comments, close them with commits, and export one real issue chat. The current issue/chat files are planning notes, not those artifacts.
