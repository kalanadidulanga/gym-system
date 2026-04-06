import { failure, ok } from "@/lib/utils/api-response";
import { processPendingMemberDisableJobs } from "@/lib/jobs/member-disable-job";
import { evaluateExpiredMemberships } from "@/lib/services/membership-expiry-service";

export async function POST() {
  try {
    const expiry = await evaluateExpiredMemberships();
    const sync = await processPendingMemberDisableJobs();

    return ok({
      status: "completed",
      expiry,
      sync,
    });
  } catch (error) {
    return failure("Failed to run expiry validation job", 500, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
