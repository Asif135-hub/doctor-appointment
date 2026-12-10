# Carely — Doctor Appointment System

A cross-platform **Expo React Native** mobile app (at the repository root) backed by a **Next.js 16 + Prisma + MySQL** API and doctor web dashboard (in `backend/`).

## Quick Start (Expo Mobile App — Repository Root)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` (or `.env.local`) and set `EXPO_PUBLIC_API_URL` to your running backend origin (use your LAN IP or deployed HTTPS URL when scanning with Expo Go on a physical phone):
   ```env
   EXPO_PUBLIC_API_URL=http://localhost:3000
   ```
3. Start Expo directly from the root:
   ```bash
   npx expo start
   ```
   Scan the QR code in Expo Go, or press `w` for web.

4. Run verification checks:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm test
   ```

## Backend & Doctor Web Portal (`backend/`)

Start the local MySQL database (optional via Docker) and Next.js API:

```bash
cd backend
docker compose up -d
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:deploy
npm run seed
npm run dev
```

Seeded demo doctor accounts (`npm run seed`):
- `ahmed@example.com` / `DevPassword123!`
- `sarah@example.com` / `DevPassword123!`

Backend verification:
```bash
cd backend
npx tsc --noEmit
npm run lint
npm test
```

## Course Documentation & Deliverables
- Product & feature specs: [specs/product.md](specs/product.md) and `specs/features/`
- Agent instructions: [AGENTS.md](AGENTS.md)
- Exam explanation: [docs/explanation.md](docs/explanation.md)
- Exported issue chat: [chat-history/issue-04-local-appointments-and-ci.md](chat-history/issue-04-local-appointments-and-ci.md)
- Deployment guide: [docs/deployment.md](docs/deployment.md)
