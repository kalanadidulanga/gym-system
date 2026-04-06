import { UnimplementedDeviceClient, type DeviceClient, type DevicePollingResponse } from "@/lib/device/client";
import { processDeviceAccessEvent } from "@/lib/services/device-event-processor";
import {
  deviceAccessEventSchema,
  devicePollingRequestSchema,
  type DevicePollingRequestInput,
} from "@/lib/validation/device-event";
import { prisma } from "@/lib/db/client";

function mapActionTypeToJobType(actionType: string) {
  if (actionType === "disable_user") {
    return "member_disable";
  }

  if (actionType === "enable_user") {
    return "member_enable";
  }

  return null;
}

export async function reconcilePollingResponse(
  response: DevicePollingResponse,
  deviceId?: string,
) {
  const results = [] as Array<{ status: string; eventId: string }>;
  const errors = [] as Array<{ message: string; rawEvent?: unknown }>;

  for (const rawEvent of response.events) {
    try {
      const parsed = deviceAccessEventSchema.parse(rawEvent);
      const result = await processDeviceAccessEvent(parsed, "polling");
      results.push({ status: result.status, eventId: result.eventId });
    } catch (error) {
      errors.push({
        message: error instanceof Error ? error.message : "Unknown event processing error",
        rawEvent,
      });
    }
  }

  for (const action of response.pendingSyncActions) {
    const jobType = mapActionTypeToJobType(action.actionType);
    if (!jobType) {
      continue;
    }

    const pendingJob = await prisma.syncJob.findFirst({
      where: {
        deviceId,
        jobType,
        status: { in: ["pending", "in_progress"] },
      },
      orderBy: { createdAt: "desc" },
    });

    if (pendingJob) {
      await prisma.syncJob.update({
        where: { id: pendingJob.id },
        data: {
          status: "succeeded",
          completedAt: new Date(),
        },
      });
    }
  }

  return {
    status: errors.length > 0 ? "partial" as const : "ok" as const,
    processedEvents: results.length,
    failedEvents: errors.length,
    results,
    errors,
    lastSync: response.lastSync,
  };
}

export async function pollDeviceEvents(
  input: DevicePollingRequestInput,
  client: DeviceClient = new UnimplementedDeviceClient(),
) {
  const validated = devicePollingRequestSchema.parse(input);
  const response = await client.pollEvents(validated);
  return reconcilePollingResponse(response, validated.deviceId);
}
