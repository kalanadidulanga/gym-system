import { z } from "zod";

export const subscriptionSchema = z.object({
  memberId: z.string().min(1),
  packageId: z.string().min(1),
  startDate: z.coerce.date().optional(),
});

export type SubscriptionInput = z.infer<typeof subscriptionSchema>;