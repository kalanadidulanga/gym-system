import { prisma } from "@/lib/db/client";
import { queueSyncJob } from "@/lib/services/sync-job-service";

export async function evaluateExpiredMemberships(referenceDate = new Date()) {
  const expiredSubscriptions = await prisma.subscription.findMany({
    where: {
      status: "active",
      endDate: { lte: referenceDate },
    },
    include: {
      member: {
        include: {
          biometricMappings: true,
        },
      },
      package: true,
    },
  });

  const affectedDeviceIds = new Set<string>();

  for (const subscription of expiredSubscriptions) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: "expired" },
    });

    for (const mapping of subscription.member.biometricMappings) {
      affectedDeviceIds.add(mapping.deviceId);
      await prisma.biometricMapping.update({
        where: { id: mapping.id },
        data: {
          syncStatus: "pending",
          lastSyncAttemptAt: referenceDate,
        },
      });
    }
  }

  const queuedJobs = await Promise.all(
    Array.from(affectedDeviceIds).map((deviceId) =>
      queueSyncJob({
        deviceId,
        jobType: "member_disable",
        triggeredBy: "expiry_validation",
      }),
    ),
  );

  return {
    expiredCount: expiredSubscriptions.length,
    affectedDevices: Array.from(affectedDeviceIds),
    queuedJobs,
  };
}

export async function getExpiryOverview(withInDays = 7) {
  const now = new Date();
  const threshold = new Date(now);
  threshold.setDate(threshold.getDate() + withInDays);

  const [expiringSubscriptions, expiredCount] = await Promise.all([
    prisma.subscription.findMany({
      where: {
        status: "active",
        endDate: {
          gt: now,
          lte: threshold,
        },
      },
      include: {
        member: true,
        package: true,
      },
      orderBy: { endDate: "asc" },
      take: 10,
    }),
    prisma.subscription.count({
      where: {
        status: "expired",
      },
    }),
  ]);

  return {
    expiringSubscriptions,
    expiredCount,
  };
}
