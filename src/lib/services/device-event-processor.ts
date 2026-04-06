import { annotateAccessEvent, persistAccessEvent, type AccessEventSource } from "@/lib/services/access-event-service";
import { getActiveMembership } from "@/lib/services/member-service";
import { applyGrantedAccessEvent } from "@/lib/services/attendance-session-service";
import type { DeviceAccessEventInput } from "@/lib/validation/device-event";
import { log } from "@/lib/utils/logger";

export async function processDeviceAccessEvent(
  input: DeviceAccessEventInput,
  source: AccessEventSource,
) {
  const persisted = await persistAccessEvent(input, source);

  if (persisted.duplicate) {
    return {
      status: "duplicate" as const,
      eventId: persisted.event.id,
    };
  }

  if (persisted.event.eventType === "denied") {
    await annotateAccessEvent(persisted.event.id, {
      processedAt: new Date().toISOString(),
      auditReason: "denied_access",
    });

    return {
      status: "audited" as const,
      eventId: persisted.event.id,
      auditReason: "denied_access",
    };
  }

  if (!persisted.memberId) {
    await annotateAccessEvent(persisted.event.id, {
      processedAt: new Date().toISOString(),
      auditReason: "unknown_user",
    });

    return {
      status: "audited" as const,
      eventId: persisted.event.id,
      auditReason: "unknown_user",
    };
  }

  const activeMembership = await getActiveMembership(persisted.memberId);
  if (!activeMembership || activeMembership.endDate <= new Date()) {
    await annotateAccessEvent(persisted.event.id, {
      processedAt: new Date().toISOString(),
      auditReason: "inactive_membership",
      memberId: persisted.memberId,
    });

    return {
      status: "audited" as const,
      eventId: persisted.event.id,
      auditReason: "inactive_membership",
    };
  }

  const attendanceResult = await applyGrantedAccessEvent({
    memberId: persisted.memberId,
    deviceId: persisted.deviceDatabaseId,
    accessEventId: persisted.event.id,
    eventTimestamp: persisted.event.eventTimestamp,
  });

  await annotateAccessEvent(persisted.event.id, {
    processedAt: new Date().toISOString(),
    attendanceAction: attendanceResult.action,
    memberId: persisted.memberId,
  });

  log("info", "Device event processed", {
    accessEventId: persisted.event.id,
    source,
    attendanceAction: attendanceResult.action,
    memberId: persisted.memberId,
  });

  return {
    status: "processed" as const,
    eventId: persisted.event.id,
    attendanceAction: attendanceResult.action,
    sessionId: attendanceResult.session.id,
  };
}
