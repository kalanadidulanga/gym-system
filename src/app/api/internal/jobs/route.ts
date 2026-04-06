import { failure, ok } from "@/lib/utils/api-response";
import { registerJobs } from "@/lib/jobs/registry";
import { hasValidInternalJobSecret } from "@/lib/validation/env";

export async function POST(request: Request) {
  if (!hasValidInternalJobSecret(request.headers.get("x-internal-job-secret"))) {
    return failure("Unauthorized internal job request", 401);
  }

  registerJobs();

  return ok({
    status: "started",
  });
}