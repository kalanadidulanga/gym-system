import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/client";
import { log } from "@/lib/utils/logger";
import {
  deviceAccessEventSchema,
  type DeviceAccessEventInput,
} from "@/lib/validation/device-event";

export type AccessEventSource = "webhook" | "polling";

export type PersistedAccessEventResult = {
  duplicate: boolean;
  event: Awaited<ReturnType<typeof prisma.accessEvent.findFirstOrThrow>>;
  memberId: string | null;
  biometricMappingId: string | null;
  deviceDatabaseId: string;
};

async function resolveDevice(deviceId: string) {
  return prisma.accessDevice.findFirst({
    where: {
      OR: [{ id: deviceId }, { deviceSerialOrIp: deviceId }],
    },
  });
}

function normalizeEventType(eventType: DeviceAccessEventInput["eventType"]) {
  return eventType === "access_granted" ? "granted" : "denied";
}

async function findDuplicateEvent(args: {
  deviceId: string;
  externalEventId?: string;
  eventTimestamp: Date;
  eventType: "granted" | "denied";
  biometricMappingId: string | null;
  method: string;
}) {
  if (args.externalEventId) {
    return prisma.accessEvent.findFirst({
      where: {
        deviceId: args.deviceId,
        externalEventId: args.externalEventId,
      },
      include: {
        biometricMapping: true,
        device: true,
      },
    });
  }

  return prisma.accessEvent.findFirst({
    where: {
      deviceId: args.deviceId,
      eventTimestamp: args.eventTimestamp,
      eventType: args.eventType,
      biometricMappingId: args.biometricMappingId,
      method: args.method,
    },
    include: {
      biometricMapping: true,
      device: true,
    },
  });
}

export async function persistAccessEvent(
  input: DeviceAccessEventInput,
  source: AccessEventSource,
): Promise<PersistedAccessEventResult> {
  const validated = deviceAccessEventSchema.parse(input);
  const device = await resolveDevice(validated.deviceId);

  if (!device) {
    throw new Error(`Access device not found for ${validated.deviceId}`);
  }

  const biometricMapping = await prisma.biometricMapping.findFirst({
    where: {
      deviceId: device.id,
      deviceUserId: validated.userId,
    },
    include: {
      member: true,
    },
  });

  const eventType = normalizeEventType(validated.eventType);
  const duplicate = await findDuplicateEvent({
    deviceId: device.id,
    externalEventId: validated.eventId,
    eventTimestamp: validated.eventTime,
    eventType,
    biometricMappingId: biometricMapping?.id ?? null,
    method: validated.method,
  });

  if (duplicate) {
    return {
      duplicate: true,
      event: duplicate,
      memberId: biometricMapping?.memberId ?? null,
      biometricMappingId: biometricMapping?.id ?? null,
      deviceDatabaseId: device.id,
    };
  }

  const event = await prisma.accessEvent.create({
    data: {
      deviceId: device.id,
      biometricMappingId: biometricMapping?.id,
      externalEventId: validated.eventId,
      eventType,
      eventTimestamp: validated.eventTime,
      method: validated.method,
      payloadSnapshot: {
        source,
        eventId: validated.eventId ?? null,
        userId: validated.userId,
        readerName: validated.readerName ?? null,
        matchScore: validated.matchScore ?? null,
        payloadVersion: validated.payloadVersion ?? null,
      },
    },
    include: {
      biometricMapping: true,
      device: true,
    },
  });

  await prisma.accessDevice.update({
    where: { id: device.id },
    data: { lastEventAt: validated.eventTime },
  });

  log("info", "Access event persisted", {
    accessEventId: event.id,
    deviceId: device.id,
    source,
    duplicate: false,
  });

  return {
    duplicate: false,
    event,
    memberId: biometricMapping?.memberId ?? null,
    biometricMappingId: biometricMapping?.id ?? null,
    deviceDatabaseId: device.id,
  };
}

export async function annotateAccessEvent(
  accessEventId: string,
  patch: Record<string, unknown>,
) {
  const existing = await prisma.accessEvent.findUnique({
    where: { id: accessEventId },
    select: { payloadSnapshot: true },
  });

  const payloadSnapshot =
    existing?.payloadSnapshot && typeof existing.payloadSnapshot === "object"
      ? { ...(existing.payloadSnapshot as Record<string, unknown>), ...patch }
      : patch;

  return prisma.accessEvent.update({
    where: { id: accessEventId },
    data: { payloadSnapshot: payloadSnapshot as Prisma.InputJsonValue },
  });
}

export async function listRecentAccessEvents(limit = 25) {
  return prisma.accessEvent.findMany({
    take: limit,
    orderBy: { eventTimestamp: "desc" },
    include: {
      device: true,
      biometricMapping: {
        include: { member: true },
      },
    },
  });
}
