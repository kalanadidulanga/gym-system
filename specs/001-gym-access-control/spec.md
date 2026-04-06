# Feature Specification: Gym Management and Access Control System

**Feature Branch**: `[001-gym-access-control]`  
**Created**: 2026-04-06  
**Status**: Draft  
**Input**: User description: "Build a single-gym management and access control system using Hikvision fingerprint devices where admins register members, assign packages, enroll fingerprints, synchronize membership with the device, log attendance, and manage expiry-driven access control."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Register and Activate Member Access (Priority: P1)

An admin registers a new gym member in one guided flow, assigns a membership package, and links that member to biometric access so the member becomes eligible to enter the gym without manual follow-up work.

**Why this priority**: Member onboarding is the operational core of the system. Without this flow, the gym cannot activate new members or grant controlled access.

**Independent Test**: Can be fully tested by creating a new member, assigning a package, linking biometric identity, and confirming the member appears as active and eligible for access.

**Acceptance Scenarios**:

1. **Given** an admin is creating a new member, **When** the admin enters member details and assigns a valid package, **Then** the system creates the member record and an active membership with calculated start and end dates.
2. **Given** a member has an active membership, **When** the admin completes biometric enrollment, **Then** the system stores the member-to-device identity mapping and marks the member as ready for biometric access.
3. **Given** the admin completes all onboarding steps successfully, **When** the flow finishes, **Then** the system presents the member as active without requiring a separate activation process.

---

### User Story 2 - Admit Members and Record Attendance (Priority: P2)

When a member scans a fingerprint at the gym entrance, the system supports immediate entry decisions through the device and records the visit as a check-in or check-out event for staff review.

**Why this priority**: Controlled entry and attendance logging are the primary member-facing outcomes after onboarding and are required for day-to-day gym operations.

**Independent Test**: Can be fully tested by using an enrolled member identity for two consecutive successful scans and confirming the first creates a check-in and the second closes the session as a check-out.

**Acceptance Scenarios**:

1. **Given** a member has an active membership and enrolled biometric identity, **When** the device reports a granted access event, **Then** the system logs the visit against the correct member and device.
2. **Given** a member has no open attendance session, **When** the first successful access event is received, **Then** the system records a check-in.
3. **Given** a member already has an open attendance session, **When** the next successful access event is received, **Then** the system records a check-out for that same session.
4. **Given** an access denial event is received, **When** the system processes it, **Then** the event is retained for audit visibility without creating a valid attendance session.

---

### User Story 3 - Keep Device Access Aligned with Membership Status (Priority: P3)

An admin needs the system to keep membership status and device access synchronized so expired members no longer retain gym access and offline or failed sync conditions can be identified and corrected.

**Why this priority**: This protects revenue and operational integrity, but it depends on the member, package, and attendance foundations being in place first.

**Independent Test**: Can be fully tested by expiring a membership, running the synchronization process, and confirming the member is marked inactive and no longer treated as access-eligible.

**Acceptance Scenarios**:

1. **Given** a member's membership has expired, **When** expiry validation runs, **Then** the system marks the membership inactive.
2. **Given** a member is inactive due to expiry, **When** synchronization with the access device is performed, **Then** the system sends the member for disablement or removal from device-side access.
3. **Given** the device or network is temporarily unavailable, **When** synchronization cannot complete, **Then** the system records the failure for later recovery without losing membership state.
4. **Given** an admin reviews member status, **When** memberships are nearing expiry or already expired, **Then** the system makes those members visible for renewal action.

### Edge Cases

