# Research: Gym Management and Access Control System

## Architecture

**Decision**: Use a single Next.js App Router application as the full-stack admin system, with route handlers for external interfaces and business logic isolated in service modules under `src/lib`.

**Rationale**: The project is currently empty, so a single full-stack application is the fastest path to an MVP without paying the complexity cost of a separate backend service. App Router supports admin UI and server-side endpoints cleanly, while service-layer isolation keeps device synchronization and attendance logic testable outside HTTP.

**Alternatives considered**:
- Separate frontend and backend applications: rejected for MVP because it adds deployment and coordination overhead without immediate value.
- Next.js Pages Router: rejected because App Router is the current standard and better fits server-bound workflows.

## Database Access Strategy

**Decision**: Use Prisma ORM with MySQL 8 for schema management, relational modeling, and transactional workflows.

**Rationale**: The system contains multi-step state changes such as member creation, subscription activation, biometric mapping, attendance updates, and device synchronization. Prisma provides strong transactional support and a practical developer workflow for a greenfield Next.js application.

**Alternatives considered**:
- Raw SQL queries: rejected because it would slow schema iteration and increase implementation risk for a data-heavy MVP.
- Drizzle ORM: considered viable, but Prisma was chosen for broader transaction ergonomics and migration workflow familiarity.

## Device Event Ingestion

**Decision**: Support device webhook ingestion as the primary event path and polling reconciliation as a fallback path, with both feeding a shared event-processing service.

**Rationale**: Webhooks reduce latency and provide the fastest attendance updates, while polling protects the system from missed events during temporary network or callback failures. A shared parser and handler avoids divergent behavior between live and reconciled events.

**Alternatives considered**:
- Webhook only: rejected because offline or missed callback scenarios are explicitly part of the problem space.
- Polling only: rejected because it increases delay and weakens the user experience for near-real-time attendance visibility.

## Device Sync State Tracking

**Decision**: Model synchronization work explicitly using a `SyncJob` audit record plus per-mapping sync state fields.

**Rationale**: Device state can lag behind system state when networks fail or a device goes offline. Explicit sync records make retries, recovery, and operator visibility much easier than hiding all sync state inside member records.

**Alternatives considered**:
- Implicit sync through member flags only: rejected because it becomes hard to reason about retry history and failure causes.
- External queue infrastructure: rejected for MVP because the system scale does not justify Redis or another queue dependency yet.

## Attendance Modeling

**Decision**: Store raw access events and derive check-in/check-out behavior into attendance sessions with an open/closed state.

**Rationale**: Raw events are needed for auditability and for reconciliation after delayed delivery. Attendance sessions provide the business-friendly abstraction required for reporting and member visit tracking.

**Alternatives considered**:
- Store only derived attendance rows: rejected because denied events and duplicate or delayed event handling would lose important context.
- Pair events on the fly only in queries: rejected because repeated query-time pairing would complicate reporting and validations.

## Testing Strategy

**Decision**: Use Vitest for unit and service logic, Supertest for route handler contract coverage, and Playwright for end-to-end admin and event flow coverage.

**Rationale**: This combination gives fast local feedback for domain logic, direct verification of webhook and sync endpoints, and realistic coverage of the member onboarding and attendance workflows.

**Alternatives considered**:
- Jest for all tests: rejected because Vitest is lighter for a modern Next.js TypeScript stack.
- Manual testing only for device flows: rejected because attendance and expiry logic are stateful and benefit strongly from repeatable automated coverage.

## Deployment Direction

**Decision**: Make the application container-ready now and keep initial hosting flexible, with Railway or a self-hosted Linux server as the primary deployment targets.

**Rationale**: Hosting is not finalized, so containerization avoids premature platform lock-in. The application can then run on a managed container host or a simple VPS while still supporting background polling and cron-based expiry work.

**Alternatives considered**:
- Decide on a hosting platform later without containerization: rejected because deferring packaging adds avoidable migration work.
- Enterprise cloud orchestration from the start: rejected because it is disproportionate to a single-gym MVP.