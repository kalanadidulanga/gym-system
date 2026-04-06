import { failure, ok } from "@/lib/utils/api-response";
import { processPendingMemberDisableJobs } from "@/lib/jobs/member-disable-job";
import { evaluateExpiredMemberships } from "@/lib/services/membership-expiry-service";
import { hasValidInternalJobSecret } from "@/lib/validation/env";

export async function POST(request: Request) {
  if (!hasValidInternalJobSecret(request.headers.get("x-internal-job-secret"))) {
    return failure("Unauthorized internal job request", 401);
  }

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
