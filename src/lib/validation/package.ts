import { z } from "zod";

export const membershipPackageSchema = z.object({
  name: z.string().trim().min(1).max(120),
  durationDays: z.coerce.number().int().positive(),
  price: z.coerce.number().nonnegative(),
});

export type MembershipPackageInput = z.infer<typeof membershipPackageSchema>;