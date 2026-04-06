# Tasks: Gym Management and Access Control System

**Input**: Design documents from `/specs/001-gym-access-control/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Test work is not broken out as separate tasks because the specification did not explicitly request TDD or a test-first workflow. Validation remains covered by implementation acceptance checkpoints and the quickstart flow.

**Organization**: Tasks are grouped by user story so each story can be implemented and validated independently.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the Next.js, Prisma, and local runtime foundation for the project.

- [X] T001 Initialize the Next.js application workspace in package.json, tsconfig.json, next.config.ts, and eslint.config.mjs
- [X] T002 Configure dependency installation and npm scripts for app, Prisma, jobs, and validation in package.json
- [X] T003 [P] Configure local environment templates and runtime settings in .env.example and .gitignore
- [X] T004 [P] Add containerized local infrastructure in Dockerfile and docker-compose.yml
- [X] T005 [P] Configure test runners and shared test bootstrap in vitest.config.ts, playwright.config.ts, and tests/setup.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build the shared domain and application infrastructure required by all user stories.

**⚠️ CRITICAL**: No user story work should begin until this phase is complete.

- [X] T006 Create the base admin app shell and navigation layout in src/app/layout.tsx, src/app/(admin)/layout.tsx, and src/components/ui/sidebar.tsx
- [X] T007 [P] Implement environment parsing, database bootstrap, and Prisma client wiring in src/lib/validation/env.ts and src/lib/db/client.ts
- [X] T008 [P] Define shared domain types and enums in src/types/domain.ts
- [X] T009 Create the complete Prisma schema for members, packages, subscriptions, devices, mappings, events, attendance sessions, and sync jobs in prisma/schema.prisma
- [X] T010 Create the initial Prisma migration and client generation artifacts from prisma/schema.prisma in prisma/migrations/
- [X] T011 [P] Implement shared Zod validation schemas for members, packages, subscriptions, device events, and sync jobs in src/lib/validation/member.ts, src/lib/validation/package.ts, src/lib/validation/subscription.ts, src/lib/validation/device-event.ts, and src/lib/validation/sync-job.ts
- [X] T012 [P] Implement shared API response and error logging utilities in src/lib/utils/api-response.ts and src/lib/utils/logger.ts
- [X] T013 Implement the device client abstraction and webhook signature verification helpers in src/lib/device/client.ts and src/lib/device/signature.ts
- [X] T014 Implement job registry and scheduler bootstrap wiring for expiry validation and polling in src/lib/jobs/registry.ts and src/app/api/internal/jobs/route.ts

**Checkpoint**: Foundation ready. User stories can now be implemented with stable schema, shared validation, device abstractions, and admin shell.

---

## Phase 3: User Story 1 - Register and Activate Member Access (Priority: P1) 🎯 MVP

**Goal**: Deliver the end-to-end admin onboarding flow for members, packages, subscriptions, biometric mappings, and enrollment-ready access activation.

**Independent Test**: An admin can create a package, register a member, assign a package, create a biometric mapping, and finish onboarding with the member shown as active and access-ready.

- [X] T015 [P] [US1] Implement package data access and admin CRUD endpoints in src/lib/services/package-service.ts, src/app/api/packages/route.ts, and src/app/api/packages/[packageId]/route.ts
- [X] T016 [P] [US1] Implement member data access and admin CRUD endpoints in src/lib/services/member-service.ts, src/app/api/members/route.ts, and src/app/api/members/[memberId]/route.ts
- [X] T017 [US1] Implement subscription activation and membership-date calculation logic in src/lib/services/subscription-service.ts and src/app/api/subscriptions/route.ts
- [X] T018 [US1] Implement biometric mapping persistence and enrollment state handling in src/lib/services/biometric-mapping-service.ts and src/app/api/members/[memberId]/biometric-mappings/route.ts
- [X] T019 [US1] Implement onboarding orchestration that creates member, subscription, and biometric mapping records together in src/lib/services/member-onboarding-service.ts and src/app/api/members/onboarding/route.ts
- [X] T020 [US1] Build the admin member onboarding screen and reusable form components in src/app/(admin)/members/new/page.tsx, src/components/members/member-onboarding-form.tsx, and src/components/members/member-fields.tsx
- [X] T021 [US1] Build package management screens for creating and maintaining membership packages in src/app/(admin)/packages/page.tsx and src/components/packages/package-form.tsx
- [X] T022 [US1] Build the device selection and enrollment-target admin view needed during onboarding in src/app/(admin)/devices/page.tsx and src/lib/services/device-service.ts
- [X] T023 [US1] Create member-enable sync job creation after successful onboarding in src/lib/services/member-access-service.ts and src/lib/jobs/member-enable-job.ts

**Checkpoint**: User Story 1 is complete when a new member can be onboarded from the admin UI and the system produces an active membership plus an access-ready mapping and enable-sync record.

---

## Phase 4: User Story 2 - Admit Members and Record Attendance (Priority: P2)

**Goal**: Process device access events, deduplicate them, and maintain accurate attendance sessions and audit visibility.

**Independent Test**: Using a known enrolled device user, one granted event creates a check-in, a second granted event closes the session as a check-out, and denied or unknown-user events remain visible in the audit trail.

- [X] T024 [P] [US2] Implement raw device event persistence and deduplication rules in src/lib/services/access-event-service.ts
- [X] T025 [US2] Implement the device webhook endpoint from the contract in src/app/api/webhooks/device-access/route.ts
- [X] T026 [US2] Implement attendance session open/close state transitions in src/lib/services/attendance-session-service.ts
- [X] T027 [US2] Implement shared event-processing orchestration that maps device identities to members and updates attendance in src/lib/services/device-event-processor.ts
- [X] T028 [US2] Implement polling reconciliation using the same event-processing path in src/lib/services/device-polling-service.ts and src/app/api/sync/device/[deviceId]/poll/route.ts
- [X] T029 [US2] Implement audit handling for denied access and unknown device users in src/lib/services/access-audit-service.ts and src/app/api/attendance/audit/route.ts
- [X] T030 [US2] Build the attendance overview UI and event history table in src/app/(admin)/dashboard/page.tsx and src/components/attendance/attendance-table.tsx
- [X] T031 [US2] Expose attendance and audit query endpoints for the admin dashboard in src/app/api/attendance/route.ts and src/app/api/attendance/audit/route.ts

**Checkpoint**: User Story 2 is complete when device events can be ingested or reconciled, matched to members, reflected in attendance sessions, and reviewed from the admin interface.

---

## Phase 5: User Story 3 - Keep Device Access Aligned with Membership Status (Priority: P3)

**Goal**: Expire memberships, synchronize disablement or re-enablement with the device, surface failures, and support renewal-driven recovery.

**Independent Test**: A member can be expired, marked inactive, queued for device disablement, retried if sync fails, and renewed with access status restored and visible from the dashboard.

- [X] T032 [P] [US3] Implement expiry evaluation and inactive-state transitions in src/lib/services/membership-expiry-service.ts
- [X] T033 [P] [US3] Implement sync job persistence and retry orchestration in src/lib/services/sync-job-service.ts and src/app/api/sync/jobs/route.ts
- [X] T034 [US3] Implement device disablement and re-enable handlers for membership state changes in src/lib/jobs/member-disable-job.ts and src/lib/jobs/member-enable-job.ts
- [X] T035 [US3] Implement polling-reconcile job execution and partial-failure handling in src/lib/jobs/poll-reconcile-job.ts
- [X] T036 [US3] Implement scheduled expiry validation and polling execution routes in src/app/api/internal/jobs/expiry-validation/route.ts and src/app/api/internal/jobs/device-polling/route.ts
- [X] T037 [US3] Implement manual sync retry and device-status recovery endpoints in src/app/api/sync/jobs/[jobId]/retry/route.ts and src/app/api/devices/[deviceId]/sync/route.ts
- [X] T038 [US3] Implement membership renewal workflow and access-state restoration in src/app/api/subscriptions/[subscriptionId]/renew/route.ts and src/components/members/renew-membership-button.tsx
- [X] T039 [US3] Build dashboard sections for expiring memberships, failed sync jobs, and device health in src/components/members/expiring-members-card.tsx, src/components/attendance/sync-job-table.tsx, and src/app/(admin)/dashboard/page.tsx

**Checkpoint**: User Story 3 is complete when expired memberships are detected, device disablement is tracked and retryable, and admins can renew members and see sync health from the dashboard.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Complete implementation hardening, operator usability, and deployment readiness across all stories.

- [ ] T040 [P] Update implementation-facing project documentation in README.md and specs/001-gym-access-control/quickstart.md
- [ ] T041 [P] Add seed and demo data generation for devices, packages, and sample members in prisma/seed.ts
- [ ] T042 Harden credential handling and configuration safety for device secrets and job scheduling in src/lib/validation/env.ts and src/lib/device/signature.ts
- [ ] T043 Run the documented quickstart workflow and capture any implementation adjustments in specs/001-gym-access-control/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1: Setup** has no dependencies and starts immediately.
- **Phase 2: Foundational** depends on Setup and blocks all story implementation.
- **Phase 3: US1** depends on Foundational completion.
- **Phase 4: US2** depends on Foundational completion and uses seeded or created members/mappings from the shared data model.
- **Phase 5: US3** depends on Foundational completion and is safest after US1 because expiry and renewal logic operate on subscriptions and biometric mappings.
- **Phase 6: Polish** depends on the completion of the desired user stories.

### User Story Dependencies

- **US1 (P1)** is the MVP and should be delivered first.
- **US2 (P2)** is independently testable after Foundational by using seeded members and biometric mappings, but it integrates naturally with US1 outputs.
- **US3 (P3)** is independently testable after Foundational by using seeded subscriptions and device mappings, but it is operationally most valuable once US1 exists.

### Within Each User Story

- Schema and shared infrastructure tasks finish first.
- Service-layer work comes before the UI that depends on it.
- Route handlers should be completed before dashboard/reporting screens that consume them.
- Retry, renewal, and sync visualization should land after the underlying expiry and job orchestration logic.

## Parallel Opportunities

- **Setup**: T003, T004, and T005 can run in parallel after T001-T002 define the package baseline.
- **Foundational**: T007, T008, T011, and T012 can run in parallel once the app shell direction is set; T009 and T010 should land before story-specific persistence logic.
- **US1**: T015 and T016 can run in parallel; T020 and T021 can proceed in parallel once the underlying services exist.
- **US2**: T024 and T026 can run in parallel; T030 and T031 can proceed in parallel once shared event processing is available.
- **US3**: T032 and T033 can run in parallel; T038 and T039 can proceed in parallel after expiry and sync-job services exist.

## Parallel Example: User Story 1

```bash
# Parallel backend work
Task: "Implement package data access and admin CRUD endpoints in src/lib/services/package-service.ts, src/app/api/packages/route.ts, and src/app/api/packages/[packageId]/route.ts"
Task: "Implement member data access and admin CRUD endpoints in src/lib/services/member-service.ts, src/app/api/members/route.ts, and src/app/api/members/[memberId]/route.ts"

