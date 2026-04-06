import { z, ZodError } from "zod";

import { failure, ok } from "@/lib/utils/api-response";
import { createSyncJobSchema, listSyncJobs, queueSyncJob } from "@/lib/services/sync-job-service";

const querySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).optional(),
  status: z.enum(["pending", "in_progress", "succeeded", "failed"]).optional(),
  jobType: z.enum(["full_sync", "member_enable", "member_disable", "poll_reconcile"]).optional(),
  deviceId: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const filters = querySchema.parse({
      limit: searchParams.get("limit") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      jobType: searchParams.get("jobType") ?? undefined,
      deviceId: searchParams.get("deviceId") ?? undefined,
    });

    const jobs = await listSyncJobs(filters);
    return ok({ jobs });
  } catch (error) {
    if (error instanceof ZodError) {
      return failure("Invalid sync job query", 400, error.flatten());
    }

    return failure("Failed to fetch sync jobs", 500, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = createSyncJobSchema.parse(body);
    const job = await queueSyncJob(payload);
    return ok({ job }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return failure("Invalid JSON request body", 400);
    }
    if (error instanceof ZodError) {
      return failure("Invalid sync job payload", 400, error.flatten());
    }

    return failure("Failed to create sync job", 500, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
