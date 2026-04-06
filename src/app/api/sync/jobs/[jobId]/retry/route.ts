import { failure, ok } from "@/lib/utils/api-response";
import { executeMemberDisableJob } from "@/lib/jobs/member-disable-job";
import { executeMemberEnableJob } from "@/lib/jobs/member-enable-job";
import { executePollReconcileJob } from "@/lib/jobs/poll-reconcile-job";
import { getSyncJobById, retrySyncJob } from "@/lib/services/sync-job-service";

interface RouteParams {
  params: { jobId: string };
}

export async function POST(_request: Request, { params }: RouteParams) {
  try {
    const existing = await getSyncJobById(params.jobId);
    if (!existing) {
      return failure("Sync job not found", 404);
    }

    const job = await retrySyncJob(params.jobId);

    if (job.jobType === "member_enable") {
      const result = await executeMemberEnableJob(job.id);
      return ok({ job, result });
    }

    if (job.jobType === "member_disable") {
      const result = await executeMemberDisableJob(job.id);
      return ok({ job, result });
    }

    const result = await executePollReconcileJob(job.id);
    return ok({ job, result });
  } catch (error) {
    return failure("Failed to retry sync job", 500, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
