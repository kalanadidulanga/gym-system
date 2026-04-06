import { z } from "zod";

export const deviceAccessEventSchema = z.object({
  eventId: z.string().min(1).optional(),
  eventTime: z.coerce.date(),
  deviceId: z.string().min(1),
  eventType: z.enum(["access_granted", "access_denied"]),
  userId: z.string().min(1),
  method: z.literal("fingerprint").default("fingerprint"),
  matchScore: z.number().int().min(0).max(100).optional(),
  readerName: z.string().optional(),
  payloadVersion: z.string().optional(),
});

export const devicePollingRequestSchema = z.object({
  deviceId: z.string().min(1),
  since: z.coerce.date(),
  includePendingActions: z.boolean().default(true),
});

export type DeviceAccessEventInput = z.infer<typeof deviceAccessEventSchema>;
export type DevicePollingRequestInput = z.infer<typeof devicePollingRequestSchema>;