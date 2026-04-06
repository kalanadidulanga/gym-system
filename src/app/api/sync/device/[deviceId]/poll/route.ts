import { failure, ok } from "@/lib/utils/api-response";
import { pollDeviceEvents, reconcilePollingResponse } from "@/lib/services/device-polling-service";
import { devicePollingRequestSchema } from "@/lib/validation/device-event";
import { UnimplementedDeviceClient } from "@/lib/device/client";
import { ZodError } from "zod";

interface RouteParams {
  params: { deviceId: string };
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const body = await request.json();

    if (body && Array.isArray(body.events)) {
      const result = await reconcilePollingResponse({
        status: "ok",
        lastSync: body.lastSync ?? new Date().toISOString(),
        events: body.events,
        pendingSyncActions: body.pendingSyncActions ?? [],
      }, params.deviceId);
      return ok(result);
    }

    const payload = devicePollingRequestSchema.parse({
      ...body,
      deviceId: params.deviceId,
    });

    const result = await pollDeviceEvents(payload, new UnimplementedDeviceClient());
    return ok(result);
  } catch (error) {
    if (error instanceof ZodError) {
      return failure("Invalid polling request", 400, error.flatten());
    }

    if (error instanceof Error && error.message.includes("not implemented")) {
      return failure("Device polling client not implemented yet", 501, {
        deviceId: params.deviceId,
      });
    }

    return failure("Failed to reconcile device events", 500, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
