import crypto from "node:crypto";
import { z } from "zod";

const secretSchema = z
  .string()
  .trim()
  .min(16, "Secrets must be at least 16 characters long.");

const envSchema = z.object({
  DATABASE_URL: z.string().trim().min(1),
  DEVICE_WEBHOOK_SECRET: secretSchema,
  DEVICE_POLL_INTERVAL_SECONDS: z.coerce.number().int().min(10).max(3600),
  INTERNAL_JOB_SECRET: secretSchema,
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

export function hasValidInternalJobSecret(requestSecret: string | null) {
  if (!requestSecret) {
    return false;
  }

  const { INTERNAL_JOB_SECRET } = getEnv();
  const expectedBuffer = Buffer.from(INTERNAL_JOB_SECRET);
  const actualBuffer = Buffer.from(requestSecret);

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}