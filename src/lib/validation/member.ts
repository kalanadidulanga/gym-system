import { z } from "zod";

export const memberSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(7).max(30),
});

export type MemberInput = z.infer<typeof memberSchema>;