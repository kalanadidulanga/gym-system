import { failure, ok } from "@/lib/utils/api-response";
import { executePollReconcileJob } from "@/lib/jobs/poll-reconcile-job";
import { queueDeviceRecoverySync } from "@/lib/services/sync-job-service";

interface RouteParams {
  params: { deviceId: string };
}

export async function POST(_request: Request, { params }: RouteParams) {
  try {
    const jobs = await queueDeviceRecoverySync(params.deviceId, "manual");
    const reconcileResult = await executePollReconcileJob(jobs.reconcileJob.id);

    return ok({
      jobs,
      reconcileResult,
    });
  } catch (error) {
    return failure("Failed to run device recovery sync", 500, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
