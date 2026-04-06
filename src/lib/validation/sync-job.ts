import { z } from "zod";

export const syncJobSchema = z.object({
  deviceId: z.string().min(1),
  jobType: z.enum(["full_sync", "member_enable", "member_disable", "poll_reconcile"]),
  triggeredBy: z.enum(["manual", "expiry_validation", "webhook_failure", "renewal"]),
});

export type SyncJobInput = z.infer<typeof syncJobSchema>;