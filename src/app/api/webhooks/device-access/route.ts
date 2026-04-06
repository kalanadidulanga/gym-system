import { failure, ok } from "@/lib/utils/api-response";
import { getEnv } from "@/lib/validation/env";
import { verifyDeviceSignature } from "@/lib/device/signature";
import { deviceAccessEventSchema } from "@/lib/validation/device-event";
import { processDeviceAccessEvent } from "@/lib/services/device-event-processor";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("X-Device-Signature");
  const { DEVICE_WEBHOOK_SECRET } = getEnv();

  if (!verifyDeviceSignature(rawBody, signature, DEVICE_WEBHOOK_SECRET)) {
    return failure("Signature invalid or unauthorized device", 401);
  }

  try {
    const payload = deviceAccessEventSchema.parse(JSON.parse(rawBody));
    const result = await processDeviceAccessEvent(payload, "webhook");

    if (result.status === "duplicate") {
      return failure("Duplicate event already processed", 409, {
        eventId: result.eventId,
      });
    }

    return ok({
      status: "accepted",
      eventId: result.eventId,
      outcome: result.status,
    });
  } catch (error) {
    return failure("Invalid payload", 400, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
