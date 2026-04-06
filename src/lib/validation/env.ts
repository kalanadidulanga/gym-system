import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  DEVICE_WEBHOOK_SECRET: z.string().min(1),
  DEVICE_POLL_INTERVAL_SECONDS: z.coerce.number().int().positive(),
  INTERNAL_JOB_SECRET: z.string().min(1),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  cachedEnv = envSchema.parse({
    DATABASE_URL: process.env.DATABASE_URL,
    DEVICE_WEBHOOK_SECRET: process.env.DEVICE_WEBHOOK_SECRET,
    DEVICE_POLL_INTERVAL_SECONDS: process.env.DEVICE_POLL_INTERVAL_SECONDS,
    INTERNAL_JOB_SECRET: process.env.INTERNAL_JOB_SECRET,
  });

  return cachedEnv;
}