- What happens when an admin creates a member and assigns a package but biometric enrollment fails or is interrupted before completion?
- How does the system handle an access event for a device user ID that does not map to any member record?
- What happens when duplicate or delayed access events arrive after the device reconnects from an offline period?
- How does the system handle a member whose membership expires while the device has not yet completed synchronization?
- What happens when an admin renews an expired membership before the previous disablement action has completed on the device?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow admins to create, view, and update member records for a single gym location.
- **FR-002**: System MUST store each member's core contact profile, including name and phone number.
- **FR-003**: System MUST allow admins to define membership packages with name, duration, and price.
- **FR-004**: System MUST allow admins to assign a package to a member and automatically calculate membership start and end dates.
- **FR-005**: System MUST represent membership status in a way that distinguishes at least active and expired states.
- **FR-006**: System MUST provide a guided onboarding flow that supports member creation, package assignment, biometric enrollment, and activation within one administrative process.
- **FR-007**: System MUST maintain a mapping between each enrolled member and the biometric identity used by the access device.
- **FR-008**: System MUST synchronize newly access-eligible members to the device so they can be recognized for entry.
- **FR-009**: System MUST receive and process access events sent by the device.
- **FR-010**: System MUST map each received device user identity to the correct member before applying attendance logic.
- **FR-011**: System MUST record successful access events as attendance activity tied to the member, device, timestamp, and access method.
- **FR-012**: System MUST treat the first successful access event without an open session as a check-in.
- **FR-013**: System MUST treat the next successful access event for the same member with an open session as a check-out.
- **FR-014**: System MUST retain denied access events for review without counting them as valid attendance sessions.
- **FR-015**: System MUST evaluate membership validity before treating a member as access-eligible in the business system.
- **FR-016**: System MUST mark expired memberships inactive through scheduled validation, runtime validation, or both.
- **FR-017**: System MUST synchronize inactive or expired members to the device as disabled or removed so device-side access no longer remains active indefinitely.
- **FR-018**: System MUST preserve attendance and synchronization data when the device or network is temporarily offline and support later reconciliation when connectivity returns.
- **FR-019**: System MUST provide admins a dashboard or equivalent overview that highlights members nearing expiry and members already expired.
- **FR-020**: System MUST allow admins to renew memberships so continued access eligibility can be restored.
- **FR-021**: System MUST support at least one access device record with device identity, location label, and credentials or connection details needed for trusted synchronization.
- **FR-022**: System MUST not rely on browser-based fingerprint capture for biometric enrollment.
- **FR-023**: System MUST not trigger door opening directly from the backend system; the access device remains responsible for door control.

### Key Entities *(include if feature involves data)*

- **Member**: A gym customer with identifying and contact details who may hold one or more memberships over time and may be linked to a biometric identity.
- **Membership Package**: A purchasable plan that defines duration and price for gym access.
- **Subscription**: A member's activated membership instance with start date, end date, and current status.
- **Biometric Identity Mapping**: The association between a member and the device-side identifier used to recognize that member for biometric access.
- **Access Device**: A physical entry-control device associated with a gym location that receives member synchronization and sends access events.
- **Attendance Session**: A member visit record that starts with check-in and ends with check-out.
- **Access Event**: A time-stamped event received from the device that indicates granted or denied access and is used for attendance or audit history.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Admin staff can complete the full member onboarding flow, including package assignment and biometric linkage, in under 3 minutes for at least 90% of new members.
- **SC-002**: At least 95% of valid member entry attempts are recorded in the business system within 5 seconds of the device event reaching the backend.
- **SC-003**: At least 95% of members whose memberships expire are reflected as no longer access-eligible in the business system within 10 minutes of expiry validation.
- **SC-004**: At least 98% of successful entry events are matched to the correct member record without manual correction.
- **SC-005**: Admin staff can identify all expired and soon-to-expire members from a single overview screen without navigating through individual member records.

## Assumptions

- The initial release serves one physical gym location, even if multiple devices may later be supported.
- Admin users are trusted staff members operating from the gym and do not require a complex multi-role permission model in the first release.
- The selected Hikvision device family supports remote user management and event delivery in a way that the system can integrate with.
- Notifications, analytics, and broader SaaS multi-tenant behavior are out of scope for the initial feature and may be added in later phases.
- The device remains capable of local biometric matching and door relay control during temporary network outages.
- Membership renewal reuses the existing member identity rather than creating a brand new member profile.
