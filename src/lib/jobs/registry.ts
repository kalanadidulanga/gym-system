import cron, { type ScheduledTask } from "node-cron";

import { processPendingMemberDisableJobs } from "@/lib/jobs/member-disable-job";
import { processPendingMemberEnableJobs } from "@/lib/jobs/member-enable-job";
import { processPendingPollReconcileJobs } from "@/lib/jobs/poll-reconcile-job";
import { evaluateExpiredMemberships } from "@/lib/services/membership-expiry-service";
import { getEnv } from "@/lib/validation/env";
import { log } from "@/lib/utils/logger";

const scheduledTasks: ScheduledTask[] = [];

export function registerJobs() {
  if (scheduledTasks.length > 0) {
    return scheduledTasks;
  }

  const env = getEnv();
  const expression = `*/${env.DEVICE_POLL_INTERVAL_SECONDS} * * * * *`;

  const pollTask = cron.schedule(expression, async () => {
    log("info", "Device polling tick triggered");
    await processPendingMemberEnableJobs();
    await processPendingPollReconcileJobs();
  });

  const expiryTask = cron.schedule("0 */10 * * * *", async () => {
    log("info", "Membership expiry tick triggered");
    await evaluateExpiredMemberships();
    await processPendingMemberDisableJobs();
  });

  scheduledTasks.push(pollTask, expiryTask);
  return scheduledTasks;
}

export function stopJobs() {
  for (const task of scheduledTasks) {
    task.stop();
  }
}