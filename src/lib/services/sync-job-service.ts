import { z } from "zod";

import { prisma } from "@/lib/db/client";
import type { SyncJobStatus, SyncJobTrigger, SyncJobType } from "@/types/domain";

export const createSyncJobSchema = z.object({
  deviceId: z.string().min(1),
  jobType: z.enum(["full_sync", "member_enable", "member_disable", "poll_reconcile"]),
  triggeredBy: z.enum(["manual", "expiry_validation", "webhook_failure", "renewal"]),
});

export type CreateSyncJobInput = z.infer<typeof createSyncJobSchema>;

export async function getSyncJobById(jobId: string) {
  return prisma.syncJob.findUnique({
    where: { id: jobId },
    include: { device: true },
  });
}

export async function listSyncJobs(options?: {
  limit?: number;
  status?: SyncJobStatus;
  jobType?: SyncJobType;
  deviceId?: string;
}) {
  return prisma.syncJob.findMany({
    take: options?.limit ?? 25,
    where: {
      status: options?.status,
      jobType: options?.jobType,
      deviceId: options?.deviceId,
    },
    orderBy: { createdAt: "desc" },
    include: { device: true },
  });
}

export async function queueSyncJob(input: CreateSyncJobInput) {
  const validated = createSyncJobSchema.parse(input);

  const existing = await prisma.syncJob.findFirst({
    where: {
      deviceId: validated.deviceId,
      jobType: validated.jobType,
      status: { in: ["pending", "in_progress"] },
    },
    orderBy: { createdAt: "desc" },
    include: { device: true },
  });

  if (existing) {
    return existing;
  }

  return prisma.syncJob.create({
    data: validated,
    include: { device: true },
  });
}

export async function markSyncJobInProgress(jobId: string) {
  return prisma.syncJob.update({
    where: { id: jobId },
    data: {
      status: "in_progress",
      startedAt: new Date(),
      errorMessage: null,
    },
    include: { device: true },
  });
}

export async function markSyncJobSucceeded(jobId: string) {
  return prisma.syncJob.update({
    where: { id: jobId },
    data: {
      status: "succeeded",
      completedAt: new Date(),
      errorMessage: null,
    },
    include: { device: true },
  });
}

export async function markSyncJobFailed(jobId: string, errorMessage: string) {
  return prisma.syncJob.update({
    where: { id: jobId },
    data: {
      status: "failed",
      completedAt: new Date(),
      errorMessage,
    },
    include: { device: true },
  });
}

export async function retrySyncJob(jobId: string) {
  return prisma.syncJob.update({
    where: { id: jobId },
    data: {
      status: "pending",
      startedAt: null,
      completedAt: null,
      errorMessage: null,
    },
    include: { device: true },
  });
}

export async function getSyncJobDashboard() {
  const [failedJobs, recentJobs, counts] = await Promise.all([
    listSyncJobs({ limit: 10, status: "failed" }),
    listSyncJobs({ limit: 10 }),
    prisma.syncJob.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  return {
    failedJobs,
    recentJobs,
    counts: {
      pending: counts.find((entry) => entry.status === "pending")?._count._all ?? 0,
      inProgress: counts.find((entry) => entry.status === "in_progress")?._count._all ?? 0,
      succeeded: counts.find((entry) => entry.status === "succeeded")?._count._all ?? 0,
      failed: counts.find((entry) => entry.status === "failed")?._count._all ?? 0,
    },
  };
}

export async function queueDeviceRecoverySync(deviceId: string, triggeredBy: SyncJobTrigger = "manual") {
  const [fullSyncJob, reconcileJob] = await Promise.all([
    queueSyncJob({
      deviceId,
      jobType: "full_sync",
      triggeredBy,
    }),
    queueSyncJob({
      deviceId,
      jobType: "poll_reconcile",
      triggeredBy,
    }),
  ]);

  return {
    fullSyncJob,
    reconcileJob,
  };
}
