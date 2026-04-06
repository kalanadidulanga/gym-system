import { prisma } from "@/lib/db/client";
import { createMemberEnableSync } from "@/lib/jobs/member-enable-job";
import { subscriptionSchema } from "@/lib/validation/subscription";
import { z } from 'zod';

export type CreateSubscriptionInput = z.infer<typeof subscriptionSchema>;

/**
 * Creates a new subscription for a member
 * Automatically calculates endDate based on package duration
 */
export async function createSubscription(input: CreateSubscriptionInput) {
  const validated = subscriptionSchema.parse(input);

  // Fetch the package to get duration
  const Package = await prisma.membershipPackage.findUnique({
    where: { id: validated.packageId },
  });

  if (!Package) {
    throw new Error('Package not found');
  }

  // Verify member exists
  const member = await prisma.member.findUnique({
    where: { id: validated.memberId },
  });

  if (!member) {
    throw new Error('Member not found');
  }

  // Calculate dates
  const startDate = validated.startDate || new Date();
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + Package.durationDays);

  // Create subscription
  return prisma.subscription.create({
    data: {
      memberId: validated.memberId,
      packageId: validated.packageId,
      startDate,
      endDate,
      status: 'active',
    },
    include: {
      package: true,
      member: true,
    },
  });
}

/**
 * Retrieves a subscription by ID
 */
export async function getSubscriptionById(subscriptionId: string) {
  return prisma.subscription.findUnique({
    where: { id: subscriptionId },
    include: { package: true, member: true },
  });
}

/**
 * Retrieves all subscriptions for a member
 */
export async function getMemberSubscriptions(memberId: string) {
  return prisma.subscription.findMany({
    where: { memberId },
    include: { package: true },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Retrieves all active subscriptions
 */
export async function getActiveSubscriptions() {
  const now = new Date();
  return prisma.subscription.findMany({
    where: {
      status: 'active',
      endDate: { gt: now },
    },
    include: { member: true, package: true },
  });
}

/**
 * Retrieves all expired subscriptions
 */
export async function getExpiredSubscriptions() {
  const now = new Date();
  return prisma.subscription.findMany({
    where: {
      endDate: { lte: now },
    },
    include: { member: true, package: true },
  });
}

/**
 * Marks a subscription as expired
 */
export async function expireSubscription(subscriptionId: string) {
  return prisma.subscription.update({
    where: { id: subscriptionId },
    data: { status: 'expired' },
    include: { member: true, package: true },
  });
}

/**
 * Marks a subscription as cancelled
 */
export async function cancelSubscription(subscriptionId: string) {
  return prisma.subscription.update({
    where: { id: subscriptionId },
    data: { status: 'cancelled' },
    include: { member: true, package: true },
  });
}

/**
 * Checks if a member has an active subscription
 */
export async function hasActiveSubscription(memberId: string): Promise<boolean> {
  const now = new Date();
  const count = await prisma.subscription.count({
    where: {
      memberId,
      status: 'active',
      endDate: { gt: now },
    },
  });

  return count > 0;
}

/**
 * Get the next expiring subscriptions (nearing expiry within days)
 */
export async function getExpiringSubscriptions(withInDays: number = 7) {
  const now = new Date();
  const expiryThreshold = new Date(now);
  expiryThreshold.setDate(expiryThreshold.getDate() + withInDays);

  return prisma.subscription.findMany({
    where: {
      status: 'active',
      endDate: {
        gt: now,
        lte: expiryThreshold,
      },
    },
    include: { member: true, package: true },
    orderBy: { endDate: 'asc' },
  });
}

export async function renewSubscription(subscriptionId: string) {
  const existing = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
    include: {
      package: true,
      member: {
        include: {
          biometricMappings: true,
        },
      },
    },
  });

  if (!existing) {
    throw new Error("Subscription not found");
  }

  const now = new Date();
  const startDate = now;
  const endDate = new Date(now);
  endDate.setDate(endDate.getDate() + existing.package.durationDays);

  const renewed = await prisma.$transaction(async (tx) => {
    if (existing.status === "active") {
      await tx.subscription.update({
        where: { id: existing.id },
        data: { status: "expired" },
      });
    }

    await tx.biometricMapping.updateMany({
      where: { memberId: existing.memberId },
      data: { syncStatus: "pending" },
    });

    return tx.subscription.create({
      data: {
        memberId: existing.memberId,
        packageId: existing.packageId,
        startDate,
        endDate,
        status: "active",
      },
      include: {
        member: true,
        package: true,
      },
    });
  });

  const sync = await createMemberEnableSync(existing.memberId);

  return {
    subscription: renewed,
    sync,
  };
}
