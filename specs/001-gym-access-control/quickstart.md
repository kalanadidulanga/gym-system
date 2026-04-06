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
   - `NEXTAUTH_SECRET` or equivalent admin auth secret if auth is introduced
2. Start MySQL locally or through Docker Compose.
3. Install dependencies.
4. Apply Prisma migrations.

## Local Development Flow

1. Install dependencies:

```bash
npm install
```

2. Start infrastructure:

```bash
docker compose up -d mysql
```

3. Generate Prisma client and apply schema:

```bash
npx prisma generate
npx prisma migrate dev
```

4. Start the Next.js development server:

```bash
npm run dev
```

5. Open the admin application and verify core flows:
   - Create a package
   - Create a member and activate a subscription
   - Enroll a biometric mapping
   - Simulate a device webhook
   - Confirm attendance session creation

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
8. Validate end-to-end with a mock device payload

## Deployment Direction

- Build a production Docker image for portability
- Prefer Railway or a self-hosted Linux server initially
- Keep webhook URL and device credentials environment-driven so hosting can change without code changes