# Parallel admin UI work after services exist
Task: "Build the admin member onboarding screen and reusable form components in src/app/(admin)/members/new/page.tsx, src/components/members/member-onboarding-form.tsx, and src/components/members/member-fields.tsx"
Task: "Build package management screens for creating and maintaining membership packages in src/app/(admin)/packages/page.tsx and src/components/packages/package-form.tsx"
```

## Parallel Example: User Story 2

```bash
Task: "Implement raw device event persistence and deduplication rules in src/lib/services/access-event-service.ts"
Task: "Implement attendance session open/close state transitions in src/lib/services/attendance-session-service.ts"
```

## Parallel Example: User Story 3

```bash
Task: "Implement expiry evaluation and inactive-state transitions in src/lib/services/membership-expiry-service.ts"
Task: "Implement sync job persistence and retry orchestration in src/lib/services/sync-job-service.ts and src/app/api/sync/jobs/route.ts"
```

## Implementation Strategy

### MVP First

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: User Story 1.
4. Validate onboarding from package creation through access-ready membership.

### Incremental Delivery

1. Deliver US1 for member onboarding and activation.
2. Add US2 for attendance and access-event handling.
3. Add US3 for expiry-driven sync, renewal, and operational visibility.
4. Finish with Phase 6 hardening and deployment polish.

### Suggested MVP Scope

- **MVP**: Phase 1 + Phase 2 + Phase 3 (User Story 1 only)
- **Second increment**: User Story 2 for attendance automation
- **Third increment**: User Story 3 for expiry enforcement and operational resilience

## Notes

- All tasks follow the required checklist format with task ID and exact file paths.
- `[P]` markers are used only where different files and dependency boundaries make parallel execution reasonable.
- User stories remain independently testable through seeded data even where they build on shared domain entities.