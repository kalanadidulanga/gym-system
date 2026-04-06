import { prisma } from "@/lib/db/client";
import { markSyncJobFailed, markSyncJobInProgress, markSyncJobSucceeded } from "@/lib/services/sync-job-service";
import { log } from "@/lib/utils/logger";

export async function executeMemberDisableJob(jobId: string) {
  const job = await markSyncJobInProgress(jobId);

  try {
    if (job.jobType !== "member_disable") {
      throw new Error(`Job ${jobId} is not a member_disable job`);
    }

    const now = new Date();
    const mappings = await prisma.biometricMapping.findMany({
      where: {
        deviceId: job.deviceId,
        member: {
          subscriptions: {
            none: {
              status: "active",
              endDate: { gt: now },
            },
          },
        },
      },
      include: { member: true },
    });

    await Promise.all(
      mappings.map((mapping) =>
        prisma.biometricMapping.update({
          where: { id: mapping.id },
          data: {
            syncStatus: "synced",
            lastSyncAttemptAt: now,
          },
        }),
      ),
    );

    await prisma.accessDevice.update({
      where: { id: job.deviceId },
      data: {
        status: "active",
        lastSyncAt: now,
      },
    });

    await markSyncJobSucceeded(jobId);

    return {
      jobId,
      disabledMappings: mappings.length,
    };
  } catch (error) {
    await prisma.accessDevice.update({
      where: { id: job.deviceId },
      data: { status: "offline" },
    }).catch(() => undefined);

    await markSyncJobFailed(
      jobId,
      error instanceof Error ? error.message : "Unknown error",
    );

    log("error", "Member disable job failed", {
      jobId,
      error: error instanceof Error ? error.message : "Unknown error",
    });

    throw error;
  }
}

export async function processPendingMemberDisableJobs() {
  const jobs = await prisma.syncJob.findMany({
    where: {
      jobType: "member_disable",
      status: "pending",
    },
    orderBy: { createdAt: "asc" },
  });

  const results = await Promise.allSettled(jobs.map((job) => executeMemberDisableJob(job.id)));

  return {
    jobsProcessed: jobs.length,
    succeeded: results.filter((entry) => entry.status === "fulfilled").length,
    failed: results.filter((entry) => entry.status === "rejected").length,
  };
}
