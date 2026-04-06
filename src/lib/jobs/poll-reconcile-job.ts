import { UnimplementedDeviceClient, type DeviceClient } from "@/lib/device/client";
import { prisma } from "@/lib/db/client";
import { pollDeviceEvents } from "@/lib/services/device-polling-service";
import { markSyncJobFailed, markSyncJobInProgress, markSyncJobSucceeded } from "@/lib/services/sync-job-service";
import { log } from "@/lib/utils/logger";

export async function executePollReconcileJob(
  jobId: string,
  client: DeviceClient = new UnimplementedDeviceClient(),
) {
  const job = await markSyncJobInProgress(jobId);

  try {
    if (job.jobType !== "poll_reconcile" && job.jobType !== "full_sync") {
      throw new Error(`Job ${jobId} is not a polling reconciliation job`);
    }

    const device = await prisma.accessDevice.findUnique({
      where: { id: job.deviceId },
    });

    if (!device) {
      throw new Error(`Device not found for job ${jobId}`);
    }

    const result = await pollDeviceEvents(
      {
        deviceId: device.deviceSerialOrIp,
        since: device.lastEventAt ?? new Date(0),
        includePendingActions: true,
      },
      client,
    );

    await prisma.accessDevice.update({
      where: { id: device.id },
      data: {
        lastSyncAt: new Date(result.lastSync),
        status: result.failedEvents > 0 ? "offline" : "active",
      },
    });

    if (result.failedEvents > 0) {
      await markSyncJobFailed(
        jobId,
        `${result.failedEvents} polling items failed during reconciliation`,
      );
    } else {
      await markSyncJobSucceeded(jobId);
    }

    return result;
  } catch (error) {
    await prisma.accessDevice.update({
      where: { id: job.deviceId },
      data: { status: "offline" },
    }).catch(() => undefined);

    await markSyncJobFailed(
      jobId,
      error instanceof Error ? error.message : "Unknown error",
    );

    log("error", "Poll reconcile job failed", {
      jobId,
      error: error instanceof Error ? error.message : "Unknown error",
    });

    throw error;
  }
}

export async function processPendingPollReconcileJobs(
  client: DeviceClient = new UnimplementedDeviceClient(),
) {
  const jobs = await prisma.syncJob.findMany({
    where: {
      jobType: { in: ["poll_reconcile", "full_sync"] },
      status: "pending",
    },
    orderBy: { createdAt: "asc" },
  });

  const results = await Promise.allSettled(
    jobs.map((job) => executePollReconcileJob(job.id, client)),
  );

  return {
    jobsProcessed: jobs.length,
    succeeded: results.filter((entry) => entry.status === "fulfilled").length,
    failed: results.filter((entry) => entry.status === "rejected").length,
  };
}
