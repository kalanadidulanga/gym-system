# Implementation Plan: Gym Management and Access Control System

**Branch**: `[001-gym-access-control]` | **Date**: 2026-04-06 | **Spec**: [spec.md](D:\KayD\gym-system\specs\001-gym-access-control\spec.md)
**Input**: Feature specification from `/specs/001-gym-access-control/spec.md`

## Summary

Build a single-gym admin web application that manages members, packages, subscriptions, biometric identity mappings, attendance sessions, and device synchronization using a Next.js full-stack application with MySQL storage. The technical approach uses Next.js App Router for the admin UI and server routes, Prisma for transactional data access, webhook ingestion plus polling fallback for Hikvision device events, and a lightweight sync-job model to reconcile device state with membership state.

## Technical Context

**Language/Version**: TypeScript on Node.js 20 with Next.js 15 App Router  
**Primary Dependencies**: Next.js, React, Prisma ORM, Prisma Client, MySQL driver, Zod, node-cron, Vitest, Supertest, Playwright  
**Storage**: MySQL 8 for primary data; filesystem only for local development assets and logs  
**Testing**: Vitest for unit/service tests, Supertest for API contract tests, Playwright for end-to-end flows  
**Target Platform**: Containerized Node.js web application deployable to Linux-based hosting such as Railway or a self-hosted server  
**Project Type**: Full-stack web application with server routes, admin UI, and background synchronization jobs  
**Performance Goals**: Member onboarding completed in under 3 minutes for 90% of new members; 95% of valid device events recorded within 5 seconds of backend receipt  
**Constraints**: Backend must not trigger door opening; biometric capture cannot happen in the browser; system must tolerate temporary device/network outages; polling fallback should reconcile missed events within 60 seconds in normal operation  
**Scale/Scope**: Single gym location, initial support for one or a small number of devices, hundreds to low thousands of members, one admin-facing web application

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- The current constitution file is still the default placeholder template and does not define enforceable project-specific principles or gates.
- Provisional gate result: PASS for planning, because no explicit constitutional constraints are defined yet.
- Follow-up required: replace the placeholder constitution with actual project principles before implementation hardening.

### Post-Design Constitution Check

- Design remains aligned with the available governance baseline because it avoids unnecessary services, preserves hardware-side door control, and keeps operational logic auditable.
- No additional constitutional violations were introduced in Phase 1 artifacts.

## Project Structure

### Documentation (this feature)

```text
specs/001-gym-access-control/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── device-access.openapi.yaml
│   └── device-polling.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── (admin)/
│   │   ├── dashboard/
│   │   ├── members/
│   │   ├── packages/
│   │   └── devices/
│   └── api/
│       ├── members/
│       ├── packages/
│       ├── subscriptions/
│       ├── attendance/
│       ├── webhooks/
│       │   └── device-access/
│       └── sync/
├── components/
│   ├── members/
│   ├── packages/
│   ├── attendance/
│   └── ui/
├── lib/
│   ├── db/
│   ├── device/
│   ├── services/
│   ├── jobs/
│   ├── validation/
│   └── utils/
└── types/

prisma/
├── schema.prisma
└── migrations/

tests/
├── contract/
├── integration/
├── unit/
└── e2e/
```

**Structure Decision**: Use a single Next.js full-stack application with App Router, colocating admin UI and server endpoints in `src/app`, isolating business logic in `src/lib`, and storing the relational schema in `prisma/`. This keeps the MVP operationally simple while preserving clean boundaries for device integration, transactional workflows, and testing.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
