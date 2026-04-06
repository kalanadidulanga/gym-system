import { failure, ok } from "@/lib/utils/api-response";
import { processPendingMemberEnableJobs } from "@/lib/jobs/member-enable-job";
import { processPendingPollReconcileJobs } from "@/lib/jobs/poll-reconcile-job";

export async function POST() {
  try {
    const [enable, reconcile] = await Promise.all([
      processPendingMemberEnableJobs(),
      processPendingPollReconcileJobs(),
    ]);

    return ok({
      status: "completed",
      enable,
      reconcile,
    });
  } catch (error) {
    return failure("Failed to run device polling jobs", 500, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
