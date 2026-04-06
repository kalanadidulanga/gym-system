# Quickstart: Gym Management and Access Control System

## Prerequisites

- Node.js 20+
- npm or pnpm
- MySQL 8+
- Docker and Docker Compose for local containerized setup (recommended)

## Environment Setup

1. Create environment variables for application runtime:
   - `DATABASE_URL`
   - `DEVICE_WEBHOOK_SECRET`
   - `DEVICE_POLL_INTERVAL_SECONDS`
   - `INTERNAL_JOB_SECRET`
   - Example local MySQL URL: `mysql://root:2005@localhost:3306/gym_system`
2. Use secrets that are at least 16 characters long.
2. Start MySQL locally or through Docker Compose.
3. Install dependencies.
4. Generate the Prisma client, apply Prisma migrations, and seed demo data.

## Local Development Flow

1. Install dependencies:

```bash
npm install
```

2. Start infrastructure:

```bash
docker compose up -d mysql
```

If Docker is unavailable, run MySQL 8 locally and keep the credentials in `.env` aligned with the running instance.

3. Generate Prisma client, apply the checked-in migration history, and seed demo data:

```bash
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
```

4. Start the Next.js development server:

```bash
npm run dev
```

5. Start the optional local job runner in a second terminal:

```bash
npm run jobs:dev
```

6. Open the admin application and verify seeded and core flows:
    - Dashboard shows one open attendance session
    - Dashboard shows one failed sync job and one offline device
    - Dashboard shows expiring memberships with renewal actions
    - Packages page shows seeded monthly and annual packages
    - Devices page shows the front-door and side-door terminals
    - Members onboarding page loads package and device selections

7. Simulate internal jobs when needed by supplying the internal secret header:

```bash
curl -X POST http://localhost:3000/api/internal/jobs/expiry-validation \
   -H "x-internal-job-secret: your-real-internal-secret"

curl -X POST http://localhost:3000/api/internal/jobs/device-polling \
   -H "x-internal-job-secret: your-real-internal-secret"
```

8. Simulate a device webhook with a valid device signature:

```bash
curl -X POST http://localhost:3000/api/webhooks/device-access \
   -H "Content-Type: application/json" \
   -H "X-Device-Signature: sha256=<calculated-hmac>" \
   -d '{
      "eventId": "demo-evt-2001",
      "eventTime": "2026-04-06T09:30:00.000Z",
      "deviceId": "192.168.1.210",
      "eventType": "access_granted",
      "userId": "1001",
      "method": "fingerprint"
   }'
```

## Test Commands

```bash
npm run test:unit
npm run test:integration
npm run test:contract
npm run test:e2e
```

## Suggested MVP Build Order

1. Model Prisma schema and migrations
2. Implement member, package, and subscription services
3. Implement device records and biometric mappings
4. Implement webhook ingestion and event parser
5. Implement attendance session logic
6. Implement expiry validation and sync jobs
7. Build admin dashboard flows
8. Validate end-to-end with seeded data and a mock device payload

## Validation Notes

- The verified setup path for this repository is `npm run prisma:deploy`, not `npm run prisma:migrate`, because the project already has a checked-in migration and local setup should apply it instead of opening a migration authoring workflow.
- If `docker compose up -d mysql` is unavailable, run a local MySQL 8 instance manually before Prisma commands.
- The current environment validation requires `DEVICE_WEBHOOK_SECRET` and `INTERNAL_JOB_SECRET` to be at least 16 characters long.

## Deployment Direction

- Build a production Docker image for portability
- Prefer Railway or a self-hosted Linux server initially
- Keep webhook URL and device credentials environment-driven so hosting can change without code changes
- Protect internal job endpoints with the shared internal job secret header