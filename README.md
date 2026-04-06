# Gym System

Single-location gym management and access control system for Hikvision fingerprint terminals. The application handles member onboarding, package assignment, biometric identity mapping, attendance logging, expiry-driven access disablement, and recovery workflows.

## Stack

- Next.js 15 App Router
- React 19
- TypeScript 5.8
- Prisma ORM with MySQL 8
- Zod validation
- node-cron background jobs
- Vitest, Supertest, Playwright

## Features

- Admin onboarding flow for members, subscriptions, and biometric mappings
- Attendance capture from device webhook and polling reconciliation
- Expiry evaluation, sync job queueing, renewal, and recovery actions
- Dashboard visibility for attendance, audit events, expiring memberships, failed sync jobs, and device health

## Environment

Create a `.env` file from `.env.example` and provide real secrets:

```env
DATABASE_URL="mysql://root:2005@localhost:3306/gym_system"
DEVICE_WEBHOOK_SECRET="replace-with-at-least-16-characters"
DEVICE_POLL_INTERVAL_SECONDS="60"
INTERNAL_JOB_SECRET="replace-with-at-least-16-characters"
```

## Local Development

1. Install dependencies.

```bash
npm install
```

2. Start MySQL.

```bash
docker compose up -d mysql
```

If Docker is not available on your machine, start a local MySQL 8 instance manually and keep the credentials aligned with `.env`.

3. Generate the Prisma client, apply the checked-in migration, and load demo data.

```bash
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
```

4. Start the web app and optional local job runner.

```bash
npm run dev
npm run jobs:dev
```

5. Open `http://localhost:3000` and verify the seeded dashboard state.

## Useful Commands

```bash
npm run typecheck
npm run lint
npm run prisma:migrate
npm run test
npm run test:integration
npm run test:contract
npm run test:e2e
```

Use `npm run prisma:migrate` only when you are intentionally creating a new development migration. Use `npm run prisma:deploy` for normal local setup with the existing migration history.

## Internal Job Endpoints

The internal job routes require the `x-internal-job-secret` header with the `INTERNAL_JOB_SECRET` value.

- `POST /api/internal/jobs`
- `POST /api/internal/jobs/expiry-validation`
- `POST /api/internal/jobs/device-polling`

Example:

```bash
curl -X POST http://localhost:3000/api/internal/jobs/device-polling \
  -H "x-internal-job-secret: your-real-internal-secret"
```

## Seeded Demo Data

The seed script creates:

- 2 membership packages
- 2 access devices
- 3 members covering active, expiring, and expired states
- biometric mappings, one open attendance session, and one failed sync job

This gives the dashboard useful data immediately after setup.

## Current Boundary

The reconciliation and sync workflows are implemented, but the actual Hikvision transport is still represented by the stub device client in `src/lib/device/client.ts`. Replacing that stub is the remaining integration step before hardware connectivity is live.
