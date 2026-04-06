import { registerJobs } from "@/lib/jobs/registry";
import { log } from "@/lib/utils/logger";

registerJobs();
log("info", "Background job runner started");