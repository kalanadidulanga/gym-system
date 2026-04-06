import { prisma } from "@/lib/db/client";
import { markSyncJobFailed, markSyncJobInProgress, markSyncJobSucceeded } from "@/lib/services/sync-job-service";
import { log } from "@/lib/utils/logger";

/**
 * Member Enable Job
 * Creates sync jobs to enroll newly onboarded members on the device
 * Should be triggered after successful onboarding
 */
export async function createMemberEnableSync(memberId: string) {
  try {
    // Verify member exists and has active subscription + biometric mapping
    const member = await prisma.member.findUnique({
      where: { id: memberId },
      include: {
        subscriptions: {
          where: { status: 'active' },
        },
        biometricMappings: {
          include: { device: true },
        },
      },
    });

    if (!member) {
      throw new Error(`Member not found: ${memberId}`);
    }

    if (member.subscriptions.length === 0) {
      throw new Error(
        `Member ${memberId} has no active subscriptions`
      );
    }

    if (member.biometricMappings.length === 0) {
      throw new Error(
        `Member ${memberId} has no biometric mappings`
      );
    }

    await prisma.biometricMapping.updateMany({
      where: { memberId },
      data: {
        syncStatus: "pending",
      },
    });

    // Create sync job for each biometric mapping (typically one per member)
    const syncJobs = await Promise.all(
      member.biometricMappings.map((mapping) =>
        prisma.syncJob.create({
          data: {
            deviceId: mapping.deviceId,
            jobType: 'member_enable',
            triggeredBy: 'manual',
            status: 'pending',
          },
          include: { device: true },
        })
      )
    );

    log('info', 'Member enable sync jobs created', {
      memberId,
      jobCount: syncJobs.length,
      jobIds: syncJobs.map((j) => j.id),
    });

    return {
      memberId,
      jobsCreated: syncJobs.length,
      jobs: syncJobs,
    };
  } catch (error) {
    log('error', 'Failed to create member enable sync', {
      memberId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}

/**
 * Execute a member enable sync job
 * Simulates sending member data to the device
 */
export async function executeMemberEnableJob(jobId: string) {
  const job = await markSyncJobInProgress(jobId);

  try {

    if (!job) {
      throw new Error(`Sync job not found: ${jobId}`);
    }

    if (job.jobType !== 'member_enable') {
      throw new Error(
        `Job ${jobId} is not a member_enable job`
      );
    }

    const now = new Date();
    const mappings = await prisma.biometricMapping.findMany({
      where: {
        deviceId: job.deviceId,
        syncStatus: "pending",
        member: {
          subscriptions: {
            some: {
              status: "active",
              endDate: { gt: now },
            },
          },
        },
      },
    });

    // TODO: Call actual Hikvision device API to create user
    // For now, simulate success
    log('info', 'Executing member enable sync', {
      jobId,
      deviceId: job.deviceId,
      mappingCount: mappings.length,
    });

    await Promise.all(
      mappings.map((mapping) =>
        prisma.biometricMapping.update({
          where: { id: mapping.id },
          data: {
            syncStatus: "synced",
            lastSyncAttemptAt: now,
            enrolledAt: mapping.enrolledAt ?? now,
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

    // Update job status to completed
    const updatedJob = await markSyncJobSucceeded(jobId);

    log('info', 'Member enable sync job completed', {
      jobId,
      deviceId: job.deviceId,
    });

    return updatedJob;
  } catch (error) {
    log('error', 'Failed to execute member enable job', {
      jobId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    await prisma.accessDevice.update({
      where: { id: job.deviceId },
      data: { status: "offline" },
    }).catch(() => undefined);

    // Mark job as failed
    await markSyncJobFailed(
      jobId,
      error instanceof Error ? error.message : 'Unknown error',
    ).catch(() => {
      // Ignore errors in failure tracking
    });

    throw error;
  }
}

/**
 * Process all pending member enable jobs
 */
export async function processPendingMemberEnableJobs() {
  try {
    const pendingJobs = await prisma.syncJob.findMany({
      where: {
        jobType: 'member_enable',
        status: 'pending',
      },
      include: { device: true },
    });

    log('info', 'Processing pending member enable jobs', {
      jobCount: pendingJobs.length,
    });

    const results = await Promise.allSettled(
      pendingJobs.map((job) => executeMemberEnableJob(job.id))
    );

    const succeeded = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;

    log('info', 'Member enable job processing complete', {
      succeeded,
      failed,
      total: pendingJobs.length,
    });

    return {
      jobsProcessed: pendingJobs.length,
      succeeded,
      failed,
    };
  } catch (error) {
    log('error', 'Failed to process pending member enable jobs', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}
