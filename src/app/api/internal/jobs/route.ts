import { ok } from "@/lib/utils/api-response";
import { registerJobs } from "@/lib/jobs/registry";

export async function POST() {
  registerJobs();

  return ok({
    status: "started",
  });